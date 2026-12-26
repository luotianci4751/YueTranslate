package top.cantonese.helper;

import android.content.Context;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;

import com.k2fsa.sherpa.onnx.FeatureConfig;
import com.k2fsa.sherpa.onnx.OfflineModelConfig;
import com.k2fsa.sherpa.onnx.OfflineRecognizer;
import com.k2fsa.sherpa.onnx.OfflineRecognizerConfig;
import com.k2fsa.sherpa.onnx.OfflineRecognizerResult;
import com.k2fsa.sherpa.onnx.OfflineSenseVoiceModelConfig;
import com.k2fsa.sherpa.onnx.OfflineStream;

import java.io.File;

/**
 * Pure on-device offline Cantonese (yue) + Mandarin (zh) Speech Recognition engine
 * powered by Sherpa-ONNX + SenseVoice int8 ONNX.
 */
public class LocalSherpaAsrEngine {
    public interface Listener {
        void onState(boolean listening, String msg);
        void onRms(float normalizedLevel);
        void onResult(String text, String lang, String emotion);
        void onError(String err);
    }

    private static final int SAMPLE_RATE = 16000;
    private static final int MAX_SECONDS = 25;

    private final Context ctx;
    private OfflineRecognizer recognizer;
    private volatile boolean recording = false;
    private Thread recordThread;

    public LocalSherpaAsrEngine(Context context) {
        this.ctx = context.getApplicationContext();
    }

    public File getModelDir() {
        return new File(new File(ctx.getFilesDir(), "offline_models"), "asr_sensevoice");
    }

    public boolean isReady() {
        File dir = getModelDir();
        File m = new File(dir, "model.int8.onnx");
        File t = new File(dir, "tokens.txt");
        return m.isFile() && m.length() > 1000000 && t.isFile() && t.length() > 1000;
    }

    private synchronized void ensureLoaded() throws Exception {
        if (recognizer != null) return;
        if (!isReady()) throw new Exception("尚未下载 SenseVoice 离线语音模型包");

        File dir = getModelDir();
        OfflineSenseVoiceModelConfig sv = new OfflineSenseVoiceModelConfig();
        sv.setModel(new File(dir, "model.int8.onnx").getAbsolutePath());
        sv.setLanguage("auto"); // auto-detects Cantonese (yue), Mandarin (zh), English (en)
        sv.setUseInverseTextNormalization(true);

        OfflineModelConfig mc = new OfflineModelConfig();
        mc.setSenseVoice(sv);
        mc.setTokens(new File(dir, "tokens.txt").getAbsolutePath());
        mc.setNumThreads(4);
        mc.setProvider("cpu");
        mc.setDebug(false);

        FeatureConfig fc = new FeatureConfig();
        fc.setSampleRate(SAMPLE_RATE);
        fc.setFeatureDim(80);

        OfflineRecognizerConfig cfg = new OfflineRecognizerConfig();
        cfg.setFeatConfig(fc);
        cfg.setModelConfig(mc);
        cfg.setDecodingMethod("greedy_search");

        recognizer = new OfflineRecognizer(null, cfg);
    }

    public boolean isRecording() {
        return recording;
    }

    public void stop() {
        recording = false;
    }

    public synchronized void release() {
        recording = false;
        try { if (recognizer != null) recognizer.release(); } catch (Exception ignored) {}
        recognizer = null;
    }

    public void start(final Listener listener) {
        if (recording) {
            stop();
            return;
        }
        recording = true;
        recordThread = new Thread(new Runnable() {
            @Override
            public void run() {
                AudioRecord recorder = null;
                try {
                    if (listener != null) listener.onState(true, "端侧离线语音加载中…");
                    ensureLoaded();

                    int minBuf = AudioRecord.getMinBufferSize(
                            SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
                    int bufBytes = Math.max(minBuf, SAMPLE_RATE / 5 * 2);
                    recorder = new AudioRecord(
                            MediaRecorder.AudioSource.MIC,
                            SAMPLE_RATE,
                            AudioFormat.CHANNEL_IN_MONO,
                            AudioFormat.ENCODING_PCM_16BIT,
                            bufBytes);
                    if (recorder.getState() != AudioRecord.STATE_INITIALIZED) {
                        throw new Exception("麦克风初始化失败");
                    }

                    float[] allSamples = new float[SAMPLE_RATE * MAX_SECONDS];
                    int totalRead = 0;
                    short[] chunk = new short[1600]; // 100ms chunks
                    recorder.startRecording();
                    if (listener != null) listener.onState(true, "端侧 SenseVoice 离线聆听中（中/粤自动识别）…");

                    boolean hadSpeech = false;
                    int silentChunks = 0;
                    while (recording && totalRead + chunk.length < allSamples.length) {
                        int n = recorder.read(chunk, 0, chunk.length);
                        if (n <= 0) continue;
                        double sumSq = 0;
                        for (int i = 0; i < n; i++) {
                            float v = chunk[i] / 32768.0f;
                            allSamples[totalRead + i] = v;
                            sumSq += v * v;
                        }
                        totalRead += n;
                        float rms = (float) Math.sqrt(sumSq / n);
                        float norm = Math.min(1.0f, rms * 10.0f);
                        if (listener != null) listener.onRms(norm);

                        if (rms > 0.015f) {
                            hadSpeech = true;
                            silentChunks = 0;
                        } else if (hadSpeech) {
                            silentChunks++;
                            // Auto-stop after 1.6 seconds of trailing silence
                            if (silentChunks >= 16) {
                                recording = false;
                            }
                        }
                    }

                    try { recorder.stop(); } catch (Exception ignored) {}
                    try { recorder.release(); } catch (Exception ignored) {}
                    recorder = null;

                    if (totalRead < SAMPLE_RATE / 5) {
                        if (listener != null) listener.onState(false, "录音时间过短");
                        return;
                    }

                    if (listener != null) listener.onState(true, "端侧离线模型转写中…");
                    float[] trimmed = new float[totalRead];
                    System.arraycopy(allSamples, 0, trimmed, 0, totalRead);

                    OfflineStream stream = recognizer.createStream();
                    try {
                        stream.acceptWaveform(trimmed, SAMPLE_RATE);
                        recognizer.decode(stream);
                        OfflineRecognizerResult res = recognizer.getResult(stream);
                        String txt = res != null && res.getText() != null ? res.getText().trim() : "";
                        String lang = res != null && res.getLang() != null ? res.getLang() : "";
                        String emo = res != null && res.getEmotion() != null ? res.getEmotion() : "";
                        if (listener != null) {
                            listener.onState(false, "");
                            if (!txt.isEmpty()) {
                                listener.onResult(txt, lang, emo);
                            } else {
                                listener.onState(false, "未识别到清晰人声");
                            }
                        }
                    } finally {
                        try { stream.release(); } catch (Exception ignored) {}
                    }
                } catch (Throwable e) {
                    recording = false;
                    AppLogger.log("ERROR", "SherpaASR", "Local ASR failed: " + e.toString());
                    if (listener != null) {
                        listener.onState(false, "");
                        listener.onError(e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName());
                    }
                } finally {
                    recording = false;
                    if (recorder != null) {
                        try { recorder.release(); } catch (Exception ignored) {}
                    }
                }
            }
        });
        recordThread.start();
    }
}

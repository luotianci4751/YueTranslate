package top.cantonese.helper;

import android.content.Context;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStreamReader;
import java.nio.LongBuffer;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtSession;

/**
 * Native On-Device ONNX Runtime Multi-Task Emotion Transformer Engine.
 *
 * Compatible with models exported by `training/emotion/train_transformer_onnx.py`
 * (e.g., hfl/rbt3 or RoBERTa-Tiny quantized to INT8 ONNX).
 *
 * Drop exported files into `/files/offline_models/emotion_onnx/`:
 *   - emotion_transformer.int8.onnx  (or model.onnx)
 *   - vocab.txt                      (BERT WordPiece vocabulary)
 *
 * Inputs : input_ids [1, L], attention_mask [1, L], token_type_ids [1, L]
 * Outputs: logits [1, 8], vai [1, 3] (valence [-1,1], arousal [0,1], intensity [0,1])
 */
public class LocalOnnxEmotionEngine {
    public static final String[] CLASSES = new String[]{
            "polite", "angry", "happy", "urgent", "sad", "curious", "casual", "formal"
    };

    private static final int MAX_LEN = 96;

    private final Context ctx;
    private OrtEnvironment env;
    private OrtSession session;
    private Map<String, Integer> vocab;
    private int clsId = 101;
    private int sepId = 102;
    private int unkId = 100;

    public LocalOnnxEmotionEngine(Context context) {
        this.ctx = context.getApplicationContext();
    }

    public File getModelDir() {
        return new File(new File(ctx.getFilesDir(), "offline_models"), "emotion_onnx");
    }

    private File findModelFile() {
        File dir = getModelDir();
        File int8 = new File(dir, "emotion_transformer.int8.onnx");
        if (int8.isFile() && int8.length() > 100000) return int8;
        File fp32 = new File(dir, "model.onnx");
        if (fp32.isFile() && fp32.length() > 100000) return fp32;
        return null;
    }

    public boolean isReady() {
        File dir = getModelDir();
        File v = new File(dir, "vocab.txt");
        return findModelFile() != null && v.isFile() && v.length() > 1000;
    }

    private synchronized void ensureLoaded() throws Exception {
        if (session != null && vocab != null) return;
        File modelFile = findModelFile();
        File vocabFile = new File(getModelDir(), "vocab.txt");
        if (modelFile == null || !vocabFile.isFile()) {
            throw new Exception("尚未放置 emotion_transformer.int8.onnx 与 vocab.txt");
        }

        // Load BERT WordPiece vocab.txt
        Map<String, Integer> map = new HashMap<String, Integer>(24000);
        BufferedReader br = new BufferedReader(new InputStreamReader(new FileInputStream(vocabFile), StandardCharsets.UTF_8));
        String line;
        int idx = 0;
        while ((line = br.readLine()) != null) {
            map.put(line, idx);
            idx++;
        }
        br.close();
        vocab = map;
        if (vocab.containsKey("[CLS]")) clsId = vocab.get("[CLS]");
        if (vocab.containsKey("[SEP]")) sepId = vocab.get("[SEP]");
        if (vocab.containsKey("[UNK]")) unkId = vocab.get("[UNK]");

        env = OrtEnvironment.getEnvironment();
        OrtSession.SessionOptions opts = new OrtSession.SessionOptions();
        opts.setIntraOpNumThreads(2);
        opts.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.ALL_OPT);
        session = env.createSession(modelFile.getAbsolutePath(), opts);
    }

    public synchronized void release() {
        try { if (session != null) session.close(); } catch (Exception ignored) {}
        session = null;
        vocab = null;
    }

    private boolean isCjkOrPunct(char c) {
        int cp = (int) c;
        if ((cp >= 0x4E00 && cp <= 0x9FFF) || (cp >= 0x3400 && cp <= 0x4DBF)
                || (cp >= 0x3000 && cp <= 0x303F) || (cp >= 0xFF00 && cp <= 0xFFEF)) {
            return true;
        }
        return !Character.isLetterOrDigit(c) && !Character.isWhitespace(c);
    }

    private List<Integer> tokenizeWordPiece(String text) {
        List<Integer> ids = new ArrayList<Integer>(MAX_LEN);
        ids.add(clsId);
        if (text == null) {
            ids.add(sepId);
            return ids;
        }
        String lower = text.trim().toLowerCase(Locale.ROOT);
        StringBuilder basic = new StringBuilder(lower.length() * 2);
        for (int i = 0; i < lower.length(); i++) {
            char c = lower.charAt(i);
            if (isCjkOrPunct(c)) {
                basic.append(' ').append(c).append(' ');
            } else {
                basic.append(c);
            }
        }
        String[] parts = basic.toString().trim().split("\\s+");
        for (String token : parts) {
            if (token.isEmpty()) continue;
            if (ids.size() >= MAX_LEN - 1) break;
            Integer direct = vocab.get(token);
            if (direct != null) {
                ids.add(direct);
                continue;
            }
            // Greedy longest-match WordPiece subword splitting
            int start = 0;
            boolean bad = false;
            List<Integer> subIds = new ArrayList<Integer>();
            while (start < token.length()) {
                int end = token.length();
                Integer cur = null;
                while (start < end) {
                    String sub = (start > 0 ? "##" : "") + token.substring(start, end);
                    Integer hit = vocab.get(sub);
                    if (hit != null) {
                        cur = hit;
                        break;
                    }
                    end--;
                }
                if (cur == null) {
                    bad = true;
                    break;
                }
                subIds.add(cur);
                start = end;
            }
            if (bad) {
                ids.add(unkId);
            } else {
                for (Integer sid : subIds) {
                    if (ids.size() >= MAX_LEN - 1) break;
                    ids.add(sid);
                }
            }
        }
        ids.add(sepId);
        return ids;
    }

    public String predictJson(String text) throws Exception {
        long t0 = System.currentTimeMillis();
        ensureLoaded();

        List<Integer> tokIds = tokenizeWordPiece(text);
        int seqLen = tokIds.size();
        long[] inputIds = new long[seqLen];
        long[] attnMask = new long[seqLen];
        long[] tokenTypes = new long[seqLen];
        for (int i = 0; i < seqLen; i++) {
            inputIds[i] = tokIds.get(i);
            attnMask[i] = 1L;
            tokenTypes[i] = 0L;
        }

        long[] shape = new long[]{1, seqLen};
        OnnxTensor tIds = OnnxTensor.createTensor(env, LongBuffer.wrap(inputIds), shape);
        OnnxTensor tMask = OnnxTensor.createTensor(env, LongBuffer.wrap(attnMask), shape);
        OnnxTensor tType = OnnxTensor.createTensor(env, LongBuffer.wrap(tokenTypes), shape);

        Map<String, OnnxTensor> inputs = new HashMap<String, OnnxTensor>();
        inputs.put("input_ids", tIds);
        inputs.put("attention_mask", tMask);
        if (session.getInputNames().contains("token_type_ids")) {
            inputs.put("token_type_ids", tType);
        }

        OrtSession.Result res = null;
        try {
            res = session.run(inputs);
            float[][] logitsArr = (float[][]) res.get(0).getValue();
            float[] logits = logitsArr[0];
            float[] vai = res.size() > 1 ? ((float[][]) res.get(1).getValue())[0] : new float[]{0f, 0.4f, 0.5f};

            // Softmax
            float mx = -1e9f;
            for (float v : logits) if (v > mx) mx = v;
            double sum = 0.0;
            double[] probs = new double[CLASSES.length];
            int bestIdx = 0;
            for (int i = 0; i < CLASSES.length && i < logits.length; i++) {
                probs[i] = Math.exp(logits[i] - mx);
                sum += probs[i];
            }
            JSONObject probObj = new JSONObject();
            for (int i = 0; i < CLASSES.length; i++) {
                probs[i] = sum > 0 ? probs[i] / sum : 0.0;
                probObj.put(CLASSES[i], Math.round(probs[i] * 1000.0) / 1000.0);
                if (probs[i] > probs[bestIdx]) bestIdx = i;
            }

            double valence = Math.max(-1.0, Math.min(1.0, vai[0]));
            double arousal = Math.max(0.0, Math.min(1.0, vai[1]));
            double intensity = Math.max(0.0, Math.min(1.0, vai[2]));

            JSONObject out = new JSONObject();
            out.put("engine", "onnx_transformer");
            out.put("id", CLASSES[bestIdx]);
            out.put("conf", Math.round(probs[bestIdx] * 100.0));
            out.put("probs", probObj);
            out.put("valence", Math.round(valence * 100.0) / 100.0);
            out.put("arousal", Math.round(arousal * 100.0) / 100.0);
            out.put("intensity", Math.round(intensity * 100.0));
            out.put("ms", System.currentTimeMillis() - t0);
            return out.toString();
        } finally {
            if (res != null) try { res.close(); } catch (Exception ignored) {}
            try { tIds.close(); } catch (Exception ignored) {}
            try { tMask.close(); } catch (Exception ignored) {}
            try { tType.close(); } catch (Exception ignored) {}
        }
    }
}

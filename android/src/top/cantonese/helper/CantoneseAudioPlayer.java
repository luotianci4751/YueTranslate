package top.cantonese.helper;

import android.content.Context;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.os.Build;
import android.speech.tts.TextToSpeech;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class CantoneseAudioPlayer {

    private final Context ctx;
    private MediaPlayer mediaPlayer;
    private TextToSpeech fallbackTts;
    private boolean fallbackReady = false;
    private volatile int playToken = 0;

    public CantoneseAudioPlayer(Context context) {
        this.ctx = context.getApplicationContext();
        this.fallbackTts = new TextToSpeech(this.ctx, new TextToSpeech.OnInitListener() {
            @Override
            public void onInit(int status) {
                if (status != TextToSpeech.SUCCESS) return;
                Locale[] locs = new Locale[]{
                        new Locale("yue", "HK"),
                        new Locale("zh", "HK"),
                        new Locale("yue"),
                        Locale.TRADITIONAL_CHINESE,
                        Locale.SIMPLIFIED_CHINESE
                };
                for (Locale l : locs) {
                    if (fallbackTts.isLanguageAvailable(l) >= TextToSpeech.LANG_AVAILABLE) {
                        fallbackTts.setLanguage(l);
                        fallbackReady = true;
                        return;
                    }
                }
                fallbackReady = true;
            }
        });
    }

    public synchronized void stop() {
        playToken++;
        releasePlayer();
        if (fallbackTts != null) {
            try { fallbackTts.stop(); } catch (Exception ignored) {}
        }
    }

    private synchronized void releasePlayer() {
        if (mediaPlayer != null) {
            try { mediaPlayer.stop(); } catch (Exception ignored) {}
            try { mediaPlayer.release(); } catch (Exception ignored) {}
            mediaPlayer = null;
        }
    }

    public synchronized void shutdown() {
        stop();
        if (fallbackTts != null) {
            try { fallbackTts.shutdown(); } catch (Exception ignored) {}
            fallbackTts = null;
        }
    }

    public String speak(final String rawText, final float rate, final boolean isCantonese) {
        return speakLang(rawText, rate, isCantonese ? "yue" : "zh-CN");
    }

    public String speakLang(final String rawText, final float rate, final String langCode) {
        if (rawText == null || rawText.trim().isEmpty()) return "ERR_EMPTY";
        final String clean = rawText.trim();
        final float clampedRate = Math.max(0.6f, Math.min(1.4f, rate));
        final String targetLang = (langCode == null || langCode.isEmpty()) ? "yue" : langCode;
        final int token;
        synchronized (this) {
            playToken++;
            token = playToken;
            releasePlayer();
            if (fallbackTts != null) {
                try { fallbackTts.stop(); } catch (Exception ignored) {}
            }
        }

        final List<String> chunks = splitChunks(clean, 140);

        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    List<File> audioFiles = new ArrayList<File>();
                    for (String chunk : chunks) {
                        if (token != playToken) return;
                        File f = fetchOrCachedMp3(chunk, targetLang);
                        audioFiles.add(f);
                    }
                    if (token != playToken || audioFiles.isEmpty()) return;
                    playSequential(audioFiles, 0, clampedRate, token);
                } catch (Exception e) {
                    if (token != playToken) return;
                    speakFallbackTts(clean, clampedRate);
                }
            }
        }).start();

        if ("yue".equals(targetLang)) return "OK:粤语标准音";
        if ("zh-TW".equals(targetLang)) return "OK:台闽语音";
        return "OK:普通话语音";
    }

    private void playSequential(final List<File> files, final int idx, final float rate, final int token) {
        if (token != playToken || idx >= files.size()) return;
        synchronized (this) {
            if (token != playToken) return;
            releasePlayer();
            try {
                final MediaPlayer mp = new MediaPlayer();
                mp.setAudioStreamType(AudioManager.STREAM_MUSIC);
                mp.setDataSource(files.get(idx).getAbsolutePath());
                mp.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                    @Override
                    public void onCompletion(MediaPlayer p) {
                        if (token == playToken && idx + 1 < files.size()) {
                            playSequential(files, idx + 1, rate, token);
                        } else {
                            releasePlayer();
                        }
                    }
                });
                mp.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                    @Override
                    public boolean onError(MediaPlayer p, int what, int extra) {
                        releasePlayer();
                        return true;
                    }
                });
                mp.prepare();
                if (Build.VERSION.SDK_INT >= 23) {
                    try {
                        PlaybackParams pp = mp.getPlaybackParams();
                        pp.setSpeed(rate);
                        mp.setPlaybackParams(pp);
                    } catch (Exception ignored) {}
                }
                mediaPlayer = mp;
                mp.start();
            } catch (Exception e) {
                releasePlayer();
            }
        }
    }

    private void speakFallbackTts(String text, float rate) {
        if (!fallbackReady || fallbackTts == null) return;
        try {
            fallbackTts.setSpeechRate(rate);
            if (Build.VERSION.SDK_INT >= 21) {
                fallbackTts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "fb_" + System.currentTimeMillis());
            } else {
                fallbackTts.speak(text, TextToSpeech.QUEUE_FLUSH, null);
            }
        } catch (Exception ignored) {}
    }

    private File fetchOrCachedMp3(String chunk, String langCode) throws Exception {
        File cacheDir = new File(ctx.getCacheDir(), "tts_cache");
        if (!cacheDir.exists()) cacheDir.mkdirs();

        // Keep cache tidy (max ~80 files)
        File[] existing = cacheDir.listFiles();
        if (existing != null && existing.length > 80) {
            for (int i = 0; i < 20; i++) existing[i].delete();
        }

        String hash = md5(langCode + "|" + chunk);
        File target = new File(cacheDir, hash + ".mp3");
        if (target.exists() && target.length() > 512) {
            return target;
        }

        String urlStr = "https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl="
                + langCode + "&q=" + URLEncoder.encode(chunk, "UTF-8");
        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
        conn.setConnectTimeout(6000);
        conn.setReadTimeout(10000);
        conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14)");
        int code = conn.getResponseCode();
        if (code != 200) throw new Exception("TTS HTTP " + code);

        File tmp = new File(cacheDir, hash + ".tmp");
        InputStream is = conn.getInputStream();
        FileOutputStream fos = new FileOutputStream(tmp);
        byte[] buf = new byte[8192];
        int n;
        long total = 0;
        while ((n = is.read(buf)) != -1) {
            fos.write(buf, 0, n);
            total += n;
        }
        fos.close();
        is.close();
        if (total < 256) {
            tmp.delete();
            throw new Exception("Empty TTS audio");
        }
        tmp.renameTo(target);
        return target;
    }

    private List<String> splitChunks(String text, int maxLen) {
        List<String> out = new ArrayList<String>();
        String[] parts = text.split("(?<=[。！？!?；;\\n])");
        StringBuilder cur = new StringBuilder();
        for (String p : parts) {
            String t = p.trim();
            if (t.isEmpty()) continue;
            if (cur.length() + t.length() <= maxLen) {
                cur.append(t);
            } else {
                if (cur.length() > 0) {
                    out.add(cur.toString());
                    cur.setLength(0);
                }
                while (t.length() > maxLen) {
                    out.add(t.substring(0, maxLen));
                    t = t.substring(maxLen);
                }
                cur.append(t);
            }
        }
        if (cur.length() > 0) out.add(cur.toString());
        return out;
    }

    private String md5(String s) {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] d = md.digest(s.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder();
            for (byte b : d) sb.append(String.format("%02x", b & 0xff));
            return sb.toString();
        } catch (Exception e) {
            return String.valueOf(s.hashCode());
        }
    }
}

package top.cantonese.helper;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewTreeObserver;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

public class MainActivity extends Activity {

    private static final int REQ_CAMERA_PERM = 1001;
    private static final int REQ_CAMERA_CAPTURE = 1002;
    private static final int REQ_GALLERY_PICK = 1003;
    private static final int REQ_OVERLAY_PERM = 1004;
    private static final int REQ_AUDIO_PERM = 1005;
    private static final int REQ_VOICE_ACTIVITY = 1006;

    private FrameLayout rootLayout;
    private WebView webView;
    private View splashOverlay;
    private boolean splashDismissed = false;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private CantoneseAudioPlayer audioPlayer;
    private SpeechRecognizer speechRecognizer;
    private boolean voiceListening = false;
    private String pendingVoiceLang = "zh-CN";
    private long voiceStartMs = 0L;
    private boolean voiceRetriedFallbackLang = false;
    private long lastBackPressMs = 0;
    private boolean lastKeyboardVisible = false;
    private Uri pendingCameraUri = null;
    private boolean pageLoaded = false;
    private String pendingWidgetAction = null;
    private String pendingWidgetText = null;
    private final Map<String, Boolean> modelDownloadCancel = new HashMap<String, Boolean>();
    private LocalOnnxOcrEngine localOcrEngine;
    private LocalSherpaAsrEngine localAsrEngine;
    private LocalGenAiLlmEngine localLlmEngine;
    private LocalOnnxEmotionEngine localEmotionEngine;
    private String emotionMlpJson = "";
    private android.content.BroadcastReceiver netReceiver;

    private volatile boolean lexiconLoaded = false;
    private volatile boolean updatingLexicon = false;
    private volatile String lexiconError = "";
    private String s2tData = "";
    private String jpData = "";
    private final List<String> dictChunks = new ArrayList<String>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        AppLogger.init(this);

        rootLayout = new FrameLayout(this);
        rootLayout.setFitsSystemWindows(true);

        SharedPreferences sp = getSharedPreferences("cantonese_helper", MODE_PRIVATE);
        String savedTheme = sp.getString("yue_theme", "auto");
        String savedNav = sp.getString("yue_nav_style", "floating");
        boolean isNight = isNightTheme(savedTheme);
        int canvasColor = isNight ? Color.parseColor("#000000") : Color.parseColor("#F5F6F8");
        applySystemBars(savedTheme, savedNav);

        webView = new WebView(this);
        webView.setBackgroundColor(canvasColor);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        rootLayout.addView(webView);

        // Seamless native animated splash overlay (zero black flash while WebView paints!)
        splashOverlay = createSplashView(isNight, canvasColor);
        rootLayout.addView(splashOverlay);
        setContentView(rootLayout);

        // Safety fallback: never let splash linger > 1.8s
        mainHandler.postDelayed(new Runnable() {
            @Override
            public void run() { dismissSplash(); }
        }, 1800);

        // Detect soft keyboard open/close reliably so floating bottom bar NEVER jumps up
        rootLayout.getViewTreeObserver().addOnGlobalLayoutListener(new ViewTreeObserver.OnGlobalLayoutListener() {
            @Override
            public void onGlobalLayout() {
                Rect r = new Rect();
                rootLayout.getWindowVisibleDisplayFrame(r);
                int screenH = rootLayout.getRootView().getHeight();
                int keypadH = screenH - r.bottom;
                boolean visible = keypadH > screenH * 0.16;
                if (visible != lastKeyboardVisible) {
                    lastKeyboardVisible = visible;
                    evalJs("window.onKeyboardVisibilityChanged && window.onKeyboardVisibilityChanged(" + visible + ");");
                }
            }
        });

        preloadLexiconAsync();
        audioPlayer = new CantoneseAudioPlayer(this);
        localOcrEngine = new LocalOnnxOcrEngine(this);
        localAsrEngine = new LocalSherpaAsrEngine(this);
        localLlmEngine = new LocalGenAiLlmEngine(this);
        localEmotionEngine = new LocalOnnxEmotionEngine(this);
        try {
            emotionMlpJson = readStreamToString(getAssets().open("emotion_mlp_int8.json"));
        } catch (Exception ignored) { emotionMlpJson = ""; }

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setAllowFileAccess(true);
        ws.setDatabaseEnabled(true);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setTextZoom(100);
        if (Build.VERSION.SDK_INT >= 21) {
            ws.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                pageLoaded = true;
                mainHandler.postDelayed(new Runnable() {
                    @Override
                    public void run() {
                        dismissSplash();
                        pushNetworkStateToJs();
                        flushPendingWidgetAction();
                    }
                }, 220);
            }
        });
        registerNetworkReceiver();
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(android.webkit.ConsoleMessage cm) {
                if (cm != null && cm.messageLevel() != null) {
                    String lv = cm.messageLevel().name();
                    if ("ERROR".equals(lv) || "WARNING".equals(lv)) {
                        AppLogger.log(lv, "WebView", cm.message() + " (L" + cm.lineNumber() + ")");
                    }
                }
                return super.onConsoleMessage(cm);
            }
        });
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
        captureWidgetIntent(getIntent());
        webView.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureWidgetIntent(intent);
        if (pageLoaded) flushPendingWidgetAction();
    }

    private void captureWidgetIntent(Intent intent) {
        if (intent == null) return;
        String act = intent.getStringExtra("widget_action");
        if (act != null && !act.isEmpty()) {
            pendingWidgetAction = act;
            pendingWidgetText = intent.getStringExtra("widget_text");
            intent.removeExtra("widget_action");
            intent.removeExtra("widget_text");
        }
    }

    private void flushPendingWidgetAction() {
        if (pendingWidgetAction == null) return;
        final String act = pendingWidgetAction;
        final String txt = pendingWidgetText != null ? pendingWidgetText : "";
        pendingWidgetAction = null;
        pendingWidgetText = null;
        if ("float".equals(act)) {
            if (FloatingTranslateService.isRunning) {
                stopService(new Intent(this, FloatingTranslateService.class));
                evalJs("window.onFloatingStateChanged && window.onFloatingStateChanged(false);toast && toast('已关闭悬浮翻译球');");
            } else if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(this)) {
                Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()));
                startActivityForResult(i, REQ_OVERLAY_PERM);
            } else {
                startService(new Intent(this, FloatingTranslateService.class));
                evalJs("window.onFloatingStateChanged && window.onFloatingStateChanged(true);toast && toast('已开启悬浮翻译球');");
            }
            return;
        }
        evalJs("window.onNativeWidgetAction && window.onNativeWidgetAction('" + jsEscape(act) + "','" + jsEscape(txt) + "');");
    }

    private boolean isNightTheme(String mode) {
        boolean sysNight = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
        return "dark".equals(mode) || ("auto".equals(mode) && sysNight);
    }

    private int dp(int v) {
        return Math.round(TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()));
    }

    private View createSplashView(boolean isNight, int bgColor) {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(bgColor);
        box.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        ImageView icon = new ImageView(this);
        icon.setImageResource(R.drawable.ic_launcher);
        LinearLayout.LayoutParams iconLp = new LinearLayout.LayoutParams(dp(84), dp(84));
        box.addView(icon, iconLp);

        TextView title = new TextView(this);
        title.setText("白话翻译");
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 23);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(isNight ? Color.parseColor("#F3F4F6") : Color.parseColor("#111827"));
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        titleLp.topMargin = dp(16);
        box.addView(title, titleLp);

        TextView sub = new TextView(this);
        sub.setText("港 · 广 · 桂 · 澳 · 四邑 · 粤西白话");
        sub.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        sub.setTextColor(isNight ? Color.parseColor("#9CA3AF") : Color.parseColor("#6B7280"));
        LinearLayout.LayoutParams subLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        subLp.topMargin = dp(6);
        box.addView(sub, subLp);

        return box;
    }

    private void dismissSplash() {
        if (splashDismissed || splashOverlay == null) return;
        splashDismissed = true;
        splashOverlay.animate()
                .alpha(0f)
                .scaleX(1.04f)
                .scaleY(1.04f)
                .setDuration(260)
                .withEndAction(new Runnable() {
                    @Override
                    public void run() {
                        if (splashOverlay != null && splashOverlay.getParent() != null) {
                            rootLayout.removeView(splashOverlay);
                        }
                        splashOverlay = null;
                    }
                })
                .start();
    }

    private void evalJs(final String js) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (webView != null) {
                    webView.evaluateJavascript(js, null);
                }
            }
        });
    }

    private void applySystemBars(String mode, String navStyle) {
        boolean sysNight = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
        boolean isNight = "dark".equals(mode) || ("auto".equals(mode) && sysNight);
        int canvasColor = isNight ? Color.parseColor("#000000") : Color.parseColor("#F5F6F8");
        int navBarColor = "docked".equals(navStyle)
                ? (isNight ? Color.parseColor("#14161A") : Color.parseColor("#FFFFFF"))
                : canvasColor;
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= 21) {
            window.setStatusBarColor(canvasColor);
            window.setNavigationBarColor(navBarColor);
        }
        if (Build.VERSION.SDK_INT >= 23) {
            int flags = 0;
            if (!isNight) {
                flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                if (Build.VERSION.SDK_INT >= 26) {
                    flags |= 0x00000010;
                }
            }
            window.getDecorView().setSystemUiVisibility(flags);
        }
        if (rootLayout != null) {
            rootLayout.setBackgroundColor(canvasColor);
        }
    }

    private void initTts() { }

    private File getOverrideDir() {
        return new File(getFilesDir(), "lexicon_override");
    }

    private InputStream openLexiconStream(String name) throws Exception {
        File override = new File(getOverrideDir(), name);
        if (override.exists() && override.length() > 0) {
            return new FileInputStream(override);
        }
        return getAssets().open(name);
    }

    private void preloadLexiconAsync() {
        lexiconLoaded = false;
        lexiconError = "";
        new Thread(new Runnable() {
            @Override
            public void run() {
                loadLexiconSync();
            }
        }).start();
    }

    private synchronized void loadLexiconSync() {
        try {
            s2tData = readStreamToString(openLexiconStream("s2t.txt"));
            jpData = readStreamToString(openLexiconStream("jp.tsv"));

            dictChunks.clear();
            InputStream is = openLexiconStream("dict.tsv");
            BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8), 32768);
            StringBuilder sb = new StringBuilder(262144);
            int count = 0;
            String line;
            while ((line = br.readLine()) != null) {
                if (count > 0) sb.append('\n');
                sb.append(line);
                count++;
                if (count >= 4000) {
                    dictChunks.add(sb.toString());
                    sb.setLength(0);
                    count = 0;
                }
            }
            if (sb.length() > 0) {
                dictChunks.add(sb.toString());
            }
            br.close();
            lexiconError = "";
            lexiconLoaded = true;
        } catch (Exception e) {
            lexiconError = e.getMessage() != null ? e.getMessage() : e.toString();
            lexiconLoaded = true;
        }
    }

    private String readStreamToString(InputStream is) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8), 16384);
        StringBuilder sb = new StringBuilder();
        char[] buf = new char[8192];
        int n;
        while ((n = br.read(buf)) != -1) sb.append(buf, 0, n);
        br.close();
        return sb.toString();
    }

    private String httpGet(String urlStr) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
        conn.setConnectTimeout(12000);
        conn.setReadTimeout(20000);
        conn.setRequestProperty("User-Agent", "CantoneseHelper/4.0");
        int code = conn.getResponseCode();
        if (code < 200 || code >= 300) {
            throw new Exception("HTTP " + code);
        }
        return readStreamToString(conn.getInputStream());
    }

    private void notifyUpdateProgress(int pct, String msg, boolean done, boolean ok) {
        String safe = msg.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ");
        evalJs("window.onLexiconUpdateProgress && window.onLexiconUpdateProgress(" + pct + ",'" + safe + "'," + done + "," + ok + ");");
    }

    private void runOnlineLexiconUpdate() {
        if (updatingLexicon) return;
        updatingLexicon = true;
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    File dir = getOverrideDir();
                    if (!dir.exists()) dir.mkdirs();

                    notifyUpdateProgress(8, "正在拉取最新 OpenCC 港繁字表…", false, true);
                    String stRaw = httpGet("https://cdn.jsdelivr.net/gh/BYVoid/OpenCC@master/data/dictionary/STCharacters.txt");
                    String hkRaw = httpGet("https://cdn.jsdelivr.net/gh/BYVoid/OpenCC@master/data/dictionary/HKVariants.txt");

                    Map<String, String> hkMap = new HashMap<String, String>();
                    for (String line : hkRaw.split("\n")) {
                        String t = line.trim();
                        if (t.isEmpty() || t.startsWith("#")) continue;
                        String[] p = t.split("\t");
                        if (p.length >= 2) hkMap.put(p[0], p[1].split(" ")[0]);
                    }
                    StringBuilder s2tSb = new StringBuilder();
                    Set<String> seenS2t = new HashSet<String>();
                    for (String line : stRaw.split("\n")) {
                        String t = line.trim();
                        if (t.isEmpty() || t.startsWith("#")) continue;
                        String[] p = t.split("\t");
                        if (p.length >= 2) {
                            String k = p[0];
                            String v = p[1].split(" ")[0];
                            if (hkMap.containsKey(v)) v = hkMap.get(v);
                            if (!k.equals(v) && k.length() == 1 && v.length() == 1) {
                                s2tSb.append(k).append(v);
                                seenS2t.add(k);
                            }
                        }
                    }
                    for (Map.Entry<String, String> en : hkMap.entrySet()) {
                        String k = en.getKey(), v = en.getValue();
                        if (!k.equals(v) && k.length() == 1 && v.length() == 1 && !seenS2t.contains(k)) {
                            s2tSb.append(k).append(v);
                        }
                    }

                    notifyUpdateProgress(22, "正在更新 Rime 粤拼单字表…", false, true);
                    String rimeRaw = httpGet("https://cdn.jsdelivr.net/gh/rime/rime-cantonese@main/jyut6ping3.chars.dict.yaml");
                    Map<String, String> charJp = new HashMap<String, String>();
                    Map<String, Double> charWeight = new HashMap<String, Double>();
                    boolean inData = false;
                    for (String line : rimeRaw.split("\n")) {
                        String t = line.trim();
                        if ("...".equals(t)) { inData = true; continue; }
                        if (!inData || t.isEmpty() || t.startsWith("#")) continue;
                        String[] p = t.split("\t");
                        if (p.length < 2 || p[0].length() != 1) continue;
                        double w = 100.0;
                        if (p.length >= 3) {
                            try { w = Double.parseDouble(p[2].replace("%", "")); } catch (Exception ignored) { w = 0.0; }
                        }
                        Double oldW = charWeight.get(p[0]);
                        if (oldW == null || w > oldW) {
                            charJp.put(p[0], p[1]);
                            charWeight.put(p[0], w);
                        }
                    }
                    // High-freq spoken Cantonese defaults
                    String[][] overrides = new String[][]{
                            {"好","hou2"},{"而","ji4"},{"家","gaa1"},{"有","jau5"},{"冇","mou5"},
                            {"睇","tai2"},{"呢","ne1"},{"個","go3"},{"嘅","ge3"},{"喺","hai2"},
                            {"唔","m4"},{"佢","keoi5"},{"咗","zo2"},{"咁","gam3"},{"嘢","je5"},
                            {"晒","saai3"},{"啲","di1"},{"嚟","lai4"},{"搵","wan2"},{"咩","me1"},
                            {"呀","aa3"},{"啦","laa1"},{"㗎","gaa3"},{"會","wui5"},{"得","dak1"},
                            {"使","sai2"},{"清","cing1"},{"資","zi1"},{"料","liu2"},{"場","coeng4"}
                    };
                    for (String[] ov : overrides) charJp.put(ov[0], ov[1]);

                    StringBuilder jpSb = new StringBuilder();
                    for (Map.Entry<String, String> en : charJp.entrySet()) {
                        if (jpSb.length() > 0) jpSb.append('\n');
                        jpSb.append(en.getKey()).append('\t').append(en.getValue());
                    }

                    notifyUpdateProgress(34, "正在检查《粵典 words.hk》最新分片…", false, true);
                    String manifestRaw = httpGet("https://cdn.jsdelivr.net/gh/jyutjyucom/Jyutjyu@main/public/dictionaries/cantowords/manifest.json");
                    JSONObject chunksObj = new JSONObject(manifestRaw).getJSONObject("chunks");
                    List<String> files = new ArrayList<String>();
                    Iterator<String> keys = chunksObj.keys();
                    while (keys.hasNext()) {
                        String k = keys.next();
                        files.add(chunksObj.getJSONObject(k).getString("file"));
                    }

                    StringBuilder dictSb = new StringBuilder(1024 * 1024);
                    Set<String> seenDict = new HashSet<String>(60000);
                    int entryCount = 0;
                    for (int i = 0; i < files.size(); i++) {
                        int pct = 35 + (int) ((i * 58.0) / Math.max(1, files.size()));
                        notifyUpdateProgress(pct, "正在同步《粵典》分片 " + (i + 1) + "/" + files.size() + "…", false, true);
                        String chunkJson = httpGet("https://cdn.jsdelivr.net/gh/jyutjyucom/Jyutjyu@main/public/dictionaries/cantowords/" + files.get(i));
                        JSONArray arr = new JSONArray(chunkJson);
                        for (int j = 0; j < arr.length(); j++) {
                            JSONObject e = arr.getJSONObject(j);
                            JSONObject hwObj = e.optJSONObject("headword");
                            String hw = hwObj != null ? hwObj.optString("display", "").replaceAll("[\\t\\r\\n]", " ").trim() : "";
                            if (hw.isEmpty()) continue;
                            String jp = "";
                            JSONObject phObj = e.optJSONObject("phonetic");
                            if (phObj != null) {
                                JSONArray jpa = phObj.optJSONArray("jyutping");
                                if (jpa != null && jpa.length() > 0) {
                                    jp = jpa.optString(0, "");
                                    if (jpa.length() > 1) jp += " / " + jpa.optString(1, "");
                                    jp = jp.replaceAll("[\\t\\r\\n]", " ");
                                }
                            }
                            String key = hw + "|" + jp;
                            if (!seenDict.add(key)) continue;

                            StringBuilder defSb = new StringBuilder();
                            String ex = "";
                            JSONArray senses = e.optJSONArray("senses");
                            if (senses != null) {
                                int lim = Math.min(3, senses.length());
                                for (int s = 0; s < lim; s++) {
                                    JSONObject so = senses.getJSONObject(s);
                                    String d = so.optString("definition", "").replace("#", "").replaceAll("[\\t\\r\\n]", " ").trim();
                                    if (!d.isEmpty()) {
                                        if (defSb.length() > 0) defSb.append("；");
                                        defSb.append(d);
                                    }
                                    if (ex.isEmpty()) {
                                        JSONArray exa = so.optJSONArray("examples");
                                        if (exa != null && exa.length() > 0) {
                                            ex = exa.getJSONObject(0).optString("text", "").replace("#", "").replaceAll("[\\t\\r\\n]", " ").trim();
                                        }
                                    }
                                }
                            }
                            String defStr = defSb.length() > 160 ? defSb.substring(0, 160) : defSb.toString();
                            if (ex.length() > 80) ex = ex.substring(0, 80);
                            if (entryCount > 0) dictSb.append('\n');
                            dictSb.append(hw).append('\t').append(jp).append('\t').append(defStr).append('\t').append(ex);
                            entryCount++;
                        }
                    }

                    notifyUpdateProgress(95, "正在写入本机存储并热重载…", false, true);
                    writeFileUtf8(new File(dir, "s2t.txt"), s2tSb.toString());
                    writeFileUtf8(new File(dir, "jp.tsv"), jpSb.toString());
                    writeFileUtf8(new File(dir, "dict.tsv"), dictSb.toString());

                    String dateStr = new SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.getDefault()).format(new Date());
                    getSharedPreferences("cantonese_helper", MODE_PRIVATE).edit()
                            .putString("yue_lex_updated_at", dateStr)
                            .apply();

                    loadLexiconSync();
                    notifyUpdateProgress(100, "更新完成（" + entryCount + " 条《粵典》 · " + dateStr + "）", true, true);
                } catch (Exception e) {
                    notifyUpdateProgress(0, "更新失败：" + (e.getMessage() != null ? e.getMessage() : e.toString()), true, false);
                } finally {
                    updatingLexicon = false;
                }
            }
        }).start();
    }

    private void writeFileUtf8(File f, String content) throws Exception {
        FileOutputStream fos = new FileOutputStream(f);
        fos.write(content.getBytes(StandardCharsets.UTF_8));
        fos.close();
    }

    private void launchCameraInternal() {
        try {
            Intent intent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.Images.Media.TITLE, "yue_ocr_" + System.currentTimeMillis());
            cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            pendingCameraUri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
            if (pendingCameraUri != null) {
                intent.putExtra(MediaStore.EXTRA_OUTPUT, pendingCameraUri);
            }
            startActivityForResult(intent, REQ_CAMERA_CAPTURE);
        } catch (Exception e) {
            Toast.makeText(this, "无法启动相机：" + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private void processBitmapToJs(final Bitmap raw) {
        if (raw == null) return;
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    int w = raw.getWidth();
                    int h = raw.getHeight();
                    int maxSide = 1280;
                    Bitmap scaled = raw;
                    if (w > maxSide || h > maxSide) {
                        float ratio = Math.min((float) maxSide / w, (float) maxSide / h);
                        scaled = Bitmap.createScaledBitmap(raw, Math.round(w * ratio), Math.round(h * ratio), true);
                    }
                    ByteArrayOutputStream baos = new ByteArrayOutputStream();
                    scaled.compress(Bitmap.CompressFormat.JPEG, 82, baos);
                    String b64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
                    evalJs("window.onPhotoPicked && window.onPhotoPicked('data:image/jpeg;base64," + b64 + "'," + scaled.getWidth() + "," + scaled.getHeight() + ");");
                } catch (Exception e) {
                    evalJs("toast && toast('图片处理失败');");
                }
            }
        }).start();
    }

    private String jsEscape(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("'", "\\'").replace("\r", "").replace("\n", "\\n");
    }

    private void startLocalSenseVoice() {
        if (audioPlayer != null) audioPlayer.stop();
        localAsrEngine.start(new LocalSherpaAsrEngine.Listener() {
            @Override
            public void onState(boolean listening, String msg) {
                voiceListening = listening;
                evalJs("window.onVoiceState && window.onVoiceState(" + (listening ? "true" : "false") + ",'" + jsEscape(msg) + "');");
            }
            @Override
            public void onRms(float normalizedLevel) {
                int lv = Math.max(0, Math.min(100, Math.round(normalizedLevel * 100f)));
                evalJs("window.onVoiceRms && window.onVoiceRms(" + lv + ");");
            }
            @Override
            public void onResult(String text, String lang, String emotion) {
                evalJs("window.onVoiceFinal && window.onVoiceFinal('" + jsEscape(text) + "');");
            }
            @Override
            public void onError(String err) {
                evalJs("toast && toast('端侧语音识别失败：" + jsEscape(err) + "');");
            }
        });
    }

    private boolean tryLaunchVoiceIntentFallback(String langTag) {
        try {
            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, langTag);
            intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "请说话（普通话 / 粤语）");
            if (intent.resolveActivity(getPackageManager()) != null) {
                startActivityForResult(intent, REQ_VOICE_ACTIVITY);
                return true;
            }
        } catch (Exception e) {
            AppLogger.log("WARN", "Voice", "Voice Intent activity fallback failed: " + e.getMessage());
        }
        return false;
    }

    private void destroySpeechRecognizerSafe() {
        if (speechRecognizer != null) {
            try { speechRecognizer.cancel(); } catch (Exception ignored) {}
            try { speechRecognizer.destroy(); } catch (Exception ignored) {}
            speechRecognizer = null;
        }
    }

    private void startVoiceInternal(final String langTag) {
        String asrMode = getSharedPreferences("cantonese_helper", MODE_PRIVATE).getString("yue_asr_engine", "system");
        // Tier 1: Auto-prefer local SenseVoice whenever the offline pack is installed (works 100% offline & on CN ROMs)
        if (localAsrEngine != null && localAsrEngine.isReady()) {
            if (!"local_sherpa".equals(asrMode)) {
                getSharedPreferences("cantonese_helper", MODE_PRIVATE).edit().putString("yue_asr_engine", "local_sherpa").apply();
            }
            startLocalSenseVoice();
            return;
        }

        // Tier 2: System SpeechRecognizer (fresh instance + EXTRA_CALLING_PACKAGE + auto language/Intent fallback)
        try {
            if (!SpeechRecognizer.isRecognitionAvailable(this)) {
                if (!tryLaunchVoiceIntentFallback(langTag)) {
                    evalJs("window.onVoiceServiceUnavailable && window.onVoiceServiceUnavailable(0,'系统未安装语音识别服务');");
                }
                return;
            }
            if (audioPlayer != null) audioPlayer.stop();
            destroySpeechRecognizerSafe();
            voiceStartMs = System.currentTimeMillis();
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override
                public void onReadyForSpeech(Bundle params) {
                    voiceListening = true;
                    evalJs("window.onVoiceState && window.onVoiceState(true,'正在聆听，请说话…');");
                }
                @Override public void onBeginningOfSpeech() {}
                @Override
                public void onRmsChanged(float rmsdB) {
                    int lv = Math.max(0, Math.min(100, Math.round((rmsdB + 2f) * 10f)));
                    evalJs("window.onVoiceRms && window.onVoiceRms(" + lv + ");");
                }
                @Override public void onBufferReceived(byte[] buffer) {}
                @Override public void onEndOfSpeech() {}
                @Override
                public void onError(int error) {
                    long elapsed = System.currentTimeMillis() - voiceStartMs;
                    voiceListening = false;
                    AppLogger.log("WARN", "Voice", "System SpeechRecognizer error=" + error + " elapsed=" + elapsed + "ms lang=" + langTag);
                    destroySpeechRecognizerSafe();

                    // Auto-fallback to local SenseVoice if installed
                    if (localAsrEngine != null && localAsrEngine.isReady()) {
                        startLocalSenseVoice();
                        return;
                    }

                    // If yue-Hant-HK rejected by OEM ROM, retry once with zh-CN
                    if (!voiceRetriedFallbackLang && !"zh-CN".equals(langTag)
                            && (error == 12 || error == 13 || error == SpeechRecognizer.ERROR_SERVER || error == SpeechRecognizer.ERROR_CLIENT)) {
                        voiceRetriedFallbackLang = true;
                        startVoiceInternal("zh-CN");
                        return;
                    }

                    // If system headless service rejected immediately (<1.8s) due to CN ROM / GMS stub, try Voice Intent Activity or show actionable SenseVoice guide!
                    boolean serviceBroken = (error == SpeechRecognizer.ERROR_CLIENT
                            || error == SpeechRecognizer.ERROR_SERVER
                            || error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY
                            || error == 10 || error == 11 || error == 12 || error == 13 || error == 14 || error == 15)
                            || (elapsed < 1200 && error != SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS && error != SpeechRecognizer.ERROR_AUDIO);

                    if (serviceBroken) {
                        if (tryLaunchVoiceIntentFallback(langTag)) {
                            evalJs("window.onVoiceState && window.onVoiceState(false,'');");
                            return;
                        }
                        String reason = "系统语音服务拒绝响应（错误码 " + error + "）";
                        if (error == 12 || error == 13) reason = "系统语音服务不支持该语种（错误码 " + error + "）";
                        else if (error == SpeechRecognizer.ERROR_SERVER || error == 11) reason = "系统语音服务未连接或不可用（错误码 " + error + "）";
                        evalJs("window.onVoiceState && window.onVoiceState(false,'');");
                        evalJs("window.onVoiceServiceUnavailable && window.onVoiceServiceUnavailable(" + error + ",'" + jsEscape(reason) + "');");
                        return;
                    }

                    String msg = "语音识别中断（错误码 " + error + "）";
                    if (error == SpeechRecognizer.ERROR_NO_MATCH) msg = "未识别到清晰语音，请靠近麦克风重试";
                    else if (error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) msg = "未检测到说话，请再试一次";
                    else if (error == SpeechRecognizer.ERROR_AUDIO) msg = "麦克风录制失败，请检查权限";
                    else if (error == SpeechRecognizer.ERROR_NETWORK || error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT) msg = "系统语音服务网络超时";
                    else if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) msg = "缺少麦克风权限";
                    evalJs("window.onVoiceState && window.onVoiceState(false,'" + jsEscape(msg) + "');");
                }
                @Override
                public void onResults(Bundle results) {
                    voiceListening = false;
                    ArrayList<String> list = results != null ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                    String best = (list != null && !list.isEmpty()) ? list.get(0) : "";
                    evalJs("window.onVoiceFinal && window.onVoiceFinal('" + jsEscape(best) + "');");
                    evalJs("window.onVoiceState && window.onVoiceState(false,'');");
                }
                @Override
                public void onPartialResults(Bundle partialResults) {
                    ArrayList<String> list = partialResults != null ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                    if (list != null && !list.isEmpty()) {
                        evalJs("window.onVoicePartial && window.onVoicePartial('" + jsEscape(list.get(0)) + "');");
                    }
                }
                @Override public void onEvent(int eventType, Bundle params) {}
            });

            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, langTag);
            intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            voiceListening = true;
            evalJs("window.onVoiceState && window.onVoiceState(true,'启动麦克风…');");
            speechRecognizer.startListening(intent);
        } catch (Exception e) {
            voiceListening = false;
            AppLogger.log("ERROR", "Voice", "startVoiceInternal exception: " + e.toString());
            if (!tryLaunchVoiceIntentFallback(langTag)) {
                evalJs("window.onVoiceState && window.onVoiceState(false,'');");
                evalJs("window.onVoiceServiceUnavailable && window.onVoiceServiceUnavailable(-1,'语音启动失败：" + jsEscape(e.getMessage()) + "');");
            }
        }
    }

    private void stopVoiceInternal() {
        voiceListening = false;
        if (localAsrEngine != null && localAsrEngine.isRecording()) {
            localAsrEngine.stop();
            // Let LocalSherpaAsrEngine finish decoding and emit onResult + onState(false, '')
            evalJs("window.onVoiceState && window.onVoiceState(true,'端侧离线模型转写中…');");
            return;
        }
        if (speechRecognizer != null) {
            try { speechRecognizer.stopListening(); } catch (Exception ignored) {}
        }
        evalJs("window.onVoiceState && window.onVoiceState(false,'');");
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_CAMERA_PERM) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                launchCameraInternal();
            } else {
                Toast.makeText(this, "需要相机权限才能拍照翻译", Toast.LENGTH_SHORT).show();
            }
        } else if (requestCode == REQ_AUDIO_PERM) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                startVoiceInternal(pendingVoiceLang);
            } else {
                Toast.makeText(this, "需要麦克风权限才能实时语音翻译", Toast.LENGTH_SHORT).show();
                evalJs("window.onVoiceState && window.onVoiceState(false,'未授予麦克风权限');");
            }
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_OVERLAY_PERM) {
            if (Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(this)) {
                startService(new Intent(this, FloatingTranslateService.class));
                evalJs("window.onFloatingStateChanged && window.onFloatingStateChanged(true);");
            } else {
                evalJs("window.onFloatingStateChanged && window.onFloatingStateChanged(false);");
            }
            return;
        }
        if (resultCode != RESULT_OK) return;

        if (requestCode == REQ_CAMERA_CAPTURE) {
            Bitmap bmp = null;
            try {
                if (pendingCameraUri != null) {
                    bmp = decodeUriWithExif(pendingCameraUri);
                }
                if (bmp == null && data != null && data.getExtras() != null) {
                    bmp = (Bitmap) data.getExtras().get("data");
                }
            } catch (Exception ignored) {}
            if (bmp != null) processBitmapToJs(bmp);
        } else if (requestCode == REQ_GALLERY_PICK && data != null && data.getData() != null) {
            try {
                Bitmap bmp = decodeUriWithExif(data.getData());
                if (bmp != null) processBitmapToJs(bmp);
            } catch (Exception e) {
                Toast.makeText(this, "读取图片失败", Toast.LENGTH_SHORT).show();
            }
        } else if (requestCode == REQ_VOICE_ACTIVITY && data != null) {
            ArrayList<String> list = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (list != null && !list.isEmpty() && list.get(0) != null && !list.get(0).trim().isEmpty()) {
                evalJs("window.onVoiceFinal && window.onVoiceFinal('" + jsEscape(list.get(0).trim()) + "');");
            }
        }
    }

    private Bitmap decodeUriWithExif(Uri uri) {
        File tmp = new File(getCacheDir(), "picked_tmp.jpg");
        try {
            InputStream is = getContentResolver().openInputStream(uri);
            if (is == null) return null;
            java.io.FileOutputStream fos = new java.io.FileOutputStream(tmp);
            byte[] buf = new byte[8192];
            int n;
            while ((n = is.read(buf)) > 0) fos.write(buf, 0, n);
            fos.close();
            is.close();

            Bitmap bmp = BitmapFactory.decodeFile(tmp.getAbsolutePath());
            if (bmp == null) return null;
            int rot = 0;
            try {
                ExifInterface exif = new ExifInterface(tmp.getAbsolutePath());
                int ori = exif.getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
                if (ori == ExifInterface.ORIENTATION_ROTATE_90) rot = 90;
                else if (ori == ExifInterface.ORIENTATION_ROTATE_180) rot = 180;
                else if (ori == ExifInterface.ORIENTATION_ROTATE_270) rot = 270;
            } catch (Exception ignored) {}
            if (rot != 0) {
                Matrix m = new Matrix();
                m.postRotate(rot);
                Bitmap rotated = Bitmap.createBitmap(bmp, 0, 0, bmp.getWidth(), bmp.getHeight(), m, true);
                if (rotated != bmp) bmp.recycle();
                bmp = rotated;
            }
            return bmp;
        } catch (Exception e) {
            return null;
        } finally {
            try { tmp.delete(); } catch (Exception ignored) {}
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                    "(function(){var lm=document.getElementById('logModal');if(lm&&lm.classList.contains('open')){closeLogModal();return 'LM';}var wn=document.getElementById('whatsNewModal');if(wn&&wn.classList.contains('open')){closeWhatsNewModal();return 'WN';}var wm=document.getElementById('welcomeModal');if(wm&&wm.classList.contains('open')){closeWelcomeModal();return 'WM';}var rm=document.getElementById('radialOverlay');if(rm&&rm.classList.contains('open')){closeRadialMenu();return 'RM';}var am=document.getElementById('aboutModal');if(am&&am.classList.contains('open')){closeAboutModal();return 'AM';}var ds=document.getElementById('dialectSheet');if(ds&&ds.classList.contains('open')){closeDialectSheet();return 'DS';}var pm=document.getElementById('photoModal');if(pm&&pm.classList.contains('open')){closePhotoModal();return 'PM';}var fs=document.getElementById('fsModal');if(fs&&fs.classList.contains('open')){closeFullscreen();return 'FS';}var a=document.querySelector('.tab-panel.active');if(a&&a.id!=='tab-translate'){switchTab('translate',document.querySelector('[data-tab=translate]'));return 'TAB';}return 'ROOT';})()",
                    new android.webkit.ValueCallback<String>() {
                        @Override
                        public void onReceiveValue(String value) {
                            if (value != null && (value.contains("LM") || value.contains("WN") || value.contains("WM") || value.contains("RM") || value.contains("AM") || value.contains("DS") || value.contains("PM") || value.contains("FS") || value.contains("TAB"))) {
                                return;
                            }
                            long now = System.currentTimeMillis();
                            if (now - lastBackPressMs < 2000) {
                                finish();
                            } else {
                                lastBackPressMs = now;
                                Toast.makeText(MainActivity.this, "再按一次退出白话翻译", Toast.LENGTH_SHORT).show();
                            }
                        }
                    }
            );
        } else {
            super.onBackPressed();
        }
    }

    @SuppressWarnings("deprecation")
    private boolean checkNetworkOnline() {
        try {
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return false;
            if (Build.VERSION.SDK_INT >= 23) {
                android.net.Network active = cm.getActiveNetwork();
                if (active != null) {
                    android.net.NetworkCapabilities nc = cm.getNetworkCapabilities(active);
                    if (nc != null && (nc.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET)
                            || nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_VPN)
                            || nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI)
                            || nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_CELLULAR)
                            || nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_ETHERNET))) {
                        return true;
                    }
                }
            }
            android.net.NetworkInfo ni = cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected();
        } catch (Exception e) {
            return true;
        }
    }

    @SuppressWarnings("deprecation")
    private String getNetworkTypeLabel() {
        try {
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return "offline";
            if (Build.VERSION.SDK_INT >= 23) {
                android.net.Network active = cm.getActiveNetwork();
                if (active != null) {
                    android.net.NetworkCapabilities nc = cm.getNetworkCapabilities(active);
                    if (nc != null) {
                        boolean vpn = nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_VPN);
                        if (nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI)) return vpn ? "Wi-Fi · VPN" : "Wi-Fi";
                        if (nc.hasTransport(android.net.NetworkCapabilities.TRANSPORT_CELLULAR)) return vpn ? "移动网络 · VPN" : "移动网络";
                        if (vpn) return "VPN 在线";
                        if (nc.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET)) return "在线";
                    }
                }
            }
            android.net.NetworkInfo ni = cm.getActiveNetworkInfo();
            if (ni == null || !ni.isConnected()) return "offline";
            int t = ni.getType();
            if (t == android.net.ConnectivityManager.TYPE_WIFI) return "Wi-Fi";
            if (t == android.net.ConnectivityManager.TYPE_MOBILE) return "移动网络";
            return "在线";
        } catch (Exception e) {
            return "在线";
        }
    }

    private void pushNetworkStateToJs() {
        if (!pageLoaded) return;
        boolean online = checkNetworkOnline();
        String label = getNetworkTypeLabel();
        evalJs("window.onNetworkStateChanged && window.onNetworkStateChanged(" + (online ? "true" : "false") + ",'" + jsEscape(label) + "');");
    }

    @SuppressWarnings("deprecation")
    private void registerNetworkReceiver() {
        try {
            netReceiver = new android.content.BroadcastReceiver() {
                @Override
                public void onReceive(Context context, Intent intent) {
                    pushNetworkStateToJs();
                }
            };
            registerReceiver(netReceiver, new android.content.IntentFilter(android.net.ConnectivityManager.CONNECTIVITY_ACTION));
        } catch (Exception ignored) {}
    }

    @Override
    protected void onDestroy() {
        if (netReceiver != null) {
            try { unregisterReceiver(netReceiver); } catch (Exception ignored) {}
            netReceiver = null;
        }
        if (localAsrEngine != null) localAsrEngine.release();
        if (localOcrEngine != null) localOcrEngine.release();
        if (localLlmEngine != null) localLlmEngine.release();
        if (localEmotionEngine != null) localEmotionEngine.release();
        if (speechRecognizer != null) {
            try { speechRecognizer.destroy(); } catch (Exception ignored) {}
            speechRecognizer = null;
        }
        if (audioPlayer != null) audioPlayer.shutdown();
        if (webView != null) webView.destroy();
        super.onDestroy();
    }

    public class AndroidBridge {
        @JavascriptInterface public boolean isLexiconReady() { return lexiconLoaded; }
        @JavascriptInterface public String getLexiconError() { return lexiconError; }
        @JavascriptInterface public String getS2t() { return s2tData; }
        @JavascriptInterface public String getJp() { return jpData; }
        @JavascriptInterface public String getEmotionMlpJson() { return emotionMlpJson; }
        @JavascriptInterface
        public String predictEmotionLocalOnnx(final String text) {
            if (localEmotionEngine == null || !localEmotionEngine.isReady()) return "";
            try {
                return localEmotionEngine.predictJson(text);
            } catch (Exception e) {
                AppLogger.log("ERROR", "LocalEmotion", e.getMessage());
                return "";
            }
        }
        @JavascriptInterface public int getDictChunkCount() { return dictChunks.size(); }
        @JavascriptInterface public String getDictChunk(int index) {
            return (index < 0 || index >= dictChunks.size()) ? "" : dictChunks.get(index);
        }

        @JavascriptInterface
        public void updateLexiconOnline() {
            runOnlineLexiconUpdate();
        }

        @JavascriptInterface
        public void resetLexiconToBuiltIn() {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    File dir = getOverrideDir();
                    if (dir.exists()) {
                        File[] fs = dir.listFiles();
                        if (fs != null) for (File f : fs) f.delete();
                    }
                    getSharedPreferences("cantonese_helper", MODE_PRIVATE).edit()
                            .remove("yue_lex_updated_at").apply();
                    loadLexiconSync();
                    notifyUpdateProgress(100, "已恢复内置词库", true, true);
                }
            }).start();
        }

        @JavascriptInterface
        public boolean isNetworkOnline() {
            return checkNetworkOnline();
        }

        @JavascriptInterface
        public String getNetworkType() {
            return getNetworkTypeLabel();
        }

        @JavascriptInterface
        public void logEvent(final String level, final String tag, final String msg) {
            AppLogger.log(level != null ? level : "INFO", tag != null ? tag : "JS", msg != null ? msg : "");
        }

        @JavascriptInterface
        public String getAppLogsText(final int maxLines) {
            return AppLogger.readRecent(maxLines > 0 ? maxLines : 200);
        }

        @JavascriptInterface
        public String getFullDiagnosticReportText() {
            String verName = "7.1.0";
            int verCode = 26;
            try {
                android.content.pm.PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
                if (pi.versionName != null) verName = pi.versionName;
                verCode = pi.versionCode;
            } catch (Exception ignored) {}
            return AppLogger.buildFullDiagnosticReport(MainActivity.this, verName, verCode, getNativeRuntimeStatusJson());
        }

        @JavascriptInterface
        public void clearAppLogs() {
            AppLogger.clear();
            evalJs("refreshLogViewer && refreshLogViewer();toast && toast('已清空运行日志');");
        }

        @JavascriptInterface
        public void exportLogsToDownloads() {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    try {
                        String report = getFullDiagnosticReportText();
                        String ts = new java.text.SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date());
                        String fileName = "白话翻译_日志_" + ts + ".txt";
                        byte[] data = report.getBytes(StandardCharsets.UTF_8);

                        boolean savedToDownloads = false;
                        if (Build.VERSION.SDK_INT >= 29) {
                            try {
                                ContentValues cv = new ContentValues();
                                cv.put("_display_name", fileName);
                                cv.put("mime_type", "text/plain");
                                Uri uri = getContentResolver().insert(Uri.parse("content://media/external/downloads"), cv);
                                if (uri != null) {
                                    java.io.OutputStream os = getContentResolver().openOutputStream(uri);
                                    if (os != null) {
                                        os.write(data);
                                        os.flush();
                                        os.close();
                                        savedToDownloads = true;
                                    }
                                }
                            } catch (Exception e) {
                                AppLogger.log("WARN", "ExportLog", "MediaStore.Downloads failed: " + e.getMessage());
                            }
                        }
                        if (savedToDownloads) {
                            evalJs("toast && toast('已导出日志到手机「下载/" + jsEscape(fileName) + "」');");
                        } else {
                            File dir = getExternalFilesDir(null);
                            if (dir == null) dir = getFilesDir();
                            File out = new File(dir, fileName);
                            java.io.FileOutputStream fos = new java.io.FileOutputStream(out);
                            fos.write(data);
                            fos.close();
                            evalJs("toast && toast('已导出日志：" + jsEscape(out.getAbsolutePath()) + "');");
                        }
                    } catch (Exception e) {
                        AppLogger.log("ERROR", "ExportLog", e.getMessage());
                        evalJs("toast && toast('导出日志失败：" + jsEscape(e.getMessage()) + "');");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void shareLogsViaSystem() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        String report = getFullDiagnosticReportText();
                        Intent share = new Intent(Intent.ACTION_SEND);
                        share.setType("text/plain");
                        share.putExtra(Intent.EXTRA_SUBJECT, "白话翻译 报错与诊断日志");
                        share.putExtra(Intent.EXTRA_TEXT, report);
                        startActivity(Intent.createChooser(share, "分享或发送诊断日志"));
                    } catch (Exception e) {
                        AppLogger.log("ERROR", "ShareLog", e.getMessage());
                        evalJs("toast && toast('调用分享失败：" + jsEscape(e.getMessage()) + "');");
                    }
                }
            });
        }

        @JavascriptInterface
        public void openExternalUrl(final String urlStr) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (urlStr != null && (urlStr.startsWith("http://") || urlStr.startsWith("https://"))) {
                            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(urlStr));
                            startActivity(i);
                        }
                    } catch (Exception e) {
                        evalJs("toast && toast('无法打开链接：" + jsEscape(e.getMessage()) + "');");
                    }
                }
            });
        }

        @JavascriptInterface
        public void checkRemoteUpdateAsync(final String urlStr, final boolean silent) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (urlStr == null || !urlStr.trim().startsWith("http")) {
                            throw new Exception("未配置更新服务器地址");
                        }
                        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr.trim()).openConnection();
                        conn.setRequestMethod("GET");
                        conn.setConnectTimeout(8000);
                        conn.setReadTimeout(8000);
                        conn.setRequestProperty("User-Agent", "CantoneseHelper/7.1");
                        int code = conn.getResponseCode();
                        if (code != 200) throw new Exception("服务器返回 HTTP " + code);
                        String body = readStreamToString(conn.getInputStream());
                        new JSONObject(body);
                        AppLogger.log("INFO", "Update", "Fetched remote manifest from " + urlStr.trim());
                        evalJs("window.onRemoteUpdateResult && window.onRemoteUpdateResult(true,'" + jsEscape(body) + "',''," + (silent ? "true" : "false") + ");");
                    } catch (Exception e) {
                        AppLogger.log("WARN", "Update", "Check update failed: " + e.getMessage());
                        evalJs("window.onRemoteUpdateResult && window.onRemoteUpdateResult(false,'','" + jsEscape(e.getMessage()) + "'," + (silent ? "true" : "false") + ");");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public String getNativeRuntimeStatusJson() {
            JSONObject o = new JSONObject();
            try {
                boolean ocrReady = localOcrEngine != null && localOcrEngine.isReady();
                boolean asrReady = localAsrEngine != null && localAsrEngine.isReady();
                boolean llmReady = localLlmEngine != null && localLlmEngine.isReady();
                boolean emotionReady = localEmotionEngine != null && localEmotionEngine.isReady();
                File rimeF = new File(new File(new File(getFilesDir(), "offline_models"), "yue_words_ext"), "jyut6ping3.words.dict.yaml");
                boolean rimeReady = rimeF.isFile() && rimeF.length() > 10000;
                o.put("ocrReady", ocrReady);
                o.put("asrReady", asrReady);
                o.put("llmReady", llmReady);
                o.put("emotionReady", emotionReady);
                o.put("rimeExtReady", rimeReady);
                o.put("ortVersion", "1.20.0");
                o.put("sherpaVersion", "1.10.35");
                o.put("genaiVersion", "0.6.0");

                // Compute folder sizes
                File base = new File(getFilesDir(), "offline_models");
                JSONObject sizes = new JSONObject();
                long total = 0;
                if (base.exists() && base.isDirectory()) {
                    File[] subs = base.listFiles();
                    if (subs != null) {
                        for (File sub : subs) {
                            long sz = calcDirSize(sub);
                            sizes.put(sub.getName(), sz);
                            total += sz;
                        }
                    }
                }
                o.put("sizes", sizes);
                o.put("totalBytes", total);
            } catch (Exception ignored) {}
            return o.toString();
        }

        private long calcDirSize(File f) {
            if (f == null || !f.exists()) return 0;
            if (f.isFile()) return f.getName().endsWith(".part") ? 0 : f.length();
            long sum = 0;
            File[] cs = f.listFiles();
            if (cs != null) for (File c : cs) sum += calcDirSize(c);
            return sum;
        }

        @JavascriptInterface
        public String getExtraRimeWords() {
            File rimeF = new File(new File(new File(getFilesDir(), "offline_models"), "yue_words_ext"), "jyut6ping3.words.dict.yaml");
            if (!rimeF.isFile() || rimeF.length() < 10000) return "";
            StringBuilder sb = new StringBuilder();
            int count = 0;
            try {
                BufferedReader br = new BufferedReader(new InputStreamReader(new FileInputStream(rimeF), StandardCharsets.UTF_8));
                String line;
                boolean inBody = false;
                while ((line = br.readLine()) != null) {
                    if (!inBody) {
                        if (line.equals("...")) inBody = true;
                        continue;
                    }
                    if (line.isEmpty() || line.startsWith("#")) continue;
                    String[] parts = line.split("\t");
                    if (parts.length >= 2) {
                        String w = parts[0].trim();
                        String jp = parts[1].trim();
                        if (w.length() >= 2 && w.length() <= 6 && !jp.isEmpty()) {
                            sb.append(w).append('\t').append(jp).append('\n');
                            count++;
                            if (count >= 12000) break;
                        }
                    }
                }
                br.close();
            } catch (Exception ignored) {}
            return sb.toString();
        }

        @JavascriptInterface
        public void deleteOfflineBundle(final String packId, final String folderName) {
            try {
                if ("ocr_ppv4".equals(folderName) && localOcrEngine != null) localOcrEngine.release();
                if ("asr_sensevoice".equals(folderName) && localAsrEngine != null) localAsrEngine.release();
                if ("llm_qwen_05b".equals(folderName) && localLlmEngine != null) localLlmEngine.release();
                if ("emotion_onnx".equals(folderName) && localEmotionEngine != null) localEmotionEngine.release();
                File dir = new File(new File(getFilesDir(), "offline_models"), folderName);
                deleteRecursive(dir);
                evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(packId) + "',0,0,0,'deleted','');");
            } catch (Exception e) {
                evalJs("toast && toast('删除失败：" + jsEscape(e.getMessage()) + "');");
            }
        }

        private void deleteRecursive(File f) {
            if (f == null || !f.exists()) return;
            if (f.isDirectory()) {
                File[] cs = f.listFiles();
                if (cs != null) for (File c : cs) deleteRecursive(c);
            }
            f.delete();
        }

        @JavascriptInterface
        public void downloadOfflineBundle(final String packId, final String folderName, final String filesJson) {
            synchronized (modelDownloadCancel) {
                modelDownloadCancel.put(packId, Boolean.FALSE);
            }
            new Thread(new Runnable() {
                @Override
                public void run() {
                    File dir = new File(new File(getFilesDir(), "offline_models"), folderName);
                    if (!dir.exists()) dir.mkdirs();
                    try {
                        JSONArray arr = new JSONArray(filesJson);
                        int totalFiles = arr.length();
                        long grandRead = 0;
                        long estTotalBytes = 0;
                        for (int i = 0; i < totalFiles; i++) {
                            estTotalBytes += arr.getJSONObject(i).optLong("estBytes", 0);
                        }
                        evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(packId) + "',1,0,"
                                + String.format(Locale.US, "%.1f", estTotalBytes / 1048576.0) + ",'downloading','');");

                        for (int i = 0; i < totalFiles; i++) {
                            JSONObject item = arr.getJSONObject(i);
                            String fn = item.getString("name");
                            String urlStr = item.getString("url");
                            File partFile = new File(dir, fn + ".part");
                            File finalFile = new File(dir, fn);
                            if (finalFile.isFile() && finalFile.length() > 0 && finalFile.length() >= item.optLong("minBytes", 1)) {
                                grandRead += finalFile.length();
                                continue;
                            }

                            HttpURLConnection conn = null;
                            InputStream is = null;
                            java.io.FileOutputStream fos = null;
                            try {
                                String currentUrl = urlStr;
                                for (int hops = 0; hops < 6; hops++) {
                                    conn = (HttpURLConnection) new URL(currentUrl).openConnection();
                                    conn.setInstanceFollowRedirects(false);
                                    conn.setConnectTimeout(15000);
                                    conn.setReadTimeout(35000);
                                    conn.setRequestProperty("User-Agent", "CantoneseHelper/7.0");
                                    int code = conn.getResponseCode();
                                    if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                                        String loc = conn.getHeaderField("Location");
                                        conn.disconnect();
                                        if (loc == null || loc.isEmpty()) throw new Exception("重定向地址为空");
                                        currentUrl = new URL(new URL(currentUrl), loc).toString();
                                        continue;
                                    }
                                    if (code != 200) throw new Exception(fn + " HTTP " + code);
                                    break;
                                }
                                if (conn == null) throw new Exception("连接失败");
                                is = conn.getInputStream();
                                fos = new java.io.FileOutputStream(partFile);
                                byte[] buf = new byte[32768];
                                long lastNotify = 0;
                                int n;
                                while ((n = is.read(buf)) > 0) {
                                    boolean cancelled;
                                    synchronized (modelDownloadCancel) {
                                        cancelled = Boolean.TRUE.equals(modelDownloadCancel.get(packId));
                                    }
                                    if (cancelled) {
                                        try { fos.close(); } catch (Exception ignored) {}
                                        try { partFile.delete(); } catch (Exception ignored) {}
                                        evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(packId) + "',0,0,0,'cancelled','');");
                                        return;
                                    }
                                    fos.write(buf, 0, n);
                                    grandRead += n;
                                    long now = System.currentTimeMillis();
                                    if (now - lastNotify >= 180) {
                                        lastNotify = now;
                                        int pct = estTotalBytes > 0 ? (int) Math.min(99, (grandRead * 100L) / estTotalBytes) : ((i + 1) * 90 / totalFiles);
                                        evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(packId) + "'," + pct + ","
                                                + String.format(Locale.US, "%.1f", grandRead / 1048576.0) + ","
                                                + String.format(Locale.US, "%.1f", estTotalBytes / 1048576.0) + ",'downloading','');");
                                    }
                                }
                                fos.flush();
                                fos.close();
                                fos = null;
                                is.close();
                                is = null;
                                if (finalFile.exists()) finalFile.delete();
                                if (!partFile.renameTo(finalFile)) throw new Exception("保存 " + fn + " 失败");
                            } finally {
                                try { if (fos != null) fos.close(); } catch (Exception ignored) {}
                                try { if (is != null) is.close(); } catch (Exception ignored) {}
                                try { if (conn != null) conn.disconnect(); } catch (Exception ignored) {}
                            }
                        }
                        double finalMb = calcDirSize(dir) / 1048576.0;
                        evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(packId) + "',100,"
                                + String.format(Locale.US, "%.1f", finalMb) + ","
                                + String.format(Locale.US, "%.1f", finalMb) + ",'done','');");
                    } catch (Exception e) {
                        AppLogger.log("ERROR", "ModelDL[" + packId + "]", e.getMessage());
                        evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(packId) + "',0,0,0,'error','" + jsEscape(e.getMessage()) + "');");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void ocrLocalOnnxAsync(final int reqId, final String dataUrl) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (localOcrEngine == null || !localOcrEngine.isReady()) {
                            throw new Exception("请先在「模型管理」下载 PP-OCRv4 离线模型包");
                        }
                        int comma = dataUrl.indexOf(',');
                        String b64 = comma >= 0 ? dataUrl.substring(comma + 1) : dataUrl;
                        byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
                        Bitmap bmp = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
                        if (bmp == null) throw new Exception("解码图片失败");
                        JSONArray boxes = localOcrEngine.recognize(bmp);
                        bmp.recycle();
                        String safeJson = jsEscape(boxes.toString());
                        evalJs("window.onOcrBoxesResult && window.onOcrBoxesResult(" + reqId + ",'" + safeJson + "','');");
                    } catch (Exception e) {
                        AppLogger.log("ERROR", "LocalOCR", e.getMessage());
                        evalJs("window.onOcrBoxesResult && window.onOcrBoxesResult(" + reqId + ",'[]','" + jsEscape(e.getMessage()) + "');");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void translateLocalLlmAsync(final int reqId, final String text, final String direction, final String dialectDesc, final String scriptMode) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    long t0 = System.currentTimeMillis();
                    try {
                        if (localLlmEngine == null || !localLlmEngine.isReady()) {
                            throw new Exception("请先在「模型管理」下载 Qwen2.5-0.5B 端侧大模型包");
                        }
                        String out = localLlmEngine.translate(text, direction, dialectDesc, scriptMode);
                        long ms = System.currentTimeMillis() - t0;
                        evalJs("window.onLocalLlmResult && window.onLocalLlmResult(" + reqId + ",'" + jsEscape(out) + "'," + ms + ",'');");
                    } catch (Exception e) {
                        long ms = System.currentTimeMillis() - t0;
                        AppLogger.log("ERROR", "LocalLLM", e.getMessage());
                        evalJs("window.onLocalLlmResult && window.onLocalLlmResult(" + reqId + ",''," + ms + ",'" + jsEscape(e.getMessage()) + "');");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public String listOfflineModelsJson() {
            JSONObject root = new JSONObject();
            try {
                File dir = new File(getFilesDir(), "offline_models");
                if (dir.exists() && dir.isDirectory()) {
                    File[] files = dir.listFiles();
                    if (files != null) {
                        for (File f : files) {
                            if (f.isFile() && !f.getName().endsWith(".part")) {
                                JSONObject item = new JSONObject();
                                item.put("size", f.length());
                                item.put("path", f.getAbsolutePath());
                                root.put(f.getName(), item);
                            }
                        }
                    }
                }
            } catch (Exception ignored) {}
            return root.toString();
        }

        @JavascriptInterface
        public void cancelOfflineModelDownload(final String id) {
            synchronized (modelDownloadCancel) {
                modelDownloadCancel.put(id, Boolean.TRUE);
            }
        }

        @JavascriptInterface
        public void deleteOfflineModel(final String id, final String fileName) {
            try {
                File dir = new File(getFilesDir(), "offline_models");
                File f = new File(dir, fileName);
                File part = new File(dir, fileName + ".part");
                if (part.exists()) part.delete();
                if (f.exists()) f.delete();
                evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(id) + "',0,0,0,'deleted','');");
            } catch (Exception e) {
                evalJs("toast && toast('删除失败：" + jsEscape(e.getMessage()) + "');");
            }
        }

        @JavascriptInterface
        public void downloadOfflineModel(final String id, final String fileName, final String urlStr) {
            synchronized (modelDownloadCancel) {
                modelDownloadCancel.put(id, Boolean.FALSE);
            }
            new Thread(new Runnable() {
                @Override
                public void run() {
                    File dir = new File(getFilesDir(), "offline_models");
                    if (!dir.exists()) dir.mkdirs();
                    File partFile = new File(dir, fileName + ".part");
                    File finalFile = new File(dir, fileName);
                    HttpURLConnection conn = null;
                    InputStream is = null;
                    java.io.FileOutputStream fos = null;
                    try {
                        evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(id) + "',1,0,0,'downloading','');");
                        String currentUrl = urlStr;
                        for (int hops = 0; hops < 6; hops++) {
                            conn = (HttpURLConnection) new URL(currentUrl).openConnection();
                            conn.setInstanceFollowRedirects(false);
                            conn.setConnectTimeout(15000);
                            conn.setReadTimeout(30000);
                            conn.setRequestProperty("User-Agent", "CantoneseHelper/6.5");
                            int code = conn.getResponseCode();
                            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                                String loc = conn.getHeaderField("Location");
                                conn.disconnect();
                                if (loc == null || loc.isEmpty()) throw new Exception("重定向地址为空");
                                currentUrl = new URL(new URL(currentUrl), loc).toString();
                                continue;
                            }
                            if (code != 200) throw new Exception("HTTP " + code);
                            break;
                        }
                        if (conn == null) throw new Exception("连接失败");
                        long total = conn.getContentLength();
                        if (total < 0) {
                            try {
                                String cl = conn.getHeaderField("Content-Length");
                                if (cl != null) total = Long.parseLong(cl.trim());
                            } catch (Exception ignored) {}
                        }
                        is = conn.getInputStream();
                        fos = new java.io.FileOutputStream(partFile);
                        byte[] buf = new byte[16384];
                        long readTotal = 0;
                        long lastNotify = 0;
                        int n;
                        while ((n = is.read(buf)) > 0) {
                            boolean cancelled;
                            synchronized (modelDownloadCancel) {
                                cancelled = Boolean.TRUE.equals(modelDownloadCancel.get(id));
                            }
                            if (cancelled) {
                                try { fos.close(); } catch (Exception ignored) {}
                                try { partFile.delete(); } catch (Exception ignored) {}
                                evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(id) + "',0,0,0,'cancelled','');");
                                return;
                            }
                            fos.write(buf, 0, n);
                            readTotal += n;
                            long now = System.currentTimeMillis();
                            if (now - lastNotify >= 180) {
                                lastNotify = now;
                                int pct = total > 0 ? (int) Math.min(99, (readTotal * 100L) / total) : 50;
                                double dlMb = readTotal / 1048576.0;
                                double totMb = total > 0 ? (total / 1048576.0) : 0;
                                evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(id) + "'," + pct + ","
                                        + String.format(Locale.US, "%.2f", dlMb) + ","
                                        + String.format(Locale.US, "%.2f", totMb) + ",'downloading','');");
                            }
                        }
                        fos.flush();
                        fos.close();
                        fos = null;
                        is.close();
                        is = null;
                        if (finalFile.exists()) finalFile.delete();
                        if (!partFile.renameTo(finalFile)) throw new Exception("保存文件失败");
                        double finalMb = finalFile.length() / 1048576.0;
                        evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(id) + "',100,"
                                + String.format(Locale.US, "%.2f", finalMb) + ","
                                + String.format(Locale.US, "%.2f", finalMb) + ",'done','');");
                    } catch (Exception e) {
                        try { if (partFile.exists()) partFile.delete(); } catch (Exception ignored) {}
                        evalJs("window.onOfflineModelProgress && window.onOfflineModelProgress('" + jsEscape(id) + "',0,0,0,'error','" + jsEscape(e.getMessage()) + "');");
                    } finally {
                        try { if (fos != null) fos.close(); } catch (Exception ignored) {}
                        try { if (is != null) is.close(); } catch (Exception ignored) {}
                        try { if (conn != null) conn.disconnect(); } catch (Exception ignored) {}
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public String getEngineCapabilitiesJson() {
            try {
                JSONObject o = new JSONObject();
                boolean asrAvail = SpeechRecognizer.isRecognitionAvailable(MainActivity.this);
                o.put("asrAvailable", asrAvail);
                String asrPkg = "未知";
                try {
                    Intent q = new Intent("android.speech.RecognitionService");
                    List<android.content.pm.ResolveInfo> list = getPackageManager().queryIntentServices(q, 0);
                    if (list != null && !list.isEmpty() && list.get(0).serviceInfo != null) {
                        asrPkg = list.get(0).serviceInfo.packageName;
                    }
                } catch (Exception ignored) {}
                o.put("asrService", asrPkg);
                boolean micPerm = Build.VERSION.SDK_INT < 23
                        || checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                o.put("micGranted", micPerm);
                boolean camPerm = Build.VERSION.SDK_INT < 23
                        || checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
                o.put("camGranted", camPerm);
                o.put("floatRunning", FloatingTranslateService.isRunning);
                o.put("audioCache", getAudioCacheSizeText());
                o.put("device", Build.MANUFACTURER + " " + Build.MODEL);
                o.put("sdk", Build.VERSION.SDK_INT);
                return o.toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        @JavascriptInterface
        public void pingTtsAudioAsync(final int reqId) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    long t0 = System.currentTimeMillis();
                    try {
                        String urlStr = "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=yue&q="
                                + URLEncoder.encode("你好", "UTF-8");
                        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
                        conn.setRequestMethod("GET");
                        conn.setConnectTimeout(7000);
                        conn.setReadTimeout(7000);
                        conn.setRequestProperty("User-Agent", "Mozilla/5.0");
                        int code = conn.getResponseCode();
                        int bytes = 0;
                        if (code == 200) {
                            InputStream is = conn.getInputStream();
                            byte[] buf = new byte[4096];
                            int n;
                            while ((n = is.read(buf)) > 0) bytes += n;
                            is.close();
                        }
                        long ms = System.currentTimeMillis() - t0;
                        if (code == 200 && bytes > 512) {
                            evalJs("window.onTtsPingResult && window.onTtsPingResult(" + reqId + ",true," + ms + "," + bytes + ",'');");
                        } else {
                            evalJs("window.onTtsPingResult && window.onTtsPingResult(" + reqId + ",false," + ms + "," + bytes + ",'HTTP " + code + "');");
                        }
                    } catch (Exception e) {
                        long ms = System.currentTimeMillis() - t0;
                        evalJs("window.onTtsPingResult && window.onTtsPingResult(" + reqId + ",false," + ms + ",0,'" + jsEscape(e.getMessage()) + "');");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public String getAudioCacheSizeText() {
            long bytes = 0;
            try {
                File dir = new File(getCacheDir(), "tts_cache");
                if (dir.exists() && dir.isDirectory()) {
                    File[] files = dir.listFiles();
                    if (files != null) {
                        for (File f : files) bytes += f.length();
                    }
                }
            } catch (Exception ignored) {}
            if (bytes < 1024) return bytes + " B";
            if (bytes < 1024 * 1024) return String.format(Locale.US, "%.1f KB", bytes / 1024.0);
            return String.format(Locale.US, "%.2f MB", bytes / (1024.0 * 1024.0));
        }

        @JavascriptInterface
        public void clearAudioCache() {
            int deleted = 0;
            try {
                File dir = new File(getCacheDir(), "tts_cache");
                if (dir.exists() && dir.isDirectory()) {
                    File[] files = dir.listFiles();
                    if (files != null) {
                        for (File f : files) {
                            if (f.delete()) deleted++;
                        }
                    }
                }
            } catch (Exception ignored) {}
            final int cnt = deleted;
            evalJs("refreshCacheSize && refreshCacheSize();toast && toast('已清理 " + cnt + " 条粤语朗读缓存');");
        }

        @JavascriptInterface
        public void pinDesktopWidget(final String which) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        android.appwidget.AppWidgetManager awm = android.appwidget.AppWidgetManager.getInstance(MainActivity.this);
                        java.lang.reflect.Method isSup = android.appwidget.AppWidgetManager.class.getMethod("isRequestPinAppWidgetSupported");
                        if (Boolean.TRUE.equals(isSup.invoke(awm))) {
                            Class<?> cls = "phrase".equals(which)
                                    ? DailyPhraseWidgetProvider.class
                                    : TranslateBarWidgetProvider.class;
                            android.content.ComponentName provider = new android.content.ComponentName(MainActivity.this, cls);
                            java.lang.reflect.Method reqPin = android.appwidget.AppWidgetManager.class.getMethod(
                                    "requestPinAppWidget",
                                    android.content.ComponentName.class,
                                    Bundle.class,
                                    android.app.PendingIntent.class
                            );
                            Boolean ok = (Boolean) reqPin.invoke(awm, provider, null, null);
                            if (Boolean.TRUE.equals(ok)) {
                                evalJs("toast && toast('已发起添加到桌面，请在系统弹窗确认');");
                                return;
                            }
                        }
                    } catch (Exception ignored) {}
                    evalJs("toast && toast('请长按手机桌面空白处 → 添加小组件 → 找到「白话翻译」');");
                }
            });
        }

        @JavascriptInterface
        public void hapticTick(final int level) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (webView != null) {
                            int code = (level >= 1)
                                    ? android.view.HapticFeedbackConstants.LONG_PRESS
                                    : android.view.HapticFeedbackConstants.CLOCK_TICK;
                            webView.performHapticFeedback(code,
                                    android.view.HapticFeedbackConstants.FLAG_IGNORE_GLOBAL_SETTING);
                        }
                    } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface
        public void saveImageToGallery(final String dataUrl) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (dataUrl == null || dataUrl.isEmpty()) throw new Exception("空图片");
                        int comma = dataUrl.indexOf(',');
                        String b64 = comma >= 0 ? dataUrl.substring(comma + 1) : dataUrl;
                        byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Images.Media.DISPLAY_NAME, "白话译图_" + System.currentTimeMillis() + ".jpg");
                        cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                        Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                        if (uri == null) throw new Exception("创建相册记录失败");
                        java.io.OutputStream os = getContentResolver().openOutputStream(uri);
                        if (os == null) throw new Exception("无法写入相册");
                        os.write(bytes);
                        os.flush();
                        os.close();
                        evalJs("toast && toast('已保存覆盖译图到手机相册');");
                    } catch (Exception e) {
                        evalJs("toast && toast('保存失败：" + jsEscape(e.getMessage()) + "');");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void pickPhotoFromCamera() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                        requestPermissions(new String[]{ Manifest.permission.CAMERA }, REQ_CAMERA_PERM);
                    } else {
                        launchCameraInternal();
                    }
                }
            });
        }

        @JavascriptInterface
        public void pickPhotoFromAlbum() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                        intent.setType("image/*");
                        startActivityForResult(Intent.createChooser(intent, "选择图片"), REQ_GALLERY_PICK);
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "无法打开相册", Toast.LENGTH_SHORT).show();
                    }
                }
            });
        }

        @JavascriptInterface
        public boolean hasOverlayPermission() {
            return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(MainActivity.this);
        }

        @JavascriptInterface
        public boolean isFloatingRunning() {
            return FloatingTranslateService.isRunning;
        }

        @JavascriptInterface
        public void toggleFloatingWindow(final boolean enable) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (!enable) {
                        stopService(new Intent(MainActivity.this, FloatingTranslateService.class));
                        evalJs("window.onFloatingStateChanged && window.onFloatingStateChanged(false);");
                        return;
                    }
                    if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(MainActivity.this)) {
                        Toast.makeText(MainActivity.this, "请授予「白话翻译」悬浮窗权限", Toast.LENGTH_LONG).show();
                        try {
                            Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                                    Uri.parse("package:" + getPackageName()));
                            startActivityForResult(i, REQ_OVERLAY_PERM);
                        } catch (Exception e) {
                            Toast.makeText(MainActivity.this, "请在系统设置中手动开启悬浮窗权限", Toast.LENGTH_LONG).show();
                        }
                        return;
                    }
                    startService(new Intent(MainActivity.this, FloatingTranslateService.class));
                    evalJs("window.onFloatingStateChanged && window.onFloatingStateChanged(true);");
                }
            });
        }

        @JavascriptInterface
        public void copyText(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("cantonese", text));
                }
            });
        }

        @JavascriptInterface
        public String readClipboard() {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null && cm.hasPrimaryClip() && cm.getPrimaryClip() != null && cm.getPrimaryClip().getItemCount() > 0) {
                CharSequence cs = cm.getPrimaryClip().getItemAt(0).coerceToText(MainActivity.this);
                return cs != null ? cs.toString() : "";
            }
            return "";
        }

        @JavascriptInterface
        public void startVoiceRecognition(final String langTag) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    pendingVoiceLang = (langTag == null || langTag.isEmpty()) ? "zh-CN" : langTag;
                    voiceRetriedFallbackLang = false;
                    if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                        requestPermissions(new String[]{ Manifest.permission.RECORD_AUDIO }, REQ_AUDIO_PERM);
                    } else {
                        startVoiceInternal(pendingVoiceLang);
                    }
                }
            });
        }

        @JavascriptInterface
        public void stopVoiceRecognition() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() { stopVoiceInternal(); }
            });
        }

        @JavascriptInterface
        public void ocrImageAsync(final int reqId, final String dataUrl, final String lang) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    try {
                        String ocrKey = getSharedPreferences("cantonese_helper", MODE_PRIVATE)
                                .getString("yue_ocr_key", "");
                        if (ocrKey == null || ocrKey.trim().isEmpty()) ocrKey = "helloworld";

                        String postBody = "apikey=" + URLEncoder.encode(ocrKey.trim(), "UTF-8")
                                + "&language=" + URLEncoder.encode((lang == null || lang.isEmpty()) ? "chs" : lang, "UTF-8")
                                + "&isOverlayRequired=true"
                                + "&OCREngine=1"
                                + "&scale=true"
                                + "&base64Image=" + URLEncoder.encode(dataUrl, "UTF-8");

                        HttpURLConnection conn = (HttpURLConnection) new URL("https://api.ocr.space/parse/image").openConnection();
                        conn.setRequestMethod("POST");
                        conn.setDoOutput(true);
                        conn.setConnectTimeout(10000);
                        conn.setReadTimeout(25000);
                        conn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
                        conn.setRequestProperty("User-Agent", "CantoneseHelper/5.1");
                        byte[] bodyBytes = postBody.getBytes(StandardCharsets.UTF_8);
                        conn.getOutputStream().write(bodyBytes);
                        conn.getOutputStream().flush();

                        if (conn.getResponseCode() != 200) throw new Exception("OCR HTTP " + conn.getResponseCode());
                        String respText = readStreamToString(conn.getInputStream());
                        JSONObject root = new JSONObject(respText);
                        if (root.optBoolean("IsErroredOnProcessing", false)) {
                            JSONArray errs = root.optJSONArray("ErrorMessage");
                            String em = (errs != null && errs.length() > 0) ? errs.optString(0, "OCR 错误") : "OCR 处理失败";
                            throw new Exception(em);
                        }

                        JSONArray results = root.optJSONArray("ParsedResults");
                        JSONArray outBlocks = new JSONArray();
                        if (results != null && results.length() > 0) {
                            JSONObject pr = results.getJSONObject(0);
                            JSONObject overlay = pr.optJSONObject("TextOverlay");
                            JSONArray lines = overlay != null ? overlay.optJSONArray("Lines") : null;
                            if (lines != null) {
                                for (int i = 0; i < lines.length(); i++) {
                                    JSONObject ln = lines.getJSONObject(i);
                                    String txt = ln.optString("LineText", "").trim();
                                    if (txt.isEmpty()) continue;
                                    JSONArray words = ln.optJSONArray("Words");
                                    double minX = 1e9, maxX = 0, minY = 1e9, maxY = 0;
                                    List<Double> wordHs = new ArrayList<Double>();
                                    if (words != null && words.length() > 0) {
                                        for (int j = 0; j < words.length(); j++) {
                                            JSONObject w = words.getJSONObject(j);
                                            double l = w.optDouble("Left", 0);
                                            double t = w.optDouble("Top", 0);
                                            double wd = w.optDouble("Width", 0);
                                            double ht = w.optDouble("Height", 0);
                                            if (wd <= 0 || ht <= 0) continue;
                                            if (l < minX) minX = l;
                                            if (l + wd > maxX) maxX = l + wd;
                                            if (t < minY) minY = t;
                                            if (t + ht > maxY) maxY = t + ht;
                                            wordHs.add(ht);
                                        }
                                    }
                                    if (minX >= 1e8) {
                                        minX = 0; maxX = 200;
                                        minY = ln.optDouble("MinTop", 0);
                                        maxY = minY + ln.optDouble("MaxHeight", 24);
                                    }
                                    double boxW = Math.max(20, maxX - minX);
                                    double boxH = Math.max(16, maxY - minY);
                                    // Prevent a single outlier tall word from bloating the entire line box
                                    if (!wordHs.isEmpty()) {
                                        java.util.Collections.sort(wordHs);
                                        double medH = wordHs.get(wordHs.size() / 2);
                                        if (boxH > medH * 1.65 && medH >= 12) {
                                            double cy = (minY + maxY) / 2.0;
                                            boxH = medH * 1.25;
                                            minY = Math.max(0, cy - boxH / 2.0);
                                        }
                                    }
                                    JSONObject blk = new JSONObject();
                                    blk.put("x", minX);
                                    blk.put("y", minY);
                                    blk.put("w", boxW);
                                    blk.put("h", boxH);
                                    blk.put("text", txt);
                                    outBlocks.put(blk);
                                }
                            }
                        }
                        String safeJson = jsEscape(outBlocks.toString());
                        evalJs("window.onOcrBoxesResult && window.onOcrBoxesResult(" + reqId + ",'" + safeJson + "','');");
                    } catch (Exception e) {
                        AppLogger.log("ERROR", "LocalOCR", e.getMessage());
                        evalJs("window.onOcrBoxesResult && window.onOcrBoxesResult(" + reqId + ",'[]','" + jsEscape(e.getMessage()) + "');");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void translateOnlineAsync(final int reqId, final String sl, final String tl, final String text) {
            new Thread(new Runnable() {
                @Override
                public void run() {
                    try {
                        String u = "https://translate.googleapis.com/translate_a/single?client=gtx&sl="
                                + URLEncoder.encode(sl, "UTF-8")
                                + "&tl=" + URLEncoder.encode(tl, "UTF-8")
                                + "&dt=t&q=" + URLEncoder.encode(text, "UTF-8");
                        HttpURLConnection conn = (HttpURLConnection) new URL(u).openConnection();
                        conn.setConnectTimeout(5000);
                        conn.setReadTimeout(7000);
                        conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14)");
                        if (conn.getResponseCode() != 200) throw new Exception("HTTP " + conn.getResponseCode());
                        String raw = readStreamToString(conn.getInputStream());
                        JSONArray root = new JSONArray(raw);
                        JSONArray segs = root.getJSONArray(0);
                        StringBuilder sb = new StringBuilder();
                        for (int i = 0; i < segs.length(); i++) {
                            JSONArray seg = segs.optJSONArray(i);
                            if (seg != null && !seg.isNull(0)) sb.append(seg.optString(0, ""));
                        }
                        String safe = sb.toString()
                                .replace("\\", "\\\\")
                                .replace("'", "\\'")
                                .replace("\r", "")
                                .replace("\n", "\\n");
                        evalJs("window.onHybridTranslateResult && window.onHybridTranslateResult(" + reqId + ",'" + safe + "');");
                    } catch (Exception e) {
                        evalJs("window.onHybridTranslateResult && window.onHybridTranslateResult(" + reqId + ",null);");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public String speak(final String text) {
            return speakWithRate(text, 0.92f);
        }

        @JavascriptInterface
        public String speakWithRate(final String text, final float rate) {
            if (audioPlayer == null) return "ERR_NOT_READY";
            return audioPlayer.speakLang(text, rate, "yue");
        }

        @JavascriptInterface
        public String speakWithLang(final String text, final float rate, final String langCode) {
            if (audioPlayer == null) return "ERR_NOT_READY";
            return audioPlayer.speakLang(text, rate, langCode);
        }

        @JavascriptInterface
        public void stopSpeak() {
            if (audioPlayer != null) audioPlayer.stop();
        }

        @JavascriptInterface
        public void setThemeMode(final String mode) {
            SharedPreferences sp = getSharedPreferences("cantonese_helper", MODE_PRIVATE);
            sp.edit().putString("yue_theme", mode).apply();
            final String nav = sp.getString("yue_nav_style", "floating");
            runOnUiThread(new Runnable() {
                @Override
                public void run() { applySystemBars(mode, nav); }
            });
        }

        @JavascriptInterface
        public void setNavStyle(final String navStyle) {
            SharedPreferences sp = getSharedPreferences("cantonese_helper", MODE_PRIVATE);
            sp.edit().putString("yue_nav_style", navStyle).apply();
            final String mode = sp.getString("yue_theme", "auto");
            runOnUiThread(new Runnable() {
                @Override
                public void run() { applySystemBars(mode, navStyle); }
            });
        }

        @JavascriptInterface
        public void savePref(String key, String value) {
            getSharedPreferences("cantonese_helper", MODE_PRIVATE).edit().putString(key, value).apply();
        }

        @JavascriptInterface
        public String loadPref(String key) {
            return getSharedPreferences("cantonese_helper", MODE_PRIVATE).getString(key, "");
        }
    }
}

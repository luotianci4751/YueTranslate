package top.cantonese.helper;

import android.app.Service;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.IBinder;
import android.speech.tts.TextToSpeech;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Locale;

public class FloatingTranslateService extends Service {

    public static volatile boolean isRunning = false;

    private WindowManager wm;
    private View bubbleView;
    private View panelView;
    private WindowManager.LayoutParams bubbleParams;
    private WindowManager.LayoutParams panelParams;
    private boolean expanded = false;

    private final OfflineCantoneseEngine engine = new OfflineCantoneseEngine();
    private CantoneseAudioPlayer audioPlayer;
    private boolean zhToYue = true;

    private EditText inputEdit;
    private TextView outputText;
    private Button dirBtn;

    private int dp(int v) {
        return Math.round(TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()));
    }

    private int overlayType() {
        return Build.VERSION.SDK_INT >= 26 ? 2038 : WindowManager.LayoutParams.TYPE_PHONE;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        isRunning = true;
        wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        new Thread(new Runnable() {
            @Override
            public void run() {
                engine.load(FloatingTranslateService.this);
            }
        }).start();

        audioPlayer = new CantoneseAudioPlayer(this);

        buildBubble();
        buildPanel();
        showBubble();
    }

    private void buildBubble() {
        TextView tv = new TextView(this);
        tv.setText("粵");
        tv.setTextColor(Color.WHITE);
        tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18);
        tv.setTypeface(Typeface.DEFAULT_BOLD);
        tv.setGravity(Gravity.CENTER);

        GradientDrawable bg = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[]{ Color.parseColor("#007AFF"), Color.parseColor("#0EA5E9") }
        );
        bg.setShape(GradientDrawable.OVAL);
        bg.setStroke(dp(2), Color.argb(190, 255, 255, 255));
        tv.setBackground(bg);
        if (Build.VERSION.SDK_INT >= 21) tv.setElevation(dp(8));

        bubbleParams = new WindowManager.LayoutParams(
                dp(50), dp(50),
                overlayType(),
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.TRANSLUCENT
        );
        bubbleParams.gravity = Gravity.TOP | Gravity.START;
        bubbleParams.x = dp(16);
        bubbleParams.y = dp(240);

        tv.setOnTouchListener(new View.OnTouchListener() {
            int initX, initY;
            float touchX, touchY;
            boolean moved;

            @Override
            public boolean onTouch(View v, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        initX = bubbleParams.x;
                        initY = bubbleParams.y;
                        touchX = event.getRawX();
                        touchY = event.getRawY();
                        moved = false;
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        int dx = (int) (event.getRawX() - touchX);
                        int dy = (int) (event.getRawY() - touchY);
                        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
                        bubbleParams.x = initX + dx;
                        bubbleParams.y = initY + dy;
                        try { wm.updateViewLayout(bubbleView, bubbleParams); } catch (Exception ignored) {}
                        return true;
                    case MotionEvent.ACTION_UP:
                        if (!moved) {
                            showPanel();
                        }
                        return true;
                }
                return false;
            }
        });

        bubbleView = tv;
    }

    private Button makePillBtn(String text, int bgColor, int fgColor) {
        Button b = new Button(this);
        b.setText(text);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        b.setTextColor(fgColor);
        b.setAllCaps(false);
        b.setPadding(dp(12), dp(4), dp(12), dp(4));
        b.setMinHeight(0);
        b.setMinimumHeight(dp(32));
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(bgColor);
        gd.setCornerRadius(dp(999));
        b.setBackground(gd);
        return b;
    }

    private void buildPanel() {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(16), dp(14), dp(16), dp(14));

        GradientDrawable cardBg = new GradientDrawable();
        cardBg.setColor(Color.argb(245, 252, 253, 255));
        cardBg.setCornerRadius(dp(24));
        cardBg.setStroke(dp(1), Color.argb(30, 0, 0, 0));
        card.setBackground(cardBg);
        if (Build.VERSION.SDK_INT >= 21) card.setElevation(dp(14));

        // Top Bar
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);

        TextView title = new TextView(this);
        title.setText("白话悬浮翻译");
        title.setTextColor(Color.parseColor("#111827"));
        title.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        header.addView(title, titleLp);

        dirBtn = makePillBtn("普 ⇄ 粤", Color.parseColor("#E6F0FF"), Color.parseColor("#007AFF"));
        dirBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                zhToYue = !zhToYue;
                dirBtn.setText(zhToYue ? "普 ⇄ 粤" : "粤 ⇄ 普");
                inputEdit.setHint(zhToYue ? "输入普通话…" : "输入或粘贴粤语…");
                updateTranslation();
            }
        });
        header.addView(dirBtn);

        Button minBtn = makePillBtn("收起", Color.parseColor("#EFF1F5"), Color.parseColor("#374151"));
        LinearLayout.LayoutParams gapLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        gapLp.leftMargin = dp(6);
        minBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { showBubble(); }
        });
        header.addView(minBtn, gapLp);

        Button closeBtn = makePillBtn("关闭", Color.parseColor("#FEE2E2"), Color.parseColor("#DC2626"));
        closeBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) { stopSelf(); }
        });
        header.addView(closeBtn, gapLp);

        card.addView(header);

        // Input Box
        inputEdit = new EditText(this);
        inputEdit.setHint("输入普通话或点下方粘贴…");
        inputEdit.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        inputEdit.setTextColor(Color.parseColor("#111827"));
        inputEdit.setHintTextColor(Color.parseColor("#9CA3AF"));
        inputEdit.setMaxLines(3);
        inputEdit.setPadding(dp(12), dp(10), dp(12), dp(10));
        GradientDrawable inBg = new GradientDrawable();
        inBg.setColor(Color.parseColor("#F3F4F6"));
        inBg.setCornerRadius(dp(14));
        inputEdit.setBackground(inBg);
        LinearLayout.LayoutParams inLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        inLp.topMargin = dp(10);
        inputEdit.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) { updateTranslation(); }
            @Override public void afterTextChanged(Editable s) {}
        });
        card.addView(inputEdit, inLp);

        // Output Box
        outputText = new TextView(this);
        outputText.setText("译文会实时显示在这里");
        outputText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 17);
        outputText.setTypeface(Typeface.DEFAULT_BOLD);
        outputText.setTextColor(Color.parseColor("#007AFF"));
        outputText.setPadding(dp(12), dp(10), dp(12), dp(10));
        GradientDrawable outBg = new GradientDrawable();
        outBg.setColor(Color.parseColor("#EEF4FF"));
        outBg.setCornerRadius(dp(14));
        outputText.setBackground(outBg);
        LinearLayout.LayoutParams outLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        outLp.topMargin = dp(8);
        card.addView(outputText, outLp);

        // Bottom Action Row
        LinearLayout actions = new LinearLayout(this);
        actions.setOrientation(LinearLayout.HORIZONTAL);
        actions.setGravity(Gravity.END);
        LinearLayout.LayoutParams actLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        actLp.topMargin = dp(10);

        Button pasteBtn = makePillBtn("粘贴", Color.parseColor("#EFF1F5"), Color.parseColor("#111827"));
        pasteBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm != null && cm.hasPrimaryClip() && cm.getPrimaryClip() != null && cm.getPrimaryClip().getItemCount() > 0) {
                    CharSequence cs = cm.getPrimaryClip().getItemAt(0).coerceToText(FloatingTranslateService.this);
                    if (cs != null) {
                        inputEdit.setText(cs.toString());
                        inputEdit.setSelection(inputEdit.getText().length());
                    }
                } else {
                    Toast.makeText(FloatingTranslateService.this, "剪贴板为空", Toast.LENGTH_SHORT).show();
                }
            }
        });
        actions.addView(pasteBtn);

        Button clearBtn = makePillBtn("清空", Color.parseColor("#EFF1F5"), Color.parseColor("#111827"));
        clearBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                inputEdit.setText("");
                outputText.setText("译文会实时显示在这里");
            }
        });
        actions.addView(clearBtn, gapLp);

        Button speakBtn = makePillBtn("朗读", Color.parseColor("#E6F0FF"), Color.parseColor("#007AFF"));
        speakBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                String txt = zhToYue ? outputText.getText().toString() : inputEdit.getText().toString();
                if (audioPlayer != null && !txt.trim().isEmpty() && !"译文会实时显示在这里".equals(txt)) {
                    SharedPreferences sp = getSharedPreferences("cantonese_helper", MODE_PRIVATE);
                    float rate = 0.92f;
                    try { rate = Float.parseFloat(sp.getString("yue_tts_rate", "0.92")); } catch (Exception ignored) {}
                    audioPlayer.speak(txt, rate, true);
                }
            }
        });
        actions.addView(speakBtn, gapLp);

        Button copyBtn = makePillBtn("复制译文", Color.parseColor("#007AFF"), Color.WHITE);
        copyBtn.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                String res = outputText.getText().toString();
                if (!res.isEmpty() && !"译文会实时显示在这里".equals(res)) {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) {
                        cm.setPrimaryClip(ClipData.newPlainText("cantonese", res));
                        Toast.makeText(FloatingTranslateService.this, "已复制译文", Toast.LENGTH_SHORT).show();
                    }
                }
            }
        });
        actions.addView(copyBtn, gapLp);

        card.addView(actions, actLp);

        int width = Math.min(getResources().getDisplayMetrics().widthPixels - dp(32), dp(360));
        panelParams = new WindowManager.LayoutParams(
                width,
                WindowManager.LayoutParams.WRAP_CONTENT,
                overlayType(),
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
                PixelFormat.TRANSLUCENT
        );
        panelParams.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        panelParams.y = dp(76);
        panelView = card;
    }

    private void updateTranslation() {
        String src = inputEdit.getText().toString().trim();
        if (src.isEmpty()) {
            outputText.setText("译文会实时显示在这里");
            return;
        }
        SharedPreferences sp = getSharedPreferences("cantonese_helper", MODE_PRIVATE);
        boolean isTrad = !"simp".equals(sp.getString("yue_script", "trad"));
        String out = engine.translate(src, zhToYue, isTrad);
        outputText.setText(out);
    }

    private void showBubble() {
        if (expanded && panelView != null) {
            try { wm.removeView(panelView); } catch (Exception ignored) {}
            expanded = false;
        }
        try {
            if (bubbleView.getParent() == null) wm.addView(bubbleView, bubbleParams);
        } catch (Exception ignored) {}
    }

    private void showPanel() {
        if (!expanded && bubbleView != null) {
            try { wm.removeView(bubbleView); } catch (Exception ignored) {}
        }
        try {
            if (panelView.getParent() == null) wm.addView(panelView, panelParams);
            expanded = true;
        } catch (Exception ignored) {}
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        isRunning = false;
        try { if (bubbleView != null && bubbleView.getParent() != null) wm.removeView(bubbleView); } catch (Exception ignored) {}
        try { if (panelView != null && panelView.getParent() != null) wm.removeView(panelView); } catch (Exception ignored) {}
        if (audioPlayer != null) audioPlayer.shutdown();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}

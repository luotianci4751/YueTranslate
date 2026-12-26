package top.cantonese.helper;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class DailyPhraseWidgetProvider extends AppWidgetProvider {
    public static final String ACTION_NEXT_PHRASE = "top.cantonese.helper.ACTION_NEXT_PHRASE";
    private static final int PI_FLAGS = PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000; // FLAG_IMMUTABLE

    // Curated Baihua phrases across HK, Guangzhou, Guangxi, Macau, Taishan/Siyi & Western Guangdong
    private static final String[][] PHRASES = new String[][] {
        {"香港白话", "得閒飲茶，唔使咁客氣！", "dak1 haan4 jam2 caa4, m4 sai2 gam3 haak3 hei3!", "有空喝茶，不用这么客气！"},
        {"香港白话", "今日放工好攰，想早啲返屋企休息。", "gam1 jat6 fong3 gung1 hou2 gui6, soeng2 zou2 di1 faan1 uk1 kei2 jau1 sik1.", "今天下班好累，想早点回家休息。"},
        {"香港白话", "呢間茶餐廳啲奶茶真係好正！", "ne1 gaan1 caa4 caan1 teng1 di1 naai5 caa4 zan1 hai6 hou2 zeng3!", "这家茶餐厅的奶茶真是太棒了！"},
        {"广州白话", "老友，落班去邊度飲早茶食一盅兩件呀？", "lou5 jau5, lok6 baan1 heoi3 bin1 dou6 jam2 zou2 caa4 sik6 jat1 zung1 loeng5 gin6 aa3?", "老朋友，下班去哪儿喝茶吃点心呀？"},
        {"广州白话", "呢啲小事濕濕碎啦，冇問題！", "ne1 di1 siu2 si6 sap1 sap1 seoi3 laa1, mou5 man6 tai4!", "这点小事小意思啦，没问题！"},
        {"广州白话", "出嚟搵食艱難，大家互相幫襯下啦。", "ceot1 lai4 wan2 sik6 gaan1 naan4, daai6 gaa1 wu6 soeng1 bong1 can3 haa5 laa1.", "出来谋生不容易，大家互相照应一下吧。"},
        {"广西白话", "友仔，今晚落班去邊度嗦粉吹水呀？", "jau5 zai2, gam1 maan5 lok6 baan1 heoi3 bin1 dou6 sok3 fan2 ceoi1 seoi2 aa3?", "哥们，今晚下班去哪儿吃粉聊天呀？"},
        {"广西白话", "你真係醒水，呢件事搞得冇得頂！", "nei5 zan1 hai6 sing2 seoi2, ne1 gin6 si6 gaau2 dak1 mou5 dak1 ding2!", "你真是机灵，这件事办得太棒了！"},
        {"广西白话", "我都唔知得邊度好味，等我睇下先。", "ngo5 dou1 m4 zi1 dak1 bin1 dou6 hou2 mei6, dang2 ngo5 tai2 haa5 sin1.", "我也不知道哪里好吃，等我先看看。"},
        {"澳门白话", "唔該晒，請問去大三巴搭邊架巴士呀？", "m4 goi1 saai3, cing2 man6 heoi3 daai6 saam1 baa1 daap3 bin1 gaa3 baa1 si2 aa3?", "谢谢，请问去大三巴坐哪路公交车呀？"},
        {"澳门白话", "放工順手買兩個葡撻同豬扒包返屋企食！", "fong3 gung1 seon6 sau2 maai5 loeng5 go3 pou4 taat1 tung4 zyu1 paa2 baau1 faan1 uk1 kei2 sik6!", "下班顺手买两个葡挞和猪排包回家吃！"},
        {"台山·四邑", "老友，今朝好似要落水，幾時返歸呀？", "lou5 jau5, gam1 ziu1 hou2 ci5 jiu3 lok6 seoi2, gei2 si4 faan1 gwai1 aa3?", "朋友，今天好像要下雨，什么时候回家呀？"},
        {"台山·四邑", "唔使客氣，大家都係自己人，冇相干！", "m4 sai2 haak3 hei3, daai6 gaa1 dou1 hai6 zi6 gei2 jan4, mou5 soeng1 gon1!", "不用客气，大家都是自己人，没关系！"},
        {"粤西·珠三角", "得閒過嚟飲茶講古吹水啦！", "dak1 haan4 gwo3 lai4 jam2 caa4 gong2 gu2 ceoi1 seoi2 laa1!", "有空过来喝茶聊天唠嗑吧！"},
        {"粤西·珠三角", "落水啦，快啲返歸食夜啦！", "lok6 seoi2 laa1, faai3 di1 faan1 gwai1 sik6 je6 laa1!", "下雨啦，快点回家吃晚饭吧！"},
        {"香港白话", "唔好意思，打擾晒！得閒再搵你傾偈。", "m4 hou2 ji3 si1, daa2 jiu2 saai3! dak1 haan4 zoi3 wan2 nei5 king1 gai2.", "不好意思，打扰了！有空再找你聊天。"}
    };

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent != null && ACTION_NEXT_PHRASE.equals(intent.getAction())) {
            SharedPreferences sp = context.getSharedPreferences("cantonese_widget", Context.MODE_PRIVATE);
            int idx = (sp.getInt("phrase_idx", 0) + 1) % PHRASES.length;
            sp.edit().putInt("phrase_idx", idx).apply();
            AppWidgetManager mgr = AppWidgetManager.getInstance(context);
            int[] ids = mgr.getAppWidgetIds(new ComponentName(context, DailyPhraseWidgetProvider.class));
            for (int id : ids) updateWidget(context, mgr, id, idx);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        SharedPreferences sp = context.getSharedPreferences("cantonese_widget", Context.MODE_PRIVATE);
        int idx = sp.getInt("phrase_idx", 0) % PHRASES.length;
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId, idx);
        }
    }

    static void updateWidget(Context context, AppWidgetManager mgr, int appWidgetId, int idx) {
        if (idx < 0 || idx >= PHRASES.length) idx = 0;
        String[] p = PHRASES[idx];
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_daily_phrase);
        views.setTextViewText(R.id.w_phrase_region, "每日白话 · " + p[0]);
        views.setTextViewText(R.id.w_phrase_yue, p[1]);
        views.setTextViewText(R.id.w_phrase_jp, p[2]);
        views.setTextViewText(R.id.w_phrase_zh, p[3]);

        // Next phrase broadcast right on desktop
        Intent nextIntent = new Intent(context, DailyPhraseWidgetProvider.class);
        nextIntent.setAction(ACTION_NEXT_PHRASE);
        PendingIntent nextPi = PendingIntent.getBroadcast(context, 201, nextIntent, PI_FLAGS);
        views.setOnClickPendingIntent(R.id.btn_w_next, nextPi);

        // Speak this phrase directly via MainActivity
        Intent speakIntent = new Intent(context, MainActivity.class);
        speakIntent.setAction("top.cantonese.helper.WIDGET_SPEAK_PHRASE");
        speakIntent.putExtra("widget_action", "speak_phrase");
        speakIntent.putExtra("widget_text", p[1]);
        speakIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        views.setOnClickPendingIntent(R.id.btn_w_speak, PendingIntent.getActivity(context, 202, speakIntent, PI_FLAGS));
        views.setOnClickPendingIntent(R.id.w_phrase_body, PendingIntent.getActivity(context, 203, speakIntent, PI_FLAGS));

        // Quick camera translate shortcut
        Intent camIntent = new Intent(context, MainActivity.class);
        camIntent.setAction("top.cantonese.helper.WIDGET_CAMERA_2");
        camIntent.putExtra("widget_action", "camera");
        camIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        views.setOnClickPendingIntent(R.id.btn_w_open_cam, PendingIntent.getActivity(context, 204, camIntent, PI_FLAGS));

        mgr.updateAppWidget(appWidgetId, views);
    }
}

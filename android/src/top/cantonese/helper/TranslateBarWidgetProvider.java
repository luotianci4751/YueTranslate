package top.cantonese.helper;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public class TranslateBarWidgetProvider extends AppWidgetProvider {
    private static final int PI_FLAGS = PendingIntent.FLAG_UPDATE_CURRENT | 0x04000000; // FLAG_IMMUTABLE

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    static void updateWidget(Context context, AppWidgetManager mgr, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_translate_bar);
        views.setOnClickPendingIntent(R.id.btn_w_input, makeActionIntent(context, 101, "input"));
        views.setOnClickPendingIntent(R.id.btn_w_voice, makeActionIntent(context, 102, "voice"));
        views.setOnClickPendingIntent(R.id.btn_w_camera, makeActionIntent(context, 103, "camera"));
        views.setOnClickPendingIntent(R.id.btn_w_float, makeActionIntent(context, 104, "float"));
        mgr.updateAppWidget(appWidgetId, views);
    }

    private static PendingIntent makeActionIntent(Context context, int reqCode, String action) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setAction("top.cantonese.helper.WIDGET_" + action.toUpperCase());
        intent.putExtra("widget_action", action);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(context, reqCode, intent, PI_FLAGS);
    }
}

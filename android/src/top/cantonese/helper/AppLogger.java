package top.cantonese.helper;

import android.content.Context;
import android.os.Build;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/**
 * Lightweight rolling file logger + uncaught crash recorder for diagnostic feedback.
 * Stored privately in filesDir/logs/app_runtime.log (capped at ~512 KB).
 */
public class AppLogger {
    private static final long MAX_BYTES = 512 * 1024;
    private static File logFile;
    private static boolean crashHookInstalled = false;

    public static synchronized void init(final Context ctx) {
        if (logFile == null) {
            File dir = new File(ctx.getFilesDir(), "logs");
            if (!dir.exists()) dir.mkdirs();
            logFile = new File(dir, "app_runtime.log");
        }
        if (!crashHookInstalled) {
            crashHookInstalled = true;
            final Thread.UncaughtExceptionHandler prev = Thread.getDefaultUncaughtExceptionHandler();
            Thread.setDefaultUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() {
                @Override
                public void uncaughtException(Thread t, Throwable e) {
                    try {
                        StringWriter sw = new StringWriter();
                        e.printStackTrace(new PrintWriter(sw));
                        log("FATAL", "Crash[" + t.getName() + "]", sw.toString());
                    } catch (Throwable ignored) {}
                    if (prev != null) prev.uncaughtException(t, e);
                }
            });
            log("INFO", "App", "Start on " + Build.MANUFACTURER + " " + Build.MODEL
                    + " | Android SDK " + Build.VERSION.SDK_INT + " | ABI " + (Build.SUPPORTED_ABIS.length > 0 ? Build.SUPPORTED_ABIS[0] : "unknown"));
        }
    }

    public static synchronized void log(String level, String tag, String msg) {
        if (logFile == null || msg == null) return;
        try {
            if (logFile.exists() && logFile.length() > MAX_BYTES) {
                File prev = new File(logFile.getParentFile(), "app_runtime.prev.log");
                if (prev.exists()) prev.delete();
                logFile.renameTo(prev);
            }
            String ts = new SimpleDateFormat("MM-dd HH:mm:ss.SSS", Locale.US).format(new Date());
            String clean = msg.replace('\r', ' ');
            String line = "[" + ts + "] [" + level + "] [" + tag + "] " + clean + "\n";
            FileOutputStream fos = new FileOutputStream(logFile, true);
            fos.write(line.getBytes(StandardCharsets.UTF_8));
            fos.close();
        } catch (Exception ignored) {}
    }

    public static synchronized String readRecent(int maxLines) {
        if (logFile == null || !logFile.exists()) return "暂无运行日志记录。";
        List<String> lines = new ArrayList<String>();
        try {
            BufferedReader br = new BufferedReader(new InputStreamReader(new FileInputStream(logFile), StandardCharsets.UTF_8));
            String ln;
            while ((ln = br.readLine()) != null) {
                lines.add(ln);
            }
            br.close();
        } catch (Exception e) {
            return "读取日志失败：" + e.getMessage();
        }
        int start = Math.max(0, lines.size() - maxLines);
        StringBuilder sb = new StringBuilder();
        for (int i = start; i < lines.size(); i++) {
            sb.append(lines.get(i)).append('\n');
        }
        return sb.length() == 0 ? "暂无运行日志记录。" : sb.toString();
    }

    public static synchronized String buildFullDiagnosticReport(Context ctx, String appVersion, int versionCode, String runtimeJson) {
        StringBuilder sb = new StringBuilder();
        String now = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(new Date());
        sb.append("========== 白话翻译 诊断与运行日志 ==========\n");
        sb.append("导出时间: ").append(now).append('\n');
        sb.append("应用版本: ").append(appVersion).append(" (versionCode=").append(versionCode).append(")\n");
        sb.append("设备型号: ").append(Build.MANUFACTURER).append(' ').append(Build.MODEL).append('\n');
        sb.append("系统版本: Android ").append(Build.VERSION.RELEASE).append(" (SDK ").append(Build.VERSION.SDK_INT).append(")\n");
        sb.append("CPU架构: ").append(Build.SUPPORTED_ABIS.length > 0 ? Build.SUPPORTED_ABIS[0] : "unknown").append('\n');
        sb.append("端侧引擎状态: ").append(runtimeJson != null ? runtimeJson : "{}").append('\n');
        sb.append("--------------------------------------------\n");
        sb.append(readRecent(500));
        sb.append("\n================ 日志结束 ================\n");
        return sb.toString();
    }

    public static synchronized void clear() {
        try {
            if (logFile != null && logFile.exists()) logFile.delete();
            if (logFile != null) {
                File prev = new File(logFile.getParentFile(), "app_runtime.prev.log");
                if (prev.exists()) prev.delete();
            }
            log("INFO", "App", "Logs cleared by user.");
        } catch (Exception ignored) {}
    }

    public static synchronized long getLogSizeBytes() {
        return (logFile != null && logFile.exists()) ? logFile.length() : 0;
    }
}

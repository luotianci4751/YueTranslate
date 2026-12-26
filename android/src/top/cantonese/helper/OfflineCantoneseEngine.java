package top.cantonese.helper;

import android.content.Context;
import android.content.SharedPreferences;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class OfflineCantoneseEngine {

    private final Map<Character, Character> s2t = new HashMap<Character, Character>();
    private final Map<Character, Character> t2s = new HashMap<Character, Character>();
    private final List<String[]> zh2yue = new ArrayList<String[]>();
    private final List<String[]> yue2zh = new ArrayList<String[]>();
    private volatile boolean ready = false;

    public synchronized void load(Context ctx) {
        if (ready) return;
        try {
            // Load OpenCC s2t (override first, fallback to assets)
            String s2tRaw = readText(ctx, "s2t.txt");
            for (int i = 0; i + 1 < s2tRaw.length(); i += 2) {
                char s = s2tRaw.charAt(i);
                char t = s2tRaw.charAt(i + 1);
                s2t.put(s, t);
                if (!t2s.containsKey(t)) t2s.put(t, s);
            }
            t2s.put('鍾', '钟');
            t2s.put('裏', '里');
            t2s.put('裡', '里');

            // Load rules.tsv: dir \t src \t dst
            String rulesRaw = readText(ctx, "rules.tsv");
            String[] lines = rulesRaw.split("\n");
            for (String line : lines) {
                String[] parts = line.split("\t");
                if (parts.length < 3) continue;
                if ("z".equals(parts[0])) {
                    zh2yue.add(new String[]{parts[1], parts[2]});
                } else if ("y".equals(parts[0])) {
                    yue2zh.add(new String[]{parts[1], parts[2]});
                }
            }

            // Load user custom rules from SharedPreferences (format: src=dst per line)
            SharedPreferences sp = ctx.getSharedPreferences("cantonese_helper", Context.MODE_PRIVATE);
            String custom = sp.getString("yue_custom_rules", "");
            if (custom != null && !custom.trim().isEmpty()) {
                for (String line : custom.split("\n")) {
                    int eq = line.indexOf('=');
                    if (eq > 0 && eq < line.length() - 1) {
                        String a = toSimp(line.substring(0, eq).trim());
                        String b = toSimp(line.substring(eq + 1).trim());
                        if (!a.isEmpty() && !b.isEmpty()) {
                            zh2yue.add(new String[]{a, b});
                            yue2zh.add(new String[]{b, a});
                        }
                    }
                }
            }

            Comparator<String[]> byLenDesc = new Comparator<String[]>() {
                @Override
                public int compare(String[] a, String[] b) {
                    return b[0].length() - a[0].length();
                }
            };
            Collections.sort(zh2yue, byLenDesc);
            Collections.sort(yue2zh, byLenDesc);
            ready = true;
        } catch (Exception ignored) {
        }
    }

    public synchronized void reload(Context ctx) {
        s2t.clear();
        t2s.clear();
        zh2yue.clear();
        yue2zh.clear();
        ready = false;
        load(ctx);
    }

    private String readText(Context ctx, String name) throws Exception {
        File override = new File(new File(ctx.getFilesDir(), "lexicon_override"), name);
        InputStream is = override.exists() ? new FileInputStream(override) : ctx.getAssets().open(name);
        BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8), 16384);
        StringBuilder sb = new StringBuilder();
        char[] buf = new char[8192];
        int n;
        while ((n = br.read(buf)) != -1) sb.append(buf, 0, n);
        br.close();
        return sb.toString();
    }

    public String toSimp(String str) {
        if (str == null) return "";
        StringBuilder sb = new StringBuilder(str.length());
        for (int i = 0; i < str.length(); i++) {
            char c = str.charAt(i);
            Character m = t2s.get(c);
            sb.append(m != null ? m.charValue() : c);
        }
        return sb.toString();
    }

    public String toTrad(String str) {
        if (str == null) return "";
        StringBuilder sb = new StringBuilder(str.length());
        for (int i = 0; i < str.length(); i++) {
            char c = str.charAt(i);
            Character m = s2t.get(c);
            sb.append(m != null ? m.charValue() : c);
        }
        return sb.toString().replace("鐘意", "鍾意");
    }

    private String applySyntax(String s) {
        String out = s;
        // Post-verbal 先
        out = out.replace("先走了", "走先啦").replace("先回去", "返去先").replace("先回家", "返屋企先")
                .replace("先睡了", "瞓先啦").replace("先吃饭", "食饭先").replace("先吃", "食先")
                .replace("先看看", "睇下先").replace("先看一下", "睇下先").replace("先试试", "试下先")
                .replace("先试一下", "试下先").replace("先问一下", "问下先").replace("先等一下", "等阵先")
                .replace("先忙", "忙先").replace("先休息", "休息下先");
        // Progressive 正在
        out = out.replace("正在吃饭", "喺度食紧饭").replace("正在看", "喺度睇紧").replace("正在写", "喺度写紧")
                .replace("正在等", "喺度等紧").replace("正在玩", "喺度玩紧").replace("正在做", "喺度做紧")
                .replace("正在上班", "返紧工").replace("正在睡觉", "瞓紧觉").replace("正在聊天", "喺度倾紧偈")
                .replace("正在忙", "忙紧");
        // Disposal 把 / 给
        out = out.replace("把门关上", "闩埋道门").replace("把灯关了", "熄咗盏灯").replace("把灯打开", "开返盏灯")
                .replace("把数据清了", "清咗啲资料").replace("给我看看", "畀我睇下").replace("给我看一下", "畀我睇下")
                .replace("发给我", "发畀我").replace("发给你", "发畀你");
        return out;
    }

    public String translate(String input, boolean zhToYue, boolean traditional) {
        if (input == null || input.trim().isEmpty()) return "";
        String norm = toSimp(input.trim());
        if (zhToYue) norm = applySyntax(norm);
        List<String[]> table = zhToYue ? zh2yue : yue2zh;
        StringBuilder out = new StringBuilder();
        int i = 0;
        while (i < norm.length()) {
            boolean matched = false;
            for (int k = 0; k < table.size(); k++) {
                String[] pair = table.get(k);
                if (norm.startsWith(pair[0], i)) {
                    out.append(pair[1]);
                    i += pair[0].length();
                    matched = true;
                    break;
                }
            }
            if (!matched) {
                out.append(norm.charAt(i));
                i++;
            }
        }
        String res = out.toString();
        if (zhToYue && traditional) return toTrad(res);
        return res;
    }
}

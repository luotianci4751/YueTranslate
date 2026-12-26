package top.cantonese.helper;

import android.content.Context;
import android.graphics.Bitmap;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.nio.FloatBuffer;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtSession;

/**
 * Pure on-device offline Chinese OCR engine using ONNX Runtime + PP-OCRv4 (Det + Rec).
 * Runs 100% locally on ARM64 without network or OpenCV dependencies.
 */
public class LocalOnnxOcrEngine {
    private static final float[] DET_MEAN = {0.485f, 0.456f, 0.406f};
    private static final float[] DET_STD = {0.229f, 0.224f, 0.225f};

    private final Context ctx;
    private OrtEnvironment env;
    private OrtSession detSession;
    private OrtSession recSession;
    private List<String> dictChars;

    public LocalOnnxOcrEngine(Context context) {
        this.ctx = context.getApplicationContext();
    }

    public File getModelDir() {
        return new File(new File(ctx.getFilesDir(), "offline_models"), "ocr_ppv4");
    }

    public boolean isReady() {
        File dir = getModelDir();
        File det = new File(dir, "ch_PP-OCRv4_det_infer.onnx");
        File rec = new File(dir, "ch_PP-OCRv4_rec_infer.onnx");
        return det.isFile() && det.length() > 100000 && rec.isFile() && rec.length() > 100000;
    }

    private synchronized void ensureLoaded() throws Exception {
        if (detSession != null && recSession != null && dictChars != null) return;
        if (!isReady()) throw new Exception("尚未下载 PP-OCRv4 离线模型包");

        if (env == null) env = OrtEnvironment.getEnvironment();
        OrtSession.SessionOptions opts = new OrtSession.SessionOptions();
        opts.setIntraOpNumThreads(4);
        opts.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.ALL_OPT);

        File dir = getModelDir();
        if (detSession == null) {
            detSession = env.createSession(new File(dir, "ch_PP-OCRv4_det_infer.onnx").getAbsolutePath(), opts);
        }
        if (recSession == null) {
            recSession = env.createSession(new File(dir, "ch_PP-OCRv4_rec_infer.onnx").getAbsolutePath(), opts);
        }
        if (dictChars == null) {
            dictChars = new ArrayList<String>(7000);
            dictChars.add(""); // CTC blank at index 0
            BufferedReader br = new BufferedReader(
                    new InputStreamReader(ctx.getAssets().open("ppocr_keys_v1.txt"), StandardCharsets.UTF_8));
            String line;
            while ((line = br.readLine()) != null) {
                dictChars.add(line);
            }
            br.close();
            dictChars.add(" "); // trailing space token used by PP-OCRv4
        }
    }

    public synchronized void release() {
        try { if (detSession != null) detSession.close(); } catch (Exception ignored) {}
        try { if (recSession != null) recSession.close(); } catch (Exception ignored) {}
        detSession = null;
        recSession = null;
    }

    private static class Box {
        int x1, y1, x2, y2;
        Box(int x1, int y1, int x2, int y2) {
            this.x1 = x1; this.y1 = y1; this.x2 = x2; this.y2 = y2;
        }
        int w() { return Math.max(1, x2 - x1); }
        int h() { return Math.max(1, y2 - y1); }
    }

    public JSONArray recognize(Bitmap src) throws Exception {
        ensureLoaded();
        if (src == null) throw new Exception("图片为空");
        int origW = src.getWidth();
        int origH = src.getHeight();

        // 1. Resize image to multiple of 32 (max side 960) for DBNet Det
        float scale = 1.0f;
        int maxSide = Math.max(origW, origH);
        if (maxSide > 960) scale = 960.0f / maxSide;
        int detW = Math.max(32, ((int) Math.round(origW * scale) / 32) * 32);
        int detH = Math.max(32, ((int) Math.round(origH * scale) / 32) * 32);

        Bitmap detBmp = Bitmap.createScaledBitmap(src, detW, detH, true);
        int[] px = new int[detW * detH];
        detBmp.getPixels(px, 0, detW, 0, 0, detW, detH);
        if (detBmp != src) detBmp.recycle();

        int plane = detW * detH;
        float[] detIn = new float[3 * plane];
        for (int i = 0; i < plane; i++) {
            int c = px[i];
            float r = ((c >> 16) & 0xFF) / 255.0f;
            float g = ((c >> 8) & 0xFF) / 255.0f;
            float b = (c & 0xFF) / 255.0f;
            // PP-OCRv4 DBNet expects BGR order normalized with ImageNet mean/std
            detIn[i] = (b - DET_MEAN[0]) / DET_STD[0];
            detIn[plane + i] = (g - DET_MEAN[1]) / DET_STD[1];
            detIn[2 * plane + i] = (r - DET_MEAN[2]) / DET_STD[2];
        }

        List<Box> boxes;
        OnnxTensor detTensor = OnnxTensor.createTensor(env, FloatBuffer.wrap(detIn), new long[]{1, 3, detH, detW});
        OrtSession.Result detRes = null;
        try {
            String detInputName = detSession.getInputNames().iterator().next();
            detRes = detSession.run(Collections.singletonMap(detInputName, detTensor));
            float[][][][] probMap = (float[][][][]) detRes.get(0).getValue();
            boxes = extractBoxes(probMap[0][0], detW, detH, origW, origH);
        } finally {
            try { if (detRes != null) detRes.close(); } catch (Exception ignored) {}
            try { detTensor.close(); } catch (Exception ignored) {}
        }

        // If Det found nothing on a small single-line banner, fallback to whole image as 1 box
        if (boxes.isEmpty() && origW > 40 && origH > 20 && origH <= 260) {
            boxes.add(new Box(0, 0, origW, origH));
        }

        // Sort reading order: top-to-bottom, left-to-right within same line band
        Collections.sort(boxes, new Comparator<Box>() {
            @Override
            public int compare(Box a, Box b) {
                int midA = (a.y1 + a.y2) / 2;
                int midB = (b.y1 + b.y2) / 2;
                int band = Math.max(12, Math.min(a.h(), b.h()) / 2);
                if (Math.abs(midA - midB) <= band) {
                    return Integer.compare(a.x1, b.x1);
                }
                return Integer.compare(midA, midB);
            }
        });

        JSONArray out = new JSONArray();
        int limit = Math.min(boxes.size(), 40);
        for (int i = 0; i < limit; i++) {
            Box b = boxes.get(i);
            String txt = recognizeCrop(src, b);
            if (txt != null && !txt.trim().isEmpty()) {
                JSONObject obj = new JSONObject();
                obj.put("x", b.x1);
                obj.put("y", b.y1);
                obj.put("w", b.w());
                obj.put("h", b.h());
                obj.put("text", txt.trim());
                out.put(obj);
            }
        }
        return out;
    }

    private List<Box> extractBoxes(float[][] prob, int detW, int detH, int origW, int origH) {
        boolean[] visited = new boolean[detW * detH];
        int[] qx = new int[detW * detH];
        int[] qy = new int[detW * detH];
        List<Box> list = new ArrayList<Box>();
        float thresh = 0.30f;

        for (int y = 0; y < detH; y++) {
            float[] row = prob[y];
            for (int x = 0; x < detW; x++) {
                int idx = y * detW + x;
                if (visited[idx] || row[x] < thresh) continue;
                int head = 0, tail = 0;
                qx[tail] = x;
                qy[tail] = y;
                tail++;
                visited[idx] = true;

                int minX = x, maxX = x, minY = y, maxY = y;
                float sumP = 0f;
                int count = 0;
                while (head < tail) {
                    int cx = qx[head];
                    int cy = qy[head];
                    head++;
                    sumP += prob[cy][cx];
                    count++;
                    if (cx < minX) minX = cx;
                    if (cx > maxX) maxX = cx;
                    if (cy < minY) minY = cy;
                    if (cy > maxY) maxY = cy;

                    // 4-neighbor BFS
                    if (cx + 1 < detW) {
                        int ni = cy * detW + (cx + 1);
                        if (!visited[ni] && prob[cy][cx + 1] >= thresh) {
                            visited[ni] = true; qx[tail] = cx + 1; qy[tail] = cy; tail++;
                        }
                    }
                    if (cx - 1 >= 0) {
                        int ni = cy * detW + (cx - 1);
                        if (!visited[ni] && prob[cy][cx - 1] >= thresh) {
                            visited[ni] = true; qx[tail] = cx - 1; qy[tail] = cy; tail++;
                        }
                    }
                    if (cy + 1 < detH) {
                        int ni = (cy + 1) * detW + cx;
                        if (!visited[ni] && prob[cy + 1][cx] >= thresh) {
                            visited[ni] = true; qx[tail] = cx; qy[tail] = cy + 1; tail++;
                        }
                    }
                    if (cy - 1 >= 0) {
                        int ni = (cy - 1) * detW + cx;
                        if (!visited[ni] && prob[cy - 1][cx] >= thresh) {
                            visited[ni] = true; qx[tail] = cx; qy[tail] = cy - 1; tail++;
                        }
                    }
                }
                int bw = maxX - minX + 1;
                int bh = maxY - minY + 1;
                if (count < 8 || bw < 4 || bh < 3) continue;
                if (sumP / count < 0.45f) continue;

                // DBNet unclip expansion (reverses shrink ratio ~0.4)
                float padY = Math.max(3f, bh * 0.48f);
                float padX = Math.max(4f, bh * 0.55f);
                float sx = (float) origW / detW;
                float sy = (float) origH / detH;
                int ox1 = Math.max(0, Math.round((minX - padX) * sx));
                int oy1 = Math.max(0, Math.round((minY - padY) * sy));
                int ox2 = Math.min(origW, Math.round((maxX + 1 + padX) * sx));
                int oy2 = Math.min(origH, Math.round((maxY + 1 + padY) * sy));
                if (ox2 - ox1 >= 10 && oy2 - oy1 >= 8) {
                    list.add(new Box(ox1, oy1, ox2, oy2));
                }
            }
        }
        return list;
    }

    private String recognizeCrop(Bitmap src, Box b) throws Exception {
        int cw = Math.min(src.getWidth() - b.x1, b.w());
        int ch = Math.min(src.getHeight() - b.y1, b.h());
        if (cw < 4 || ch < 4) return "";

        Bitmap crop = Bitmap.createBitmap(src, b.x1, b.y1, cw, ch);
        int recH = 48;
        int recW = Math.max(32, Math.min(960, Math.round((float) cw * recH / ch)));
        Bitmap scaled = Bitmap.createScaledBitmap(crop, recW, recH, true);
        if (crop != src) crop.recycle();

        int[] px = new int[recW * recH];
        scaled.getPixels(px, 0, recW, 0, 0, recW, recH);
        scaled.recycle();

        int plane = recW * recH;
        float[] recIn = new float[3 * plane];
        for (int i = 0; i < plane; i++) {
            int c = px[i];
            float r = (((c >> 16) & 0xFF) / 255.0f - 0.5f) / 0.5f;
            float g = (((c >> 8) & 0xFF) / 255.0f - 0.5f) / 0.5f;
            float bl = ((c & 0xFF) / 255.0f - 0.5f) / 0.5f;
            // BGR order for PP-OCRv4 Rec
            recIn[i] = bl;
            recIn[plane + i] = g;
            recIn[2 * plane + i] = r;
        }

        OnnxTensor recTensor = OnnxTensor.createTensor(env, FloatBuffer.wrap(recIn), new long[]{1, 3, recH, recW});
        OrtSession.Result recRes = null;
        try {
            String recInputName = recSession.getInputNames().iterator().next();
            recRes = recSession.run(Collections.singletonMap(recInputName, recTensor));
            float[][][] logits = (float[][][]) recRes.get(0).getValue();
            float[][] steps = logits[0];
            StringBuilder sb = new StringBuilder();
            int prevIdx = 0;
            for (int t = 0; t < steps.length; t++) {
                float[] probs = steps[t];
                int bestIdx = 0;
                float bestVal = probs[0];
                for (int c = 1; c < probs.length; c++) {
                    if (probs[c] > bestVal) {
                        bestVal = probs[c];
                        bestIdx = c;
                    }
                }
                if (bestIdx != 0 && bestIdx != prevIdx) {
                    if (bestIdx < dictChars.size()) {
                        sb.append(dictChars.get(bestIdx));
                    }
                }
                prevIdx = bestIdx;
            }
            return sb.toString();
        } finally {
            try { if (recRes != null) recRes.close(); } catch (Exception ignored) {}
            try { recTensor.close(); } catch (Exception ignored) {}
        }
    }
}

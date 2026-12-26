package top.cantonese.helper;

import android.content.Context;

import java.io.File;

import ai.onnxruntime.genai.Generator;
import ai.onnxruntime.genai.GeneratorParams;
import ai.onnxruntime.genai.Model;
import ai.onnxruntime.genai.Sequences;
import ai.onnxruntime.genai.Tokenizer;
import ai.onnxruntime.genai.TokenizerStream;

/**
 * Pure on-device offline LLM translation engine powered by Microsoft ONNX Runtime GenAI
 * running Qwen2.5-0.5B-Instruct INT4 right inside the Android process (no Termux/Ollama needed!).
 */
public class LocalGenAiLlmEngine {
    private final Context ctx;
    private Model model;
    private Tokenizer tokenizer;

    public LocalGenAiLlmEngine(Context context) {
        this.ctx = context.getApplicationContext();
    }

    public File getModelDir() {
        return new File(new File(ctx.getFilesDir(), "offline_models"), "llm_qwen_05b");
    }

    public boolean isReady() {
        File dir = getModelDir();
        File cfg = new File(dir, "genai_config.json");
        File m = new File(dir, "model.onnx");
        File d = new File(dir, "model.onnx.data");
        File tok = new File(dir, "tokenizer.json");
        return cfg.isFile() && m.isFile() && d.isFile() && d.length() > 10000000 && tok.isFile();
    }

    private synchronized void ensureLoaded() throws Exception {
        if (model != null && tokenizer != null) return;
        if (!isReady()) throw new Exception("尚未下载 Qwen2.5-0.5B 端侧离线大模型包");
        model = new Model(getModelDir().getAbsolutePath());
        tokenizer = new Tokenizer(model);
    }

    public synchronized void release() {
        try { if (tokenizer != null) tokenizer.close(); } catch (Exception ignored) {}
        try { if (model != null) model.close(); } catch (Exception ignored) {}
        tokenizer = null;
        model = null;
    }

    public synchronized String translate(String text, String direction, String dialectDesc, String scriptMode) throws Exception {
        ensureLoaded();
        String target;
        if ("zh2yue".equals(direction)) {
            target = (dialectDesc != null && !dialectDesc.isEmpty() ? dialectDesc : "地道香港白话")
                    + ("simp".equals(scriptMode) ? "（简体输出）" : "（香港繁体输出）");
        } else {
            target = "自然通顺的现代普通话（简体输出）";
        }

        String prompt = "<|im_start|>system\n"
                + "你是专业粤语与普通话口语翻译专家。只直接输出最自然地道的译文，不要加任何解释、拼音或多余标点。\n"
                + "<|im_end|>\n"
                + "<|im_start|>user\n"
                + "请翻译成" + target + "：\n" + text + "\n"
                + "<|im_end|>\n"
                + "<|im_start|>assistant\n";

        Sequences inputSeq = tokenizer.encode(prompt);
        GeneratorParams params = new GeneratorParams(model);
        int inputLen = inputSeq.getSequence(0).length;
        int maxNew = Math.min(180, Math.max(48, text.length() * 3 + 32));
        params.setSearchOption("max_length", inputLen + maxNew);
        params.setSearchOption("temperature", 0.25);
        params.setSearchOption("top_p", 0.9);
        params.setSearchOption("do_sample", false);

        Generator gen = null;
        TokenizerStream stream = null;
        StringBuilder out = new StringBuilder();
        try {
            gen = new Generator(model, params);
            gen.appendTokenSequences(inputSeq);
            stream = tokenizer.createStream();
            int steps = 0;
            while (!gen.isDone() && steps < maxNew) {
                gen.generateNextToken();
                int tok = gen.getLastTokenInSequence(0);
                String piece = stream.decode(tok);
                if (piece != null) {
                    if (piece.contains("<|im_end|>") || piece.contains("<|endoftext|>")) break;
                    out.append(piece);
                }
                steps++;
            }
            return out.toString().replace("<|im_end|>", "").replace("<|endoftext|>", "").trim();
        } finally {
            try { if (stream != null) stream.close(); } catch (Exception ignored) {}
            try { if (gen != null) gen.close(); } catch (Exception ignored) {}
            try { params.close(); } catch (Exception ignored) {}
            try { inputSeq.close(); } catch (Exception ignored) {}
        }
    }
}

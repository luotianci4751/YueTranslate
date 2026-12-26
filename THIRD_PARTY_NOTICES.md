# Third-Party Licenses & Data Attributions

This project incorporates or downloads data and native libraries from the following open-source / open-data projects. We sincerely thank all maintainers and contributors.

## 1. Lexicon & Linguistic Data

### 粵典 (Words.hk)
- **Usage**: Cantonese dictionary definitions, colloquial expressions, and examples (`android/assets/dict.tsv`).
- **Source**: https://words.hk/ (structured chunks via `jyutjyucom/Jyutjyu`)
- **License**: **Non-Commercial Open Data License 1.0** (非商業開放資料授權 1.0)
- **Notice**: Commercial redistribution of Words.hk data requires separate authorization from the Hong Kong Lexicography Limited / Words.hk.

### Rime Cantonese (`rime/rime-cantonese`)
- **Usage**: Single-character and multi-character Jyutping (粵拼) pronunciation readings (`android/assets/jp.tsv` and optional downloadable extended pack `jyut6ping3.words.dict.yaml`).
- **Source**: https://github.com/rime/rime-cantonese
- **License**: **Creative Commons Attribution 4.0 International (CC BY 4.0)**

### OpenCC (`BYVoid/OpenCC`)
- **Usage**: Simplified Chinese to Hong Kong Traditional Chinese variant mappings (`android/assets/s2t.txt`).
- **Source**: https://github.com/BYVoid/OpenCC
- **License**: **Apache License 2.0**

## 2. Native On-Device AI Inference Engines & Models

### Microsoft ONNX Runtime & ONNX Runtime GenAI
- **Usage**: On-device ARM64 neural inference for offline PP-OCRv4 OCR and Qwen2.5-0.5B INT4 LLM (`onnxruntime-android`, `onnxruntime-genai-android`).
- **Source**: https://github.com/microsoft/onnxruntime & https://github.com/microsoft/onnxruntime-genai
- **License**: **MIT License**

### Sherpa-ONNX (`k2-fsa/sherpa-onnx`)
- **Usage**: On-device ARM64 offline Cantonese/Mandarin speech recognition (`sherpa-onnx` Android AAR).
- **Source**: https://github.com/k2-fsa/sherpa-onnx
- **License**: **Apache License 2.0**

### PaddleOCR (PP-OCRv4) & RapidOCR
- **Usage**: Optional downloadable offline Chinese OCR model weights (`ch_PP-OCRv4_det_infer.onnx`, `ch_PP-OCRv4_rec_infer.onnx`, `ppocr_keys_v1.txt`).
- **Source**: https://github.com/PaddlePaddle/PaddleOCR
- **License**: **Apache License 2.0**

### SenseVoice & Qwen2.5-0.5B-Instruct
- **Usage**: Optional downloadable on-device speech recognition (`SenseVoice`) and LLM (`Qwen2.5-0.5B-Instruct`) weights.
- **License**: **Apache License 2.0** (Qwen2.5-0.5B) / **FunAudioLLM SenseVoice License**

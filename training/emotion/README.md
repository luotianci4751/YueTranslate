# YueTranslate 粤语 / 普通话多任务情绪模型训练套件

本目录开源了 **白话翻译 (YueTranslate)** 的独立情绪模型数据集、零依赖超轻量神经 MLP 训练脚本，以及完整的 **PyTorch → INT8 ONNX Transformer** 训练与端侧部署流水线。

## 模型输出什么「情绪值」？

两个模型共享完全一致的双头输出契约，既能直接驱动离线词库的分级选词与粤语语气助词（SFP），也能作为结构化约束注入端侧 Qwen2.5 / 云端大模型 Prompt：

1. **8 维情绪概率分布 (`logits` / `probs`)**：
   `polite`（礼貌客气）、`angry`（生气吐槽）、`happy`（开心赞美）、`urgent`（焦急催促）、`sad`（无奈失落）、`curious`（好奇疑问）、`casual`（日常自然）、`formal`（正式得体）
2. **3 维心理学连续情绪值 (`vai`)**：
   - **Valence 效价** `[-1.0, +1.0]`（负面 ↔ 正面）
   - **Arousal 唤醒度** `[0.0, 1.0]`（平静克制 ↔ 情绪激烈）
   - **Intensity 情绪强度** `[0.0, 1.0]`（翻译浓淡调节值，App 内还支持滑块实时覆写）

---

## 路线 1：零依赖训练超轻量端侧神经 MLP（随 APK 内置，35 KB，< 1ms）

只需 Node.js，5 秒即可重新训练并导出 INT8 量化权重：

```bash
node training/emotion/train_mlp.mjs
```

- 特征工程：字符 Unigram + Bigram + **否定作用域特征**（`不/没/冇/唔/别/咪` 后续 3 字自动标记极性翻转，准确区分「我没生气」与「我好生气」）+ 标点/程度副词/粤语特征。
- 产出：
  - `dataset_yue_zh.jsonl`（中/粤对话情绪标注语料）
  - `emotion_mlp_int8.json`（INT8 量化权重，仅 ~36 KB，自动同步至 `android/assets/emotion_mlp_int8.json`）

---

## 路线 2：PyTorch 训练高精度中文 Transformer 并导出 INT8 ONNX

适合在本地 GPU 或 Google Colab 上基于 `hfl/rbt3`、`uer/chinese_roberta_L-4_H-512` 等中文预训练骨干，结合你自己的更大中文/粤语情感语料继续训练：

```bash
pip install -r training/emotion/requirements.txt

python training/emotion/train_transformer_onnx.py \
  --dataset training/emotion/dataset_yue_zh.jsonl \
  --model_name hfl/rbt3 \
  --epochs 12 \
  --out_dir training/emotion/export_onnx
```

### 如何部署到手机 App 跑原生 `libonnxruntime.so`？

把导出的 `emotion_transformer.int8.onnx` 与 `vocab.txt` 放入 App 私有目录：
`/data/data/top.cantonese.helper/files/offline_models/emotion_onnx/`（或在 App「设置 → 模型管理 → 自定义模型直链」里填入你的托管地址）。

App 内置的 `LocalOnnxEmotionEngine.java` 会自动检测并切换为 **端侧 ONNX Transformer 情绪推理引擎**！

---

## 欢迎贡献语料

你可以直接向 `dataset_yue_zh.jsonl` 追加新的粤语/白话对话样本（每行一条 JSON）：

```json
{"text": "唔好意思呀，请问仲有冇得睇？", "label": "polite", "valence": 0.48, "arousal": 0.28, "intensity": 0.70}
```

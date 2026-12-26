#!/usr/bin/env python3
"""
YueTranslate — PyTorch Multi-Task Chinese/Cantonese Emotion Transformer Trainer & INT8 ONNX Exporter

Trains a compact Chinese Transformer (default: hfl/rbt3, ~38M params, ~38MB INT8 ONNX)
on Mandarin + Cantonese dialogue emotion data with dual heads:
  1) logits [B, 8] — 8-class emotion classification (polite, angry, happy, urgent, sad, curious, casual, formal)
  2) vai    [B, 3] — continuous affect regression:
                     valence   in [-1, +1]  (tanh)
                     arousal   in [0,   1]  (sigmoid)
                     intensity in [0,   1]  (sigmoid)

Exported artifacts (drop directly into Android `/files/offline_models/emotion_onnx/`):
  - emotion_transformer.int8.onnx
  - vocab.txt
  - emotion_config.json

Example (Colab / local GPU):
  pip install -r training/emotion/requirements.txt
  python training/emotion/train_transformer_onnx.py \
      --dataset training/emotion/dataset_yue_zh.jsonl \
      --model_name hfl/rbt3 \
      --epochs 12 \
      --out_dir training/emotion/export_onnx
"""

import argparse
import json
import math
import os
import random
import shutil
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, Dataset
from transformers import AutoConfig, AutoModel, AutoTokenizer, get_cosine_schedule_with_warmup

EMO_CLASSES = ["polite", "angry", "happy", "urgent", "sad", "curious", "casual", "formal"]
LABEL2ID = {k: i for i, k in enumerate(EMO_CLASSES)}


class EmotionDataset(Dataset):
    def __init__(self, rows, tokenizer, max_len=96):
        self.rows = rows
        self.tokenizer = tokenizer
        self.max_len = max_len

    def __len__(self):
        return len(self.rows)

    def __getitem__(self, idx):
        r = self.rows[idx]
        enc = self.tokenizer(
            r["text"],
            max_length=self.max_len,
            padding="max_length",
            truncation=True,
            return_tensors="pt",
        )
        return {
            "input_ids": enc["input_ids"].squeeze(0),
            "attention_mask": enc["attention_mask"].squeeze(0),
            "token_type_ids": enc.get("token_type_ids", torch.zeros_like(enc["input_ids"])).squeeze(0),
            "label": torch.tensor(LABEL2ID[r["label"]], dtype=torch.long),
            "vai": torch.tensor([r["valence"], r["arousal"], r["intensity"]], dtype=torch.float32),
        }


class MultiTaskEmotionTransformer(nn.Module):
    def __init__(self, model_name: str, num_classes: int = 8, dropout: float = 0.15):
        super().__init__()
        self.cfg = AutoConfig.from_pretrained(model_name)
        self.encoder = AutoModel.from_pretrained(model_name, config=self.cfg)
        h = self.cfg.hidden_size
        self.drop = nn.Dropout(dropout)
        self.cls_head = nn.Linear(h, num_classes)
        self.vai_head = nn.Sequential(nn.Linear(h, h // 2), nn.GELU(), nn.Linear(h // 2, 3))

    def forward(self, input_ids, attention_mask, token_type_ids):
        out = self.encoder(
            input_ids=input_ids,
            attention_mask=attention_mask,
            token_type_ids=token_type_ids,
        )
        # Mean-pool over non-padding tokens for robust short-sentence representation
        mask = attention_mask.unsqueeze(-1).float()
        pooled = (out.last_hidden_state * mask).sum(dim=1) / mask.sum(dim=1).clamp(min=1e-6)
        pooled = self.drop(pooled)
        logits = self.cls_head(pooled)
        raw_vai = self.vai_head(pooled)
        valence = torch.tanh(raw_vai[:, 0:1])
        arousal = torch.sigmoid(raw_vai[:, 1:2])
        intensity = torch.sigmoid(raw_vai[:, 2:3])
        vai = torch.cat([valence, arousal, intensity], dim=-1)
        return logits, vai


def load_jsonl(path: str):
    rows = []
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            item = json.loads(line)
            if item.get("label") in LABEL2ID:
                rows.append(item)
    return rows


def stratified_split(rows, val_ratio=0.15, seed=42):
    rng = random.Random(seed)
    by_cls = {c: [] for c in EMO_CLASSES}
    for r in rows:
        by_cls[r["label"]].append(r)
    train_rows, val_rows = [], []
    for c, items in by_cls.items():
        rng.shuffle(items)
        n_val = max(1, int(round(len(items) * val_ratio)))
        val_rows.extend(items[:n_val])
        train_rows.extend(items[n_val:])
    rng.shuffle(train_rows)
    return train_rows, val_rows


@torch.no_grad()
def evaluate(model, loader, device):
    model.eval()
    correct = total = 0
    mae_sum = np.zeros(3, dtype=np.float64)
    for batch in loader:
        ids = batch["input_ids"].to(device)
        mask = batch["attention_mask"].to(device)
        tt = batch["token_type_ids"].to(device)
        y = batch["label"].to(device)
        vai_gt = batch["vai"].to(device)
        logits, vai = model(ids, mask, tt)
        preds = logits.argmax(dim=-1)
        correct += (preds == y).sum().item()
        total += y.size(0)
        mae_sum += (vai - vai_gt).abs().sum(dim=0).cpu().numpy()
    return correct / max(1, total), mae_sum / max(1, total)


def export_onnx_int8(model, tokenizer, out_dir: Path, max_len: int = 96):
    out_dir.mkdir(parents=True, exist_ok=True)
    model.eval().cpu()

    dummy_ids = torch.ones((1, max_len), dtype=torch.long)
    dummy_mask = torch.ones((1, max_len), dtype=torch.long)
    dummy_tt = torch.zeros((1, max_len), dtype=torch.long)

    fp32_path = out_dir / "emotion_transformer.fp32.onnx"
    int8_path = out_dir / "emotion_transformer.int8.onnx"

    torch.onnx.export(
        model,
        (dummy_ids, dummy_mask, dummy_tt),
        str(fp32_path),
        input_names=["input_ids", "attention_mask", "token_type_ids"],
        output_names=["logits", "vai"],
        dynamic_axes={
            "input_ids": {0: "batch", 1: "seq"},
            "attention_mask": {0: "batch", 1: "seq"},
            "token_type_ids": {0: "batch", 1: "seq"},
            "logits": {0: "batch"},
            "vai": {0: "batch"},
        },
        opset_version=14,
        do_constant_folding=True,
    )
    print(f"[Export] FP32 ONNX saved -> {fp32_path} ({fp32_path.stat().st_size / 1048576:.1f} MB)")

    try:
        from onnxruntime.quantization import QuantType, quantize_dynamic

        quantize_dynamic(
            model_input=str(fp32_path),
            model_output=str(int8_path),
            weight_type=QuantType.QInt8,
        )
        print(f"[Export] INT8 ONNX saved -> {int8_path} ({int8_path.stat().st_size / 1048576:.1f} MB)")
        fp32_path.unlink(missing_ok=True)
    except Exception as e:
        print(f"[Warn] Dynamic INT8 quantization skipped ({e}); copying FP32 as fallback.")
        shutil.copyfile(fp32_path, int8_path)

    # Save BERT WordPiece vocab.txt for Android LocalOnnxEmotionEngine.java
    tokenizer.save_vocabulary(str(out_dir))
    cfg_out = {
        "format": "yue_emotion_onnx_v1",
        "classes": EMO_CLASSES,
        "max_len": max_len,
        "inputs": ["input_ids", "attention_mask", "token_type_ids"],
        "outputs": ["logits", "vai"],
    }
    (out_dir / "emotion_config.json").write_text(json.dumps(cfg_out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[Done] Ready for Android! Copy {out_dir}/* to /files/offline_models/emotion_onnx/")


def main():
    ap = argparse.ArgumentParser(description="Train YueTranslate Emotion Transformer and export INT8 ONNX")
    ap.add_argument("--dataset", default="training/emotion/dataset_yue_zh.jsonl")
    ap.add_argument("--model_name", default="hfl/rbt3", help="HuggingFace backbone (e.g. hfl/rbt3, uer/chinese_roberta_L-4_H-512)")
    ap.add_argument("--max_len", type=int, default=96)
    ap.add_argument("--batch_size", type=int, default=16)
    ap.add_argument("--epochs", type=int, default=12)
    ap.add_argument("--lr", type=float, default=3e-5)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--out_dir", default="training/emotion/export_onnx")
    args = ap.parse_args()

    torch.manual_seed(args.seed)
    np.random.seed(args.seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[Train] Device={device}, backbone={args.model_name}")

    rows = load_jsonl(args.dataset)
    train_rows, val_rows = stratified_split(rows, val_ratio=0.15, seed=args.seed)
    print(f"[Data] Total={len(rows)} (train={len(train_rows)}, val={len(val_rows)})")

    tokenizer = AutoTokenizer.from_pretrained(args.model_name)
    train_loader = DataLoader(EmotionDataset(train_rows, tokenizer, args.max_len), batch_size=args.batch_size, shuffle=True)
    val_loader = DataLoader(EmotionDataset(val_rows, tokenizer, args.max_len), batch_size=args.batch_size)

    model = MultiTaskEmotionTransformer(args.model_name, num_classes=len(EMO_CLASSES)).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=0.01)
    total_steps = len(train_loader) * args.epochs
    scheduler = get_cosine_schedule_with_warmup(optimizer, int(total_steps * 0.1), total_steps)
    ce_loss = nn.CrossEntropyLoss(label_smoothing=0.05)
    mse_loss = nn.SmoothL1Loss()

    best_acc = -1.0
    best_state = None

    for ep in range(1, args.epochs + 1):
        model.train()
        loss_sum = 0.0
        for batch in train_loader:
            optimizer.zero_grad()
            logits, vai = model(
                batch["input_ids"].to(device),
                batch["attention_mask"].to(device),
                batch["token_type_ids"].to(device),
            )
            loss = ce_loss(logits, batch["label"].to(device)) + 1.5 * mse_loss(vai, batch["vai"].to(device))
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            scheduler.step()
            loss_sum += loss.item()

        val_acc, val_mae = evaluate(model, val_loader, device)
        print(
            f"Epoch {ep:02d}/{args.epochs} | loss={loss_sum/len(train_loader):.4f} "
            f"| val_acc={val_acc*100:.1f}% | MAE(V/A/I)={val_mae[0]:.3f}/{val_mae[1]:.3f}/{val_mae[2]:.3f}"
        )
        if val_acc >= best_acc:
            best_acc = val_acc
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}

    if best_state is not None:
        model.load_state_dict(best_state)
    export_onnx_int8(model, tokenizer, Path(args.out_dir), max_len=args.max_len)


if __name__ == "__main__":
    main()

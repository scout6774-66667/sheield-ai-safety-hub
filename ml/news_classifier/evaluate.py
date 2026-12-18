"""
Pipeline A: Independent Held-Out Evaluation Script for Multilingual News Classifier.
Computes macro-F1, weighted-F1, per-class precision/recall, per-language accuracy,
and confusion matrix strictly on `eval.jsonl`.
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List

import joblib
import numpy as np
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "backend" / "ml"))
from config import get_ml_config  # noqa: E402


def format_text(item: Dict[str, Any]) -> str:
    title = str(item.get("title", "") or "")
    summary = str(item.get("summary", "") or "")
    content = str(item.get("content", "") or "")
    return f"{title}\n{summary}\n{content}".strip()


def evaluate_bundle(bundle: Dict[str, Any], eval_items: List[Dict[str, Any]]) -> Dict[str, Any]:
    if len(eval_items) < 20:
        raise ValueError(f"Held-out eval set must have >= 20 samples, got {len(eval_items)}")

    texts = [format_text(i) for i in eval_items]
    y_true = [i["relevance"] for i in eval_items]

    X_eval = bundle["vectorizer"].transform(texts)
    y_pred = list(bundle["model"].predict(X_eval))
    y_prob = bundle["model"].predict_proba(X_eval) if hasattr(bundle["model"], "predict_proba") else None

    # Binned Expected Calibration Error (10 bins) & Multiclass Brier Score
    ece = None
    brier = None
    if y_prob is not None:
        classes_list = list(getattr(bundle["model"], "classes_", []))
        confs = np.max(y_prob, axis=1)
        correct = np.array([1.0 if p == t else 0.0 for p, t in zip(y_pred, y_true)])
        bins = np.linspace(0.0, 1.0, 11)
        ece_val = 0.0
        for b_idx in range(10):
            lo, hi = bins[b_idx], bins[b_idx + 1]
            mask = (confs >= lo) & (confs <= hi if b_idx == 9 else confs < hi)
            if np.any(mask):
                ece_val += (np.sum(mask) / len(y_true)) * abs(float(np.mean(correct[mask])) - float(np.mean(confs[mask])))
        ece = round(float(ece_val), 4)
        if classes_list:
            cls_to_idx = {c: i for i, c in enumerate(classes_list)}
            y_onehot = np.zeros_like(y_prob)
            for r_idx, t in enumerate(y_true):
                if t in cls_to_idx:
                    y_onehot[r_idx, cls_to_idx[t]] = 1.0
            brier = round(float(np.mean(np.sum((y_prob - y_onehot) ** 2, axis=1))), 4)

    labels = sorted(list(set(y_true) | set(y_pred)))
    p_per = precision_score(y_true, y_pred, labels=labels, average=None, zero_division=0)
    r_per = recall_score(y_true, y_pred, labels=labels, average=None, zero_division=0)
    f_per = f1_score(y_true, y_pred, labels=labels, average=None, zero_division=0)

    per_class = {
        lbl: {
            "precision": round(float(p_per[idx]), 4),
            "recall": round(float(r_per[idx]), 4),
            "f1": round(float(f_per[idx]), 4),
            "support": int(sum(1 for y in y_true if y == lbl)),
        }
        for idx, lbl in enumerate(labels)
    }

    lang_idx: Dict[str, List[int]] = defaultdict(list)
    for idx, item in enumerate(eval_items):
        lang_idx[item.get("language", "en")].append(idx)

    per_language = {
        lang: {
            "count": len(idxs),
            "accuracy": round(
                float(accuracy_score([y_true[i] for i in idxs], [y_pred[i] for i in idxs])), 4
            ),
        }
        for lang, idxs in lang_idx.items()
    }

    cat_metrics: Dict[str, Any] = {"macroF1": None, "weightedF1": None}
    if bundle.get("category_model") is not None:
        cat_classes = bundle["category_classes"]
        y_cat_true = np.array(
            [[1 if c in set(i.get("categories", [])) else 0 for c in cat_classes] for i in eval_items]
        )
        y_cat_pred = bundle["category_model"].predict(X_eval)
        cat_metrics = {
            "macroF1": round(float(f1_score(y_cat_true, y_cat_pred, average="macro", zero_division=0)), 4),
            "weightedF1": round(float(f1_score(y_cat_true, y_cat_pred, average="weighted", zero_division=0)), 4),
        }

    return {
        "modelVersion": bundle.get("version", "unknown"),
        "isCalibrated": bool(bundle.get("is_calibrated", False)),
        "evalSampleCount": len(eval_items),
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "macroF1": round(float(f1_score(y_true, y_pred, average="macro", zero_division=0)), 4),
        "weightedF1": round(float(f1_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
        "expectedCalibrationError10Bin": ece,
        "multiclassBrierScore": brier,
        "perClass": per_class,
        "perLanguage": per_language,
        "categoryClassification": cat_metrics,
        "confusionMatrix": {"labels": labels, "matrix": confusion_matrix(y_true, y_pred, labels=labels).tolist()},
    }


def main() -> int:
    cfg = get_ml_config()
    parser = argparse.ArgumentParser(description="Evaluate multilingual news classifier")
    parser.add_argument("--model-path", type=Path, default=REPO_ROOT / "ml" / "news_classifier" / "artifacts" / "model.joblib")
    parser.add_argument("--eval-file", type=Path, default=cfg.data_dir / "exports" / "eval.jsonl")
    args = parser.parse_args()

    bundle = joblib.load(args.model_path)
    eval_items = [json.loads(l) for l in args.eval_file.read_text(encoding="utf-8").splitlines() if l.strip()]
    metrics = evaluate_bundle(bundle, eval_items)
    print(json.dumps(metrics, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

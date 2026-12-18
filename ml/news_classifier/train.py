"""
Pipeline A: Multilingual Safety News Classifier Training Script.
Trains exclusively on verified `train.jsonl` (N >= 10) using multilingual
word + char_wb TF-IDF and calibrated LogisticRegression, then invokes `evaluate.py`
on strictly held-out `eval.jsonl` (N >= 20) before saving artifacts.
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List

import joblib
from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.multiclass import OneVsRestClassifier
from sklearn.pipeline import FeatureUnion

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "backend" / "ml"))
from config import get_ml_config  # noqa: E402

ALL_CATEGORIES = [
    "SEXUAL_ASSAULT",
    "HARASSMENT_STALKING",
    "DOMESTIC_DOWRY",
    "KIDNAPPING_TRAFFICKING",
    "HOMICIDE_VIOLENCE",
    "CYBER_HARASSMENT",
    "OTHER",
]


def load_jsonl(path: Path) -> List[Dict[str, Any]]:
    if not path.exists():
        raise FileNotFoundError(f"Required split file not found: {path}")
    items = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            items.append(json.loads(line))
    return items


def format_text(item: Dict[str, Any]) -> str:
    title = str(item.get("title", "") or "")
    summary = str(item.get("summary", "") or "")
    content = str(item.get("content", "") or "")
    return f"{title}\n{summary}\n{content}".strip()


def main() -> int:
    cfg = get_ml_config()
    default_export_dir = cfg.data_dir / "exports"

    parser = argparse.ArgumentParser(description="Train multilingual safety news classifier")
    parser.add_argument("--train-file", type=Path, default=default_export_dir / "train.jsonl")
    parser.add_argument("--eval-file", type=Path, default=default_export_dir / "eval.jsonl")
    parser.add_argument("--out-dir", type=Path, default=REPO_ROOT / "ml" / "news_classifier" / "artifacts")
    args = parser.parse_args()

    train_items = load_jsonl(args.train_file)
    eval_items = load_jsonl(args.eval_file)

    if len(train_items) < 10:
        raise ValueError(f"Insufficient training samples: {len(train_items)} < 10")
    if len(eval_items) < 20:
        raise ValueError(f"Insufficient held-out eval samples: {len(eval_items)} < 20")

    train_ids = {i["id"] for i in train_items}
    eval_ids = {i["id"] for i in eval_items}
    if train_ids & eval_ids:
        raise ValueError("Data leakage detected: overlapping IDs between train and eval splits.")

    # Near-duplicate leakage guard (character 4-shingle Jaccard >= 0.85 across splits)
    def shingles(txt: str) -> set[str]:
        clean = " ".join(txt.lower().split())
        return {clean[i : i + 4] for i in range(max(1, len(clean) - 3))}

    train_shingles = [shingles(format_text(i)) for i in train_items]
    for ev in eval_items:
        ev_s = shingles(format_text(ev))
        for tr_s in train_shingles:
            union_len = len(ev_s | tr_s)
            if union_len > 0 and (len(ev_s & tr_s) / union_len) >= 0.85:
                raise ValueError(
                    f"Near-duplicate leakage detected between eval item {ev['id']} and train split."
                )

    train_texts = [format_text(i) for i in train_items]
    train_labels = [i["relevance"] for i in train_items]

    word_vec = TfidfVectorizer(ngram_range=(1, 2), max_features=5000, sublinear_tf=True)
    char_vec = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), max_features=6000, sublinear_tf=True)
    vectorizer = FeatureUnion([("word", word_vec), ("char_wb", char_vec)])

    X_train = vectorizer.fit_transform(train_texts)

    counts = Counter(train_labels)
    min_count = min(counts.values())
    base_lr = LogisticRegression(C=4.0, solver="liblinear", class_weight="balanced", max_iter=1000, random_state=42)
    if min_count >= 5:
        relevance_model = CalibratedClassifierCV(estimator=base_lr, method="sigmoid", cv=min(3, min_count))
        is_calibrated = True
    else:
        relevance_model = base_lr
        is_calibrated = False
    relevance_model.fit(X_train, train_labels)

    y_cat = [[1 if c in set(i.get("categories", [])) else 0 for c in ALL_CATEGORIES] for i in train_items]
    category_model = None
    if any(sum(row) > 0 for row in y_cat):
        category_model = OneVsRestClassifier(
            LogisticRegression(C=4.0, solver="liblinear", class_weight="balanced", max_iter=1000, random_state=42)
        )
        category_model.fit(X_train, y_cat)

    bundle = {
        "vectorizer": vectorizer,
        "model": relevance_model,
        "category_model": category_model,
        "category_classes": ALL_CATEGORIES,
        "version": "v2.1.0-multilingual-sklearn",
        "is_calibrated": is_calibrated,
    }

    args.out_dir.mkdir(parents=True, exist_ok=True)
    model_path = args.out_dir / "model.joblib"
    joblib.dump(bundle, model_path)
    # Also persist to canonical inference path consumed by predict_classifier.py & TS bridge
    cfg.news_model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(bundle, cfg.news_model_path)

    encoders_payload = {
        "relevance_classes": list(getattr(relevance_model, "classes_", sorted(counts.keys()))),
        "category_classes": ALL_CATEGORIES,
        "is_calibrated": is_calibrated,
    }
    (args.out_dir / "label_encoders.json").write_text(json.dumps(encoders_payload, indent=2), encoding="utf-8")

    # Run independent evaluation
    from evaluate import evaluate_bundle  # noqa: E402

    metrics = evaluate_bundle(bundle, eval_items)
    (args.out_dir / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(json.dumps(metrics, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

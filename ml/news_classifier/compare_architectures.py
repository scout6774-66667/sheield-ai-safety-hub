"""Compare News Classifier architectures (A: Char TF-IDF, B: Multilingual Embeddings, C: Combined).

Fails closed with BLOCKED_EXTERNAL when adjudicated train/eval splits are absent.
Never fabricates labels or synthetic training records.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_TRAIN = REPO_ROOT / "backend" / "data" / "processed" / "news_train.jsonl"
DEFAULT_EVAL = REPO_ROOT / "backend" / "data" / "processed" / "news_eval.jsonl"


def load_jsonl(path: Path) -> Tuple[List[str], List[str], List[str]]:
    texts: List[str] = []
    labels: List[str] = []
    langs: List[str] = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            row = json.loads(line)
            texts.append(f"{row.get('title', '')} {row.get('content', '')}".strip())
            labels.append(str(row["relevance_label"]))
            langs.append(str(row.get("language", "unknown")))
    return texts, labels, langs


def evaluate_model(y_true: List[str], y_pred: np.ndarray, langs: List[str]) -> Dict[str, Any]:
    per_lang: Dict[str, float] = {}
    for lang in sorted(set(langs)):
        idx = [i for i, l in enumerate(langs) if l == lang]
        if idx:
            per_lang[lang] = round(
                float(accuracy_score([y_true[i] for i in idx], [y_pred[i] for i in idx])), 4
            )
    return {
        "macro_f1": round(float(f1_score(y_true, y_pred, average="macro", zero_division=0)), 4),
        "weighted_f1": round(float(f1_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "per_language_accuracy": per_lang,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Compare news classifier architectures on locked splits")
    parser.add_argument("--train", type=Path, default=DEFAULT_TRAIN)
    parser.add_argument("--eval", type=Path, default=DEFAULT_EVAL)
    parser.add_argument(
        "--embedding-model",
        default="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
    )
    args = parser.parse_args()

    if not args.train.is_file() or not args.eval.is_file():
        print(
            json.dumps(
                {
                    "status": "BLOCKED_EXTERNAL",
                    "reason": "Adjudicated train/eval JSONL splits not found.",
                    "expected_train": str(args.train),
                    "expected_eval": str(args.eval),
                },
                indent=2,
            )
        )
        return 2

    x_train, y_train, _ = load_jsonl(args.train)
    x_eval, y_eval, eval_langs = load_jsonl(args.eval)
    if len(x_train) < 10 or len(x_eval) < 20:
        print(
            json.dumps(
                {
                    "status": "BLOCKED_EXTERNAL",
                    "reason": "Insufficient adjudicated samples for architecture comparison.",
                    "train_count": len(x_train),
                    "eval_count": len(x_eval),
                },
                indent=2,
            )
        )
        return 2

    results: Dict[str, Any] = {}

    # A. Char n-gram TF-IDF + LogisticRegression
    vec = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True, max_features=30000)
    x_tr_char = vec.fit_transform(x_train)
    x_ev_char = vec.transform(x_eval)
    clf_a = LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42)
    clf_a.fit(x_tr_char, y_train)
    results["A_char_tfidf_lr"] = evaluate_model(y_eval, clf_a.predict(x_ev_char), eval_langs)

    # B & C. Frozen multilingual sentence embeddings (optional dependency)
    try:
        from sentence_transformers import SentenceTransformer  # type: ignore

        st = SentenceTransformer(args.embedding_model)
        emb_tr = st.encode(x_train, normalize_embeddings=True, show_progress_bar=False)
        emb_ev = st.encode(x_eval, normalize_embeddings=True, show_progress_bar=False)

        clf_b = LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42)
        clf_b.fit(emb_tr, y_train)
        results["B_multilingual_emb_lr"] = evaluate_model(y_eval, clf_b.predict(emb_ev), eval_langs)

        from scipy.sparse import hstack, csr_matrix

        comb_tr = hstack([x_tr_char, csr_matrix(emb_tr)])
        comb_ev = hstack([x_ev_char, csr_matrix(emb_ev)])
        clf_c = LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42)
        clf_c.fit(comb_tr, y_train)
        results["C_combined_char_emb_lr"] = evaluate_model(y_eval, clf_c.predict(comb_ev), eval_langs)
    except ImportError as exc:
        results["B_multilingual_emb_lr"] = {"status": "SKIPPED_MISSING_DEP", "detail": str(exc)}
        results["C_combined_char_emb_lr"] = {"status": "SKIPPED_MISSING_DEP", "detail": str(exc)}

    print(json.dumps({"status": "PASS", "results": results}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

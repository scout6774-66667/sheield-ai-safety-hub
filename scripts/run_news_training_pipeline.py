"""
One-Command Production Training Pipeline for Multilingual News Classifier (Pipeline A).
Executes:
  1. Annotation validation & adjudication (--mode production)
  2. Dataset export & duplicate/leakage isolation
  3. Training (ml/news_classifier/train.py)
  4. Independent held-out evaluation (ml/news_classifier/evaluate.py)
  5. Registry update to VALIDATION_PENDING (never auto-promoting to PRODUCTION_APPROVED)
"""

from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
REGISTRY_PATH = REPO_ROOT / "backend" / "ml" / "models" / "model_registry.json"
NEWS_MODEL_PATH = REPO_ROOT / "backend" / "ml" / "models" / "news_relevance_model.joblib"
NEWS_METRICS_PATH = REPO_ROOT / "ml" / "news_classifier" / "artifacts" / "metrics.json"


def _run(cmd: list[str]) -> None:
    proc = subprocess.run(cmd, cwd=str(REPO_ROOT))
    if proc.returncode != 0:
        raise RuntimeError(f"Pipeline step failed (exit={proc.returncode}): {' '.join(cmd)}")


def main() -> int:
    py = sys.executable
    try:
        _run([py, "scripts/adjudicate_news_annotations.py", "--mode", "production"])
        _run([py, "scripts/export_news_dataset.py"])
        _run([py, "ml/news_classifier/train.py"])
        _run([py, "ml/news_classifier/evaluate.py"])
    except RuntimeError as exc:
        print(f"[BLOCKED] {exc}", file=sys.stderr)
        return 2

    if not NEWS_MODEL_PATH.exists():
        print(f"[ERROR] Expected model artifact missing: {NEWS_MODEL_PATH}", file=sys.stderr)
        return 2

    art_sha = hashlib.sha256(NEWS_MODEL_PATH.read_bytes()).hexdigest()
    eval_sha = hashlib.sha256(NEWS_METRICS_PATH.read_bytes()).hexdigest() if NEWS_METRICS_PATH.exists() else None

    reg = json.loads(REGISTRY_PATH.read_text(encoding="utf-8")) if REGISTRY_PATH.exists() else {"schema_version": "1.0.0", "models": {}}
    reg["models"]["news_relevance_classifier"] = {
        "model_id": "news_relevance_classifier",
        "model_version": "v2.1.0-multilingual-sklearn",
        "artifact_path": "backend/ml/models/news_relevance_model.joblib",
        "artifact_sha256": art_sha,
        "evaluation_report_sha256": eval_sha,
        "validation_date": datetime.now(timezone.utc).isoformat(),
        "lifecycle_state": "VALIDATION_PENDING",
        "approval_identity": None,
        "approval_timestamp": None,
    }
    REGISTRY_PATH.write_text(json.dumps(reg, indent=2), encoding="utf-8")
    print("[READY] News classifier trained and registered as VALIDATION_PENDING.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

"""
Central Automated ML Deployment Readiness Gate (Single Source of Truth).
Inspects all 10 ML, data governance, OCR, and auth subsystems.
Supports `--all` (human-readable report) and `--json` (machine-readable JSON).
Never prints or leaks secret values.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT / "backend" / "ml"))

from config import (  # noqa: E402
    MIN_EVAL_PER_CLASS,
    MIN_EVAL_PER_LANGUAGE,
    MIN_TRAIN_PER_CLASS,
    MIN_TRAIN_PER_LANGUAGE,
    SUPPORTED_LANGUAGES,
    get_ml_config,
    load_env_file,
)

VALID_RELEVANCE = (
    "RELEVANT_INCIDENT",
    "HISTORICAL_CASE",
    "POLICY_LEGAL",
    "GENERAL_ADVICE",
    "STATISTICS_REPORT",
    "UNRELATED",
    "INSUFFICIENT_INFO",
)


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def check_all_subsystems() -> Dict[str, Any]:
    load_env_file(REPO_ROOT)
    cfg = get_ml_config()
    registry_path = cfg.models_dir / "model_registry.json"
    registry: Dict[str, Any] = {}
    if registry_path.exists():
        try:
            registry = json.loads(registry_path.read_text(encoding="utf-8")).get("models", {})
        except Exception:
            registry = {}

    results: List[Dict[str, Any]] = []

    # 1. News data completeness
    ann_path = cfg.data_dir / "news_annotations.json"
    req_per_class = MIN_TRAIN_PER_CLASS + MIN_EVAL_PER_CLASS
    req_per_lang = MIN_TRAIN_PER_LANGUAGE + MIN_EVAL_PER_LANGUAGE
    class_counts: Counter = Counter()
    lang_counts: Counter = Counter()
    if ann_path.exists():
        try:
            items = json.loads(ann_path.read_text(encoding="utf-8"))
            for it in items:
                if it.get("isReviewed"):
                    class_counts[it.get("relevance", "")] += 1
                    lang_counts[it.get("language", "")] += 1
        except Exception:
            pass
    class_deficits = {c: max(0, req_per_class - class_counts[c]) for c in VALID_RELEVANCE if class_counts[c] < req_per_class}
    lang_deficits = {l: max(0, req_per_lang - lang_counts[l]) for l in SUPPORTED_LANGUAGES if lang_counts[l] < req_per_lang}
    news_data_ok = ann_path.exists() and not class_deficits and not lang_deficits
    indic_queue = cfg.data_dir / "exports" / "indic_review_queue.csv"
    results.append(
        {
            "id": 1,
            "subsystem": "News data completeness",
            "status": "PASS" if news_data_ok else "BLOCKED",
            "lifecycle_stages": {
                "dataset_downloaded": (cfg.data_dir / "exports" / "unreviewed_queue.csv").exists() or indic_queue.exists(),
                "dataset_validated": (cfg.data_dir / "external" / "news_corpora" / "corpora_manifest.json").exists(),
                "labels_reviewed": news_data_ok,
            },
            "required_path": str(cfg.data_dir / "exports" / "unreviewed_queue.csv"),
            "deficits": {"per_class_missing": class_deficits, "per_language_missing": lang_deficits},
            "resume_command": "python scripts/run_news_training_pipeline.py",
        }
    )

    # 2. News model artifact
    news_model_exists = cfg.news_model_path.exists()
    news_sha = _sha256(cfg.news_model_path) if news_model_exists else None
    results.append(
        {
            "id": 2,
            "subsystem": "News model artifact",
            "status": "PASS" if news_model_exists else "BLOCKED",
            "lifecycle_stages": {
                "model_trained": news_model_exists,
                "model_loaded": news_model_exists,
                "model_evaluated": False,
                "model_production_approved": False,
            },
            "required_path": str(cfg.news_model_path),
            "artifact_sha256": news_sha,
            "resume_command": "python scripts/run_news_training_pipeline.py",
        }
    )

    # 3. News worker infrastructure
    worker_py = cfg.ml_dir / "news_classifier" / "worker.py"
    worker_ts = REPO_ROOT / "src" / "lib" / "news-worker.server.ts"
    timeout_ms = int(os.getenv("NEWS_CLASSIFIER_TIMEOUT_MS", "3000"))
    worker_ok = worker_py.exists() and worker_ts.exists() and timeout_ms >= 1000
    results.append(
        {
            "id": 3,
            "subsystem": "News worker infrastructure",
            "status": "PASS" if worker_ok else "BLOCKED",
            "details": {"worker_py": worker_py.exists(), "worker_ts": worker_ts.exists(), "timeout_ms": timeout_ms},
            "resume_command": "node --experimental-strip-types scripts/benchmark-news-worker.mjs",
        }
    )

    # 4. YOLO weights
    plate_weights_ok = cfg.plate_model_path.exists()
    plate_sha = _sha256(cfg.plate_model_path) if plate_weights_ok else None
    expected_plate_sha = os.getenv("YOLO_WEIGHTS_SHA256", "").strip().lower()
    sha_match = (not expected_plate_sha) or (plate_sha == expected_plate_sha)
    plate_eval_report = cfg.models_dir / "plate_detector_eval.json"
    plate_ds_ready = (cfg.data_dir / "plate_datasets" / "yolo_plate_prepared" / "data.yaml").exists()
    results.append(
        {
            "id": 4,
            "subsystem": "YOLO weights",
            "status": "PASS" if (plate_weights_ok and sha_match) else "BLOCKED",
            "lifecycle_stages": {
                "dataset_downloaded": (cfg.data_dir / "plate_datasets" / "witvix_indian" / "annotations_coco.json").exists(),
                "dataset_validated": plate_ds_ready,
                "labels_reviewed": plate_ds_ready,
                "model_trained": plate_weights_ok,
                "model_loaded": plate_weights_ok and sha_match,
                "model_evaluated": plate_eval_report.exists(),
                "model_production_approved": False,
            },
            "required_path": str(cfg.plate_model_path),
            "env_vars": ["YOLO_WEIGHTS_PATH", "YOLO_WEIGHTS_SHA256"],
            "artifact_sha256": plate_sha,
            "resume_command": ".\\services\\plate_ocr\\.venv_plate_ocr\\Scripts\\python.exe services/plate_ocr/train_detector.py",
        }
    )

    # 5. OCR evaluation dataset
    eval_imgs = REPO_ROOT / "data" / "plate_eval" / "images"
    eval_lbls = REPO_ROOT / "data" / "plate_eval" / "labels.json"
    eval_ok = eval_imgs.exists() and eval_lbls.exists()
    results.append(
        {
            "id": 5,
            "subsystem": "OCR evaluation dataset",
            "status": "PASS" if eval_ok else "BLOCKED",
            "required_paths": [str(eval_imgs), str(eval_lbls)],
            "schema": '[{"image":"img1.jpg","bbox":[x1,y1,x2,y2],"plate_text":"WB06AB1234","capture_session":"s1"}]',
            "resume_command": ".\\.venv_plate_ocr\\Scripts\\python.exe services/plate_ocr/eval_benchmark.py",
        }
    )

    # 6. OCR service infrastructure
    plate_venv = REPO_ROOT / "services" / "plate_ocr" / ".venv_plate_ocr"
    plate_app = REPO_ROOT / "services" / "plate_ocr" / "app.py"
    anpr_weights = cfg.models_dir / "anpr_ocr" / "model.safetensors"
    ocr_key_set = bool(os.getenv("PLATE_OCR_API_KEY", "").strip())
    ocr_url_set = bool((os.getenv("PLATE_OCR_SERVICE_URL") or os.getenv("ML_PLATE_DETECTOR_URL") or "").strip())
    ocr_infra_ok = plate_app.exists() and plate_venv.exists() and anpr_weights.exists() and ocr_key_set and ocr_url_set
    results.append(
        {
            "id": 6,
            "subsystem": "OCR service infrastructure",
            "status": "PASS" if ocr_infra_ok else "BLOCKED",
            "details": {
                "app_py": plate_app.exists(),
                "isolated_venv_plate_ocr": plate_venv.exists(),
                "awiros_anpr_weights": anpr_weights.exists(),
                "PLATE_OCR_API_KEY": "SET" if ocr_key_set else "MISSING",
                "PLATE_OCR_SERVICE_URL": "SET" if ocr_url_set else "MISSING",
            },
            "resume_command": ".\\services\\plate_ocr\\setup_isolated_venv.ps1",
        }
    )

    # 7. Risk model integrity
    risk_entry = registry.get("safety_risk_ensemble", {})
    risk_exists = cfg.risk_model_path.exists()
    risk_sha = _sha256(cfg.risk_model_path) if risk_exists else None
    risk_sha_ok = bool(risk_sha and risk_sha == risk_entry.get("artifact_sha256"))
    results.append(
        {
            "id": 7,
            "subsystem": "Risk model integrity",
            "status": "PASS" if (risk_exists and risk_sha_ok) else "BLOCKED",
            "lifecycle_state": risk_entry.get("lifecycle_state", "UNREGISTERED"),
            "checksum_verified": risk_sha_ok,
            "resume_command": "python backend/ml/train.py",
        }
    )

    # 8. Risk real-world validation
    holdout_path = cfg.data_dir / "processed" / "real_world_risk_holdout.csv"
    holdout_report_path = cfg.data_dir / "processed" / "real_world_risk_export_report.json"
    holdout_ready = False
    holdout_deficits: Dict[str, Any] = {}
    if holdout_report_path.exists():
        try:
            rep = json.loads(holdout_report_path.read_text(encoding="utf-8"))
            holdout_ready = bool(rep.get("ready_for_promotion_eval"))
            holdout_deficits = rep.get("deficits", {})
        except Exception:
            holdout_ready = False
    results.append(
        {
            "id": 8,
            "subsystem": "Risk real-world validation",
            "status": "PASS" if (holdout_path.exists() and holdout_ready) else "BLOCKED",
            "lifecycle_stages": {
                "dataset_downloaded": holdout_path.exists(),
                "dataset_validated": holdout_report_path.exists(),
                "labels_reviewed": holdout_ready,
                "model_trained": risk_exists,
                "model_loaded": risk_sha_ok,
                "model_evaluated": holdout_ready,
                "model_production_approved": risk_entry.get("lifecycle_state") == "PRODUCTION_APPROVED",
            },
            "required_path": str(holdout_path),
            "required_support": {"Critical": 25, "High": 20, "Moderate": 20, "Low": 20},
            "deficits": holdout_deficits,
            "resume_command": "python scripts/promote_risk_model.py --holdout-csv backend/data/processed/real_world_risk_holdout.csv --reviewer <id> --approver <id>",
        }
    )

    # 9. Risk production approval
    prod_approved = (
        risk_entry.get("lifecycle_state") == "PRODUCTION_APPROVED"
        and bool(risk_entry.get("real_world_validated"))
        and bool(risk_entry.get("approval_identity"))
    )
    results.append(
        {
            "id": 9,
            "subsystem": "Risk production approval",
            "status": "PASS" if prod_approved else "BLOCKED",
            "lifecycle_state": risk_entry.get("lifecycle_state", "UNREGISTERED"),
            "resume_command": "python scripts/promote_risk_model.py --holdout-csv backend/data/processed/real_world_risk_holdout.csv --reviewer <id> --approver <id>",
        }
    )

    # 10. Firebase Admin credentials
    sa_raw = os.getenv("FIREBASE_SERVICE_ACCOUNT_KEY", "").strip()
    fb_email = os.getenv("FIREBASE_CLIENT_EMAIL", "").strip()
    fb_key = os.getenv("FIREBASE_PRIVATE_KEY", "").strip()
    fb_ok = False
    if sa_raw:
        fb_ok = sa_raw.startswith("{") or len(sa_raw) > 64
    elif fb_email and fb_key:
        fb_ok = ("@" in fb_email) and ("BEGIN PRIVATE KEY" in fb_key)
    results.append(
        {
            "id": 10,
            "subsystem": "Firebase Admin credentials",
            "status": "PASS" if fb_ok else "BLOCKED",
            "env_vars": ["FIREBASE_SERVICE_ACCOUNT_KEY (or FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY)"],
            "resume_command": "Set FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in .env",
        }
    )

    passed = sum(1 for r in results if r["status"] == "PASS")
    blocked = len(results) - passed
    return {"total": len(results), "passed": passed, "blocked": blocked, "subsystems": results}


def main() -> int:
    parser = argparse.ArgumentParser(description="Central ML Deployment Readiness Gate")
    parser.add_argument("--all", action="store_true", help="Inspect all 10 subsystems")
    parser.add_argument("--json", action="store_true", help="Output machine-readable JSON")
    args = parser.parse_args()

    report = check_all_subsystems()
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(f"=== SHEield AI ML Readiness Gate ({report['passed']}/{report['total']} PASS, {report['blocked']} BLOCKED) ===")
        for sub in report["subsystems"]:
            print(f"[{sub['status']}] {sub['id']}. {sub['subsystem']}")
            if sub["status"] == "BLOCKED":
                if "deficits" in sub:
                    print(f"    Deficits: {sub['deficits']}")
                if "required_path" in sub:
                    print(f"    Required: {sub['required_path']}")
                if "env_vars" in sub:
                    print(f"    Env Vars: {', '.join(sub['env_vars'])}")
                print(f"    Resume:   {sub['resume_command']}")
    return 0 if report["blocked"] == 0 else 2


if __name__ == "__main__":
    sys.exit(main())

"""
Decoupled 2-Stage Benchmark Harness for Pipeline B (Plate Detection vs. OCR).

Expected dataset layout:
  data/plate_eval/images/<filename>.jpg
  data/plate_eval/labels.json -> [{"image": "img1.jpg", "bbox": [x1,y1,x2,y2], "plate_text": "WB06AB1234"}]

Never conflates object detection mAP with OCR text recognition accuracy.
"""

from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path
from typing import Any, Dict, List

import numpy as np

from config import REPO_ROOT, get_plate_ocr_config


def levenshtein_distance(a: str, b: str) -> int:
    if len(a) < len(b):
        return levenshtein_distance(b, a)
    if len(b) == 0:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a):
        curr = [i + 1]
        for j, cb in enumerate(b):
            curr.append(min(prev[j + 1] + 1, curr[j] + 1, prev[j] + (ca != cb)))
        prev = curr
    return prev[-1]


def compute_cer(pred: str, gt: str) -> float:
    if not gt:
        return 0.0 if not pred else 1.0
    return min(1.0, levenshtein_distance(pred, gt) / len(gt))


def compute_iou(box_a: List[int], box_b: List[int]) -> float:
    x1 = max(box_a[0], box_b[0])
    y1 = max(box_a[1], box_b[1])
    x2 = min(box_a[2], box_b[2])
    y2 = min(box_a[3], box_b[3])
    inter = max(0, x2 - x1) * max(0, y2 - y1)
    area_a = max(0, box_a[2] - box_a[0]) * max(0, box_a[3] - box_a[1])
    area_b = max(0, box_b[2] - box_b[0]) * max(0, box_b[3] - box_b[1])
    union = area_a + area_b - inter
    return inter / union if union > 0 else 0.0


def main() -> int:
    cfg = get_plate_ocr_config()
    parser = argparse.ArgumentParser(description="Decoupled Detection & OCR Benchmark")
    parser.add_argument("--images-dir", type=Path, default=REPO_ROOT / "data" / "plate_eval" / "images")
    parser.add_argument("--labels-file", type=Path, default=REPO_ROOT / "data" / "plate_eval" / "labels.json")
    parser.add_argument("--data-yaml", type=Path, default=None, help="Optional YOLO data.yaml for mAP@50-95")
    args = parser.parse_args()

    historical_ref = {
        "provenance": "HISTORICAL_EXTERNAL_REFERENCE",
        "source": "backend/ml/plate_detector/experiments/colab_eval_summary.json",
        "num_images": 802,
        "map50": 0.9741,
        "note": "Historical Colab reference only; does not prove OCR text accuracy or local reproducibility.",
    }

    if not cfg.yolo_weights_path.exists():
        print(
            json.dumps(
                {
                    "status": "BLOCKED_MISSING_WEIGHTS",
                    "yolo_weights_path": str(cfg.yolo_weights_path),
                    "historical_reference": historical_ref,
                },
                indent=2,
            )
        )
        return 2

    if not args.labels_file.exists() or not args.images_dir.exists():
        print(
            json.dumps(
                {
                    "status": "BLOCKED_MISSING_EVAL_DATASET",
                    "expected_images_dir": str(args.images_dir),
                    "expected_labels_file": str(args.labels_file),
                    "historical_reference": historical_ref,
                },
                indent=2,
            )
        )
        return 2

    from pipeline import get_detector, predict_plates

    labels = json.loads(args.labels_file.read_text(encoding="utf-8"))
    if not labels:
        raise ValueError("labels.json is empty")

    # Group leakage check across capture sessions / vehicle IDs if split metadata exists
    session_splits: Dict[str, set[str]] = {}
    for row in labels:
        sess = str(row.get("capture_session") or row.get("vehicle_id") or "")
        split = str(row.get("split") or "eval")
        if sess:
            session_splits.setdefault(sess, set()).add(split)
    leaking_sessions = [s for s, sp in session_splits.items() if len(sp) > 1]
    if leaking_sessions:
        raise ValueError(f"Capture session leakage across splits: {leaking_sessions[:5]}")

    # Stage 1: Detection mAP if YOLO data.yaml provided
    det_metrics: Dict[str, Any] = {"mAP50": None, "mAP50_95": None, "precision": None, "recall": None}
    if args.data_yaml and args.data_yaml.exists():
        val_res = get_detector().val(data=str(args.data_yaml), split="test", verbose=False)
        det_metrics = {
            "mAP50": round(float(val_res.box.map50), 4),
            "mAP50_95": round(float(val_res.box.map), 4),
            "precision": round(float(val_res.box.mp), 4),
            "recall": round(float(val_res.box.mr), 4),
        }

    # Stage 2: End-to-End & OCR Evaluation
    latencies: List[float] = []
    det_tp = 0
    exact_matches = 0
    cers: List[float] = []
    sims: List[float] = []

    for row in labels:
        img_path = args.images_dir / row["image"]
        t0 = time.perf_counter()
        out = predict_plates(img_path)
        latencies.append((time.perf_counter() - t0) * 1000.0)

        primary = out.get("primary_plate")
        gt_box = row.get("bbox")
        if primary and gt_box and compute_iou(primary["bbox"], gt_box) >= 0.5:
            det_tp += 1

        gt_text = str(row.get("plate_text", "")).upper().strip()
        pred_text = str(primary["plate_text"]).upper().strip() if primary else ""
        if pred_text == gt_text and gt_text:
            exact_matches += 1
        cer = compute_cer(pred_text, gt_text)
        cers.append(cer)
        sims.append(1.0 - cer)

    n = len(labels)
    report = {
        "status": "COMPLETED",
        "sample_count": n,
        "stage_1_object_detection": {
            **det_metrics,
            "iou_0_5_recall": round(det_tp / n, 4),
            "latency_p50_ms": round(float(np.percentile(latencies, 50)), 2),
            "latency_p95_ms": round(float(np.percentile(latencies, 95)), 2),
        },
        "stage_2_ocr_text_recognition": {
            "exact_string_match_accuracy_pct": round((exact_matches / n) * 100.0, 2),
            "mean_character_error_rate": round(float(np.mean(cers)), 4),
            "normalized_levenshtein_similarity": round(float(np.mean(sims)), 4),
        },
        "historical_reference": historical_ref,
    }
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())

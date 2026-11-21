"""
SHEield AI - Number Plate Detection & OCR Benchmark Suite
Reproducible validation evaluation for fine-tuned YOLO11n + PaddleOCR pipeline.
Maintains strict separation between model predictions and manually verified ground truth labels.
Computes Exact Match Rate and Character Error Rate (CER) upon manual label verification.
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import random
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

# Set isolated cache directories before importing ML libraries
os.environ.setdefault("MPLCONFIGDIR", "/tmp/matplotlib")
os.environ.setdefault("YOLO_CONFIG_DIR", "/tmp/Ultralytics")
os.environ.setdefault("PADDLE_HOME", "/tmp/paddle")
os.environ.setdefault("PADDLE_PDX_CACHE_HOME", "/tmp/paddlex")
os.environ.setdefault("PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK", "True")

import numpy as np

# Ensure project root is in sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

# Import pipeline components
from backend.ml.plate_detector.pipeline import process_plate_detection_pipeline


def levenshtein_distance(s1: str, s2: str) -> int:
    """Compute standard Levenshtein edit distance between two strings."""
    if len(s1) < len(s2):
        return levenshtein_distance(s2, s1)
    if len(s2) == 0:
        return len(s1)

    previous_row = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        current_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = previous_row[j + 1] + 1
            deletions = current_row[j] + 1
            substitutions = previous_row[j] + (c1 != c2)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row

    return previous_row[-1]


def compute_cer(predicted: str, target: str) -> float:
    """Compute Character Error Rate: Edit Distance / max(len(target), 1)."""
    p = predicted.replace(" ", "").upper()
    t = target.replace(" ", "").upper()
    if not t and not p:
        return 0.0
    if not t:
        return 1.0
    dist = levenshtein_distance(p, t)
    return min(1.0, dist / len(t))


def collect_validation_images(val_dir: Path, sample_size: int = 50, seed: int = 42) -> List[Path]:
    """Collect a deterministic, reproducible sample of validation images."""
    if not val_dir.exists():
        raise FileNotFoundError(f"Validation images directory not found: {val_dir}")

    all_images = sorted([p for p in val_dir.glob("*.jpg") if p.is_file()])
    if not all_images:
        all_images = sorted([p for p in val_dir.glob("*.*") if p.suffix.lower() in (".jpg", ".jpeg", ".png")])

    if len(all_images) == 0:
        raise ValueError(f"No image files found in {val_dir}")

    rng = random.Random(seed)
    sampled = rng.sample(all_images, min(sample_size, len(all_images)))
    return sorted(sampled)


def run_benchmark(
    val_dir: Path,
    output_csv_path: Path,
    sample_size: int = 50,
    seed: int = 42,
    ground_truth_csv_path: Optional[Path] = None,
) -> Dict[str, Any]:
    """
    Run pipeline inference on reproducible validation sample, save predictions and
    ground-truth audit template, and evaluate metrics if ground-truth CSV is supplied.
    """
    sampled_images = collect_validation_images(val_dir, sample_size=sample_size, seed=seed)
    print(f"[Benchmark] Collected {len(sampled_images)} reproducible validation images (seed={seed}).")

    # Load ground truth if supplied
    ground_truth_map: Dict[str, Dict[str, Any]] = {}
    if ground_truth_csv_path and ground_truth_csv_path.exists():
        with open(ground_truth_csv_path, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                img_name = row.get("image_filename", "").strip()
                if img_name:
                    ground_truth_map[img_name] = row

    rows: List[Dict[str, Any]] = []
    readable_eval_count = 0
    exact_matches = 0
    total_cer = 0.0
    excluded_count = 0

    for idx, img_path in enumerate(sampled_images, 1):
        filename = img_path.name
        print(f"[{idx}/{len(sampled_images)}] Processing {filename}...")

        try:
            res = process_plate_detection_pipeline(img_path, conf_threshold=0.25)
            total_detected = res.get("total_plates_detected", 0)
            status = res.get("status", "UNKNOWN")
            primary = res.get("primary_plate") or {}

            det_conf = primary.get("detection_confidence", 0.0)
            ocr_conf = primary.get("ocr_confidence", 0.0)
            raw_ocr = primary.get("raw_text", "")
            norm_reg = primary.get("normalized_registration", "")
            format_type = primary.get("format_type", "UNCERTAIN")
            is_valid_fmt = primary.get("is_valid_format", False)
            pipeline_readable = primary.get("readable", False)
            bbox_str = str(primary.get("bbox", []))

        except Exception as e:
            total_detected = 0
            status = "ERROR"
            det_conf = 0.0
            ocr_conf = 0.0
            raw_ocr = ""
            norm_reg = ""
            format_type = "ERROR"
            is_valid_fmt = False
            pipeline_readable = False
            bbox_str = "[]"

        # Check for ground truth label
        gt = ground_truth_map.get(filename, {})
        gt_reg = gt.get("ground_truth_registration", "").strip()
        gt_readable = gt.get("ground_truth_is_readable", "").strip().upper()
        exclusion_reason = gt.get("exclusion_reason", "").strip()
        reviewer_notes = gt.get("manual_reviewer_notes", "").strip()

        exact_match_val = ""
        cer_val = ""

        if gt_readable == "EXCLUDE":
            excluded_count += 1
        elif gt_readable in ("YES", "TRUE", "READABLE") and gt_reg:
            readable_eval_count += 1
            is_match = (norm_reg.replace(" ", "").upper() == gt_reg.replace(" ", "").upper())
            cer = compute_cer(norm_reg, gt_reg)
            exact_match_val = "1" if is_match else "0"
            cer_val = f"{cer:.4f}"
            if is_match:
                exact_matches += 1
            total_cer += cer

        row = {
            "sample_index": idx,
            "image_filename": filename,
            "pipeline_status": status,
            "total_plates_detected": total_detected,
            "detection_confidence": f"{det_conf:.4f}",
            "ocr_confidence": f"{ocr_conf:.4f}",
            "raw_ocr_text": raw_ocr,
            "predicted_registration": norm_reg,
            "format_type": format_type,
            "is_valid_format": "TRUE" if is_valid_fmt else "FALSE",
            "pipeline_readable": "TRUE" if pipeline_readable else "FALSE",
            "bbox": bbox_str,
            # Ground truth fields (kept separate from predictions)
            "ground_truth_registration": gt_reg,
            "ground_truth_is_readable": gt_readable,
            "exclusion_reason": exclusion_reason,
            "exact_match": exact_match_val,
            "character_error_rate": cer_val,
            "manual_reviewer_notes": reviewer_notes,
        }
        rows.append(row)

    output_csv_path.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "sample_index",
        "image_filename",
        "pipeline_status",
        "total_plates_detected",
        "detection_confidence",
        "ocr_confidence",
        "raw_ocr_text",
        "predicted_registration",
        "format_type",
        "is_valid_format",
        "pipeline_readable",
        "bbox",
        "ground_truth_registration",
        "ground_truth_is_readable",
        "exclusion_reason",
        "exact_match",
        "character_error_rate",
        "manual_reviewer_notes",
    ]

    with open(output_csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    print(f"[Benchmark] Written predictions and ground truth template to: {output_csv_path}")

    summary = {
        "total_sampled": len(sampled_images),
        "random_seed": seed,
        "validation_dir": str(val_dir),
        "ground_truth_reviewed": bool(readable_eval_count > 0 or excluded_count > 0),
        "reviewed_readable_count": readable_eval_count,
        "reviewed_excluded_count": excluded_count,
        "exact_match_rate_percent": round((exact_matches / readable_eval_count * 100), 2) if readable_eval_count > 0 else None,
        "mean_character_error_rate": round(total_cer / readable_eval_count, 4) if readable_eval_count > 0 else None,
        "csv_path": str(output_csv_path),
    }

    summary_json_path = output_csv_path.with_suffix(".json")
    with open(summary_json_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    return summary


def main():
    parser = argparse.ArgumentParser(description="SHEield AI Number Plate OCR Benchmark")
    parser.add_argument(
        "--val-dir",
        type=str,
        default="datasets/number_plates_grouped/images/valid",
        help="Path to grouped validation images",
    )
    parser.add_argument(
        "--output",
        type=str,
        default="backend/ml/plate_detector/experiments/ocr_validation_sample_benchmark.csv",
        help="Path to output predictions & review template CSV",
    )
    parser.add_argument(
        "--sample-size",
        type=int,
        default=25,
        help="Number of reproducible validation images to sample",
    )
    parser.add_argument(
        "--seed",
        type=int,
        default=42,
        help="Deterministic random seed",
    )
    parser.add_argument(
        "--ground-truth",
        type=str,
        default=None,
        help="Optional path to reviewed ground-truth labels CSV",
    )

    args = parser.parse_args()
    summary = run_benchmark(
        val_dir=Path(args.val_dir),
        output_csv_path=Path(args.output),
        sample_size=args.sample_size,
        seed=args.seed,
        ground_truth_csv_path=Path(args.ground_truth) if args.ground_truth else None,
    )
    print("\nBenchmark Summary:")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()

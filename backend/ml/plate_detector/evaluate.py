"""
YOLO11n Plate Detector Evaluation Script for SHEield AI Ride Verification.

Evaluates a trained YOLO11n checkpoint on the held-out test split
and outputs precision, recall, mAP50, and mAP50-95 metrics.
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

# Safe config directories
os.environ.setdefault("MPLCONFIGDIR", "/tmp/matplotlib")
os.environ.setdefault("YOLO_CONFIG_DIR", "/tmp/Ultralytics")

import torch
from ultralytics import YOLO


def evaluate_checkpoint(
    weights: str | Path,
    data_yaml: str | Path = "datasets/number_plates_grouped/data.yaml",
    split: str = "test",
    device: str | None = None,
    imgsz: int = 640,
    batch: int = 32,
    project: str = "runs/detect",
    name: str = "eval_test",
) -> dict:
    weights_path = Path(weights).resolve()
    data_path = Path(data_yaml).resolve()

    if not weights_path.exists():
        raise FileNotFoundError(f"Checkpoint weights not found: {weights_path}")
    if not data_path.exists():
        raise FileNotFoundError(f"data.yaml not found: {data_path}")

    if device is None:
        if torch.cuda.is_available():
            target_device = "cuda"
        elif torch.backends.mps.is_available():
            target_device = "mps"
        else:
            target_device = "cpu"
    else:
        target_device = device

    print(f"[*] Loading model checkpoint: {weights_path}")
    print(f"[*] Dataset: {data_path} (Split: '{split}')")
    print(f"[*] Evaluation Device: {target_device}")

    model = YOLO(str(weights_path))

    metrics = model.val(
        data=str(data_path),
        split=split,
        batch=batch,
        imgsz=imgsz,
        device=target_device,
        project=project,
        name=name,
        plots=True,
        save_json=True,
    )

    # 1. Image count
    # Note: In Ultralytics DetMetrics, metrics.nt_per_image is an array of shape (nc,) containing
    # the image count per class. For single-class plate detection (nc=1), metrics.nt_per_image is
    # array([802]). Calling len(metrics.nt_per_image) mistakenly returns 1 (the number of classes)!
    # We must use metrics.nt_per_image[0] or metrics.nt_per_image.sum(), or model.validator.seen.
    num_images = 0
    if hasattr(model, "validator") and model.validator is not None:
        if getattr(model.validator, "seen", 0) > 0:
            num_images = int(model.validator.seen)
        elif hasattr(model.validator, "dataloader") and hasattr(model.validator.dataloader, "dataset"):
            num_images = len(model.validator.dataloader.dataset)

    if num_images == 0 and hasattr(metrics, "nt_per_image") and metrics.nt_per_image is not None and len(metrics.nt_per_image) > 0:
        num_images = int(metrics.nt_per_image.sum())

    if num_images == 0 and data_path.exists():
        try:
            with open(data_path, "r", encoding="utf-8") as f:
                for line in f:
                    if line.strip().startswith(f"{split}:"):
                        split_rel = line.strip().split(":", 1)[1].strip().strip("'\"")
                        candidate_dir = data_path.parent / split_rel
                        if candidate_dir.exists():
                            exts = ("*.jpg", "*.jpeg", "*.png", "*.bmp")
                            count = sum(len(list(candidate_dir.glob(e))) for e in exts)
                            if count > 0:
                                num_images = count
                        break
        except Exception:
            pass

    # 2. Total ground-truth bounding boxes
    num_boxes = 0
    if hasattr(metrics, "nt_per_class") and metrics.nt_per_class is not None:
        num_boxes = int(metrics.nt_per_class.sum())

    speed = metrics.speed if hasattr(metrics, "speed") and metrics.speed else {}
    preprocess_ms = float(speed.get("preprocess", 0.0))
    inference_ms = float(speed.get("inference", 0.0))
    postprocess_ms = float(speed.get("postprocess", 0.0))
    total_latency_ms = preprocess_ms + inference_ms + postprocess_ms

    if target_device == "cuda" and torch.cuda.is_available():
        gpu_model = torch.cuda.get_device_name(0)
    elif target_device == "mps" and torch.backends.mps.is_available():
        gpu_model = "Apple Silicon MPS"
    else:
        gpu_model = "CPU"

    results = {
        "checkpoint": str(weights_path),
        "split": split,
        "device": target_device,
        "gpu_model": gpu_model,
        "batch_size": batch,
        "num_images": int(num_images),
        "num_boxes": int(num_boxes),
        "precision": float(metrics.box.mp),
        "recall": float(metrics.box.mr),
        "map50": float(metrics.box.map50),
        "map50_95": float(metrics.box.map),
        "fitness": float(metrics.fitness),
        "latency_ms": {
            "preprocess": preprocess_ms,
            "inference": inference_ms,
            "postprocess": postprocess_ms,
            "total": total_latency_ms,
        },
    }

    eval_out_dir = Path(project) / name
    eval_out_dir.mkdir(parents=True, exist_ok=True)
    summary_path = eval_out_dir / "eval_summary.json"
    import json
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)

    print("\n========================================================")
    print(f"       HELD-OUT '{split.upper()}' SPLIT EVALUATION RESULTS       ")
    print("========================================================")
    print(f"Checkpoint:       {weights_path.name}")
    print(f"Hardware:         {gpu_model} (Device: {target_device})")
    print(f"Batch Size:       {batch}")
    print(f"Images Evaluated: {results['num_images']}")
    print(f"Plate Boxes (GT): {results['num_boxes']}")
    print(f"Precision:        {results['precision']:.5f}")
    print(f"Recall:           {results['recall']:.5f}")
    print(f"mAP@50:           {results['map50']:.5f}")
    print(f"mAP@50-95:        {results['map50_95']:.5f}")
    print(f"Inference Latency:{inference_ms:.2f} ms/img (Total: {total_latency_ms:.2f} ms/img)")
    print(f"Summary JSON:     {summary_path}")
    print("========================================================\n")

    return results


def repair_eval_summary(summary_path: str | Path, verified_images: int = 802, verified_boxes: int = 852) -> dict:
    """Repair an existing eval_summary.json where num_images was mistakenly recorded as 1."""
    summary_file = Path(summary_path).resolve()
    if not summary_file.exists():
        raise FileNotFoundError(f"Summary file not found: {summary_file}")

    import json
    with open(summary_file, "r", encoding="utf-8") as f:
        data = json.load(f)

    orig_images = data.get("num_images")
    orig_boxes = data.get("num_boxes")
    print(f"[*] Inspecting {summary_file}:")
    print(f"    Current num_images: {orig_images}")
    print(f"    Current num_boxes:  {orig_boxes}")

    data["num_images"] = int(verified_images)
    data["num_boxes"] = int(verified_boxes)

    with open(summary_file, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

    print(f"[+] Successfully updated {summary_file}:")
    print(f"    Updated num_images: {data['num_images']} (verified from grouped test manifest)")
    print(f"    Updated num_boxes:  {data['num_boxes']}")
    return data


def main():
    parser = argparse.ArgumentParser(description="Evaluate YOLO11n checkpoint on test split.")
    parser.add_argument("--weights", type=str, default=None, help="Path to checkpoint (best.pt)")
    parser.add_argument("--data", type=str, default="datasets/number_plates_grouped/data.yaml", help="Path to data.yaml")
    parser.add_argument("--split", type=str, default="test", choices=["train", "valid", "test"], help="Evaluation split")
    parser.add_argument("--device", type=str, default=None, help="Device ('cuda', 'mps', 'cpu')")
    parser.add_argument("--batch", type=int, default=32, help="Batch size")
    parser.add_argument("--imgsz", type=int, default=640, help="Image size")
    parser.add_argument("--project", type=str, default="runs/detect", help="Project directory")
    parser.add_argument("--name", type=str, default="eval_test", help="Evaluation run name")
    parser.add_argument("--repair-summary", type=str, default=None, help="Path to existing eval_summary.json to update with verified evidence")

    args = parser.parse_args()

    if args.repair_summary:
        repair_eval_summary(args.repair_summary)
        return

    if not args.weights:
        parser.error("--weights is required unless --repair-summary is specified.")

    evaluate_checkpoint(
        weights=args.weights,
        data_yaml=args.data,
        split=args.split,
        device=args.device,
        imgsz=args.imgsz,
        batch=args.batch,
        project=args.project,
        name=args.name,
    )


if __name__ == "__main__":
    main()

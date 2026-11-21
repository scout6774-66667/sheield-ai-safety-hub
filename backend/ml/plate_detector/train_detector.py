"""
YOLO11n Plate Detector Training Script for SHEield AI Ride Verification.

Trains or smoke-tests a YOLO11n model for Number Plate detection
using the converted dataset and data.yaml configuration.
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

# Set safe config directories before importing ultralytics / matplotlib
os.environ.setdefault("MPLCONFIGDIR", "/tmp/matplotlib")
os.environ.setdefault("YOLO_CONFIG_DIR", "/tmp/Ultralytics")

import torch
from ultralytics import YOLO


def select_best_device(requested_device: str | None = None) -> str:
    """Select CUDA, MPS, or CPU based on hardware availability and stability."""
    if requested_device:
        return requested_device

    if torch.cuda.is_available():
        return "cuda"
    # Note: On macOS Darwin, PyTorch 2.8.0 MPS autograd can hang in YOLO loss backward loop;
    # CPU with optimized NEON kernels is rock-solid and stable.
    return "cpu"


def run_training(
    data_yaml: str | Path = "datasets/number_plates/data.yaml",
    model_weights: str = "yolo11n.pt",
    epochs: int = 1,
    imgsz: int = 640,
    batch: int = 16,
    device: str | None = None,
    project: str = "runs/detect",
    name: str = "plate_detector_smoke",
    fraction: float = 1.0,
    workers: int = 0,
    exist_ok: bool = True,
    resume: bool = False,
) -> dict:
    data_yaml_path = Path(data_yaml).resolve()
    if not data_yaml_path.exists():
        raise FileNotFoundError(f"data.yaml not found at: {data_yaml_path}")

    # Set safe config directories
    os.environ.setdefault("MPLCONFIGDIR", "/tmp/matplotlib")
    os.environ.setdefault("YOLO_CONFIG_DIR", "/tmp/Ultralytics")

    target_device = select_best_device(device)
    abs_project = str(Path(project).resolve())

    if resume:
        ckpt_candidate = Path(abs_project) / name / "weights" / "last.pt"
        if not ckpt_candidate.exists():
            # Also check if model_weights is directly a last.pt path
            if Path(model_weights).exists() and Path(model_weights).name == "last.pt":
                ckpt_candidate = Path(model_weights)
            else:
                raise FileNotFoundError(f"Cannot resume: {ckpt_candidate} does not exist.")

        # Check if already completed
        results_csv = Path(abs_project) / name / "results.csv"
        if results_csv.exists():
            try:
                import pandas as pd
                df = pd.read_csv(results_csv)
                if len(df) >= epochs:
                    print(f"[+] Run '{name}' has already completed all {len(df)}/{epochs} epochs.")
                    print(f"[+] Best checkpoint is ready: {Path(abs_project) / name / 'weights' / 'best.pt'}")
                    print(f"[+] You can proceed directly to evaluation!")
                    return {
                        "save_dir": str(Path(abs_project) / name),
                        "results": None,
                        "device": target_device,
                        "completed": True,
                    }
            except Exception:
                pass

        print(f"[*] Resuming training from checkpoint: {ckpt_candidate}")
        model = YOLO(str(ckpt_candidate))
        results = model.train(resume=True, device=target_device)
    else:
        print(f"[*] Loading base model: {model_weights}")
        print(f"[*] Dataset config: {data_yaml_path}")
        print(f"[*] Target device: {target_device}")
        print(f"[*] Epochs: {epochs}, Batch size: {batch}, Image size: {imgsz}, Fraction: {fraction}")

        model = YOLO(model_weights)
        train_args = {
            "data": str(data_yaml_path),
            "epochs": epochs,
            "imgsz": imgsz,
            "batch": batch,
            "device": target_device,
            "project": abs_project,
            "name": name,
            "fraction": fraction,
            "workers": workers,
            "exist_ok": exist_ok,
            "verbose": True,
            "val": True,  # Validate on valid split after epoch
            "save": True,
            "plots": True,
        }

        print(f"[*] Launching training run...")
        results = model.train(**train_args)

    save_dir = Path(model.trainer.save_dir if hasattr(model, "trainer") and model.trainer else f"{project}/{name}")
    print(f"[+] Training completed successfully!")
    print(f"[+] Run artifacts saved to: {save_dir}")

    return {
        "save_dir": str(save_dir),
        "results": results,
        "device": target_device,
    }


def main():
    parser = argparse.ArgumentParser(description="Train YOLO11n for SHEield AI plate detection.")
    parser.add_argument("--data", type=str, default="datasets/number_plates/data.yaml", help="Path to data.yaml")
    parser.add_argument("--model", type=str, default="yolo11n.pt", help="Base model weights or architecture")
    parser.add_argument("--epochs", type=int, default=1, help="Number of training epochs")
    parser.add_argument("--batch", type=int, default=32, help="Batch size")
    parser.add_argument("--imgsz", type=int, default=640, help="Input image size")
    parser.add_argument("--device", type=str, default=None, help="Device ('mps', 'cuda', 'cpu')")
    parser.add_argument("--project", type=str, default="runs/detect", help="Project directory")
    parser.add_argument("--name", type=str, default="plate_detector_smoke", help="Run experiment name")
    parser.add_argument("--fraction", type=float, default=1.0, help="Fraction of dataset to use (1.0 = full)")
    parser.add_argument("--workers", type=int, default=2, help="DataLoader workers")
    parser.add_argument("--resume", action="store_true", help="Resume training from weights/last.pt in project/name")

    args = parser.parse_args()

    run_training(
        data_yaml=args.data,
        model_weights=args.model,
        epochs=args.epochs,
        imgsz=args.imgsz,
        batch=args.batch,
        device=args.device,
        project=args.project,
        name=args.name,
        fraction=args.fraction,
        workers=args.workers,
        resume=args.resume,
    )


if __name__ == "__main__":
    main()

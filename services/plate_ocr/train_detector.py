"""Train a genuine 1-class (license_plate) YOLO11n detector with hash-deduplicated splits."""

from __future__ import annotations

import argparse
import hashlib
import json
import random
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import cv2
import numpy as np
import yaml


def repo_root() -> Path:
    return Path(__file__).resolve().parents[2]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def dhash_image(img_path: Path) -> Optional[str]:
    img = cv2.imread(str(img_path), cv2.IMREAD_GRAYSCALE)
    if img is None:
        return None
    resized = cv2.resize(img, (9, 8), interpolation=cv2.INTER_AREA)
    diff = resized[:, 1:] > resized[:, :-1]
    bits = "".join("1" if b else "0" for b in diff.flatten())
    return f"{int(bits, 2):016x}"


def prepare_witvix_yolo_dataset(
    source_dir: Path,
    out_dir: Path,
    seed: int = 42,
) -> Dict[str, object]:
    """Convert witvix COCO annotations to deduplicated 1-class YOLO train/val/test splits."""
    coco_path = source_dir / "annotations_coco.json"
    if not coco_path.is_file():
        raise FileNotFoundError(f"Missing COCO annotations: {coco_path}")

    coco = json.loads(coco_path.read_text(encoding="utf-8"))
    images_by_id = {int(im["id"]): im for im in coco.get("images", [])}
    anns_by_img: Dict[int, List[dict]] = {}
    for ann in coco.get("annotations", []):
        anns_by_img.setdefault(int(ann["image_id"]), []).append(ann)

    seen_sha: set[str] = set()
    seen_dhash: set[str] = set()
    valid_items: List[Tuple[Path, List[Tuple[float, float, float, float]]]] = []
    skipped_missing = 0
    skipped_dup = 0
    skipped_invalid_bbox = 0

    for img_id, im in images_by_id.items():
        rel_name = str(im.get("file_name", ""))
        img_path = source_dir / rel_name
        if not img_path.is_file():
            img_path = source_dir / "images" / Path(rel_name).name
        if not img_path.is_file():
            skipped_missing += 1
            continue

        file_sha = sha256_file(img_path)
        dh = dhash_image(img_path)
        if dh is None:
            skipped_missing += 1
            continue
        if file_sha in seen_sha or dh in seen_dhash:
            skipped_dup += 1
            continue

        w = float(im.get("width") or 0)
        h = float(im.get("height") or 0)
        if w <= 0 or h <= 0:
            loaded = cv2.imread(str(img_path))
            if loaded is None:
                skipped_missing += 1
                continue
            h, w = loaded.shape[:2]

        yolo_boxes: List[Tuple[float, float, float, float]] = []
        for ann in anns_by_img.get(img_id, []):
            bbox = ann.get("bbox", [])
            if len(bbox) != 4:
                skipped_invalid_bbox += 1
                continue
            bx, by, bw, bh = [float(v) for v in bbox]
            if bw <= 1.0 or bh <= 1.0:
                skipped_invalid_bbox += 1
                continue
            x1 = max(0.0, bx)
            y1 = max(0.0, by)
            x2 = min(w, bx + bw)
            y2 = min(h, by + bh)
            if x2 <= x1 or y2 <= y1:
                skipped_invalid_bbox += 1
                continue
            cx = ((x1 + x2) / 2.0) / w
            cy = ((y1 + y2) / 2.0) / h
            nw = (x2 - x1) / w
            nh = (y2 - y1) / h
            if 0.0 < cx < 1.0 and 0.0 < cy < 1.0 and 0.0 < nw <= 1.0 and 0.0 < nh <= 1.0:
                yolo_boxes.append((cx, cy, nw, nh))
            else:
                skipped_invalid_bbox += 1

        if not yolo_boxes:
            continue

        seen_sha.add(file_sha)
        seen_dhash.add(dh)
        valid_items.append((img_path, yolo_boxes))

    rng = random.Random(seed)
    rng.shuffle(valid_items)
    n = len(valid_items)
    n_train = int(n * 0.75)
    n_val = int(n * 0.125)
    splits = {
        "train": valid_items[:n_train],
        "val": valid_items[n_train : n_train + n_val],
        "test": valid_items[n_train + n_val :],
    }

    if out_dir.exists():
        shutil.rmtree(out_dir)
    for split_name, items in splits.items():
        img_dir = out_dir / split_name / "images"
        lbl_dir = out_dir / split_name / "labels"
        img_dir.mkdir(parents=True, exist_ok=True)
        lbl_dir.mkdir(parents=True, exist_ok=True)
        for src_img, boxes in items:
            dst_img = img_dir / src_img.name
            shutil.copy2(src_img, dst_img)
            lbl_lines = [f"0 {cx:.6f} {cy:.6f} {nw:.6f} {nh:.6f}" for cx, cy, nw, nh in boxes]
            (lbl_dir / f"{src_img.stem}.txt").write_text("\n".join(lbl_lines) + "\n", encoding="utf-8")

    data_yaml = {
        "path": str(out_dir.resolve()),
        "train": "train/images",
        "val": "val/images",
        "test": "test/images",
        "nc": 1,
        "names": ["license_plate"],
    }
    data_yaml_path = out_dir / "data.yaml"
    data_yaml_path.write_text(yaml.safe_dump(data_yaml, sort_keys=False), encoding="utf-8")

    return {
        "source_dir": str(source_dir),
        "license": "cc-by-nc-4.0",
        "total_valid_images": n,
        "splits": {k: len(v) for k, v in splits.items()},
        "skipped_missing": skipped_missing,
        "skipped_duplicates": skipped_dup,
        "skipped_invalid_bbox": skipped_invalid_bbox,
        "data_yaml": str(data_yaml_path),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Fine-tune YOLO11n 1-class Indian license plate detector")
    parser.add_argument(
        "--source-dir",
        type=Path,
        default=repo_root() / "backend" / "data" / "plate_datasets" / "witvix_indian",
    )
    parser.add_argument(
        "--work-dir",
        type=Path,
        default=repo_root() / "backend" / "data" / "plate_datasets" / "yolo_plate_prepared",
    )
    parser.add_argument(
        "--output-weights",
        type=Path,
        default=repo_root() / "backend" / "ml" / "models" / "plate_detector_best.pt",
    )
    parser.add_argument("--epochs", type=int, default=8)
    parser.add_argument("--imgsz", type=int, default=416)
    parser.add_argument("--batch", type=int, default=16)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    prep_summary = prepare_witvix_yolo_dataset(args.source_dir, args.work_dir, seed=args.seed)
    print("Dataset prepared:", json.dumps(prep_summary, indent=2))

    from ultralytics import YOLO

    model = YOLO("yolo11n.pt")
    runs_dir = repo_root() / "backend" / "ml" / "plate_detector" / "experiments"
    results = model.train(
        data=prep_summary["data_yaml"],
        epochs=args.epochs,
        imgsz=args.imgsz,
        batch=args.batch,
        seed=args.seed,
        project=str(runs_dir),
        name="yolo11n_indian_plate",
        exist_ok=True,
        device="cpu",
        workers=0,
        verbose=True,
    )

    best_pt = Path(results.save_dir) / "weights" / "best.pt"
    if not best_pt.is_file():
        raise FileNotFoundError(f"Trained best.pt not found at {best_pt}")

    args.output_weights.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(best_pt, args.output_weights)
    weights_sha = sha256_file(args.output_weights)

    # Evaluate on held-out test split
    best_model = YOLO(str(args.output_weights))
    test_metrics = best_model.val(
        data=prep_summary["data_yaml"],
        split="test",
        imgsz=args.imgsz,
        device="cpu",
        workers=0,
    )

    report = {
        "model_name": "plate_detector_yolo11n",
        "base_checkpoint": "yolo11n.pt",
        "class_names": best_model.names,
        "weights_path": str(args.output_weights),
        "weights_sha256": weights_sha,
        "dataset": prep_summary,
        "training": {
            "epochs": args.epochs,
            "imgsz": args.imgsz,
            "batch": args.batch,
            "seed": args.seed,
            "device": "cpu",
        },
        "test_metrics": {
            "mAP50": round(float(test_metrics.box.map50), 4),
            "mAP50_95": round(float(test_metrics.box.map), 4),
            "precision": round(float(test_metrics.box.mp), 4),
            "recall": round(float(test_metrics.box.mr), 4),
        },
        "model_lifecycle_state": "VALIDATION_PENDING",
        "evaluated_at": datetime.now(timezone.utc).isoformat(),
    }

    report_path = args.output_weights.parent / "plate_detector_eval.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print("Evaluation report written to:", report_path)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()

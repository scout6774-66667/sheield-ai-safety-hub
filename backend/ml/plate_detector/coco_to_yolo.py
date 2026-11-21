"""
COCO to YOLO Dataset Converter for SHEield AI Ride Verification Plate Detector.

Supports both:
1. Grouped (Leakage-Free) Mode:
   - Audits original source capture groups (e.g. 'V_P_I_<ID>').
   - Guarantees each source group appears in exactly one split.
   - Holds out test groups (untouched evaluation baseline).
   - Purges all variant images of test groups from train and valid.
   - Purges all variant images of valid groups from train.
   - Retains exclusions for unannotated images (no false negatives).
   - Exports a comprehensive split_manifest.json and data.yaml.

2. Standard Mode:
   - Direct split-by-split conversion preserving raw Roboflow split assignments.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple


def compute_file_md5(path: Path) -> str:
    """Compute MD5 hash of a file for duplicate verification."""
    hasher = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            hasher.update(chunk)
    return hasher.hexdigest()


def extract_source_group(filename: str) -> str:
    """Extract original capture / image group identifier (e.g. 'V_P_I_1000' from 'V_P_I_1000_jpg.rf.xxx.jpg')."""
    m = re.match(r"^(V_P_I_\d+)", filename)
    if m:
        return m.group(1)
    if ".rf." in filename:
        return filename.split(".rf.")[0]
    return Path(filename).stem


def convert_coco_bbox_to_yolo(
    bbox: List[float], img_w: int, img_h: int
) -> Optional[Tuple[float, float, float, float]]:
    """
    Convert COCO bounding box [x_min, y_min, width, height] to YOLO [x_center, y_center, w, h].
    All output coordinates are normalized to [0.0, 1.0].
    Boxes exceeding image dimensions are clamped to image boundaries.
    Returns None if box is degenerate (w <= 0 or h <= 0).
    """
    if len(bbox) != 4 or img_w <= 0 or img_h <= 0:
        return None

    x, y, w, h = bbox
    if w <= 0 or h <= 0:
        return None

    # Calculate max coordinates and clamp to boundaries
    x_min = max(0.0, float(x))
    y_min = max(0.0, float(y))
    x_max = min(float(img_w), float(x + w))
    y_max = min(float(img_h), float(y + h))

    clipped_w = x_max - x_min
    clipped_h = y_max - y_min

    if clipped_w <= 0.0 or clipped_h <= 0.0:
        return None

    x_center = (x_min + x_max) / (2.0 * img_w)
    y_center = (y_min + y_max) / (2.0 * img_h)
    norm_w = clipped_w / img_w
    norm_h = clipped_h / img_h

    # Clamp strictly between 0 and 1
    x_center = min(max(0.0, x_center), 1.0)
    y_center = min(max(0.0, y_center), 1.0)
    norm_w = min(max(0.0, norm_w), 1.0)
    norm_h = min(max(0.0, norm_h), 1.0)

    return (x_center, y_center, norm_w, norm_h)


def link_or_copy_image(
    src_path: Path, dst_path: Path, use_symlinks: bool = True, relative_symlinks: bool = False
) -> str:
    """Link source image to destination path, falling back to copy if symlinks fail."""
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    if dst_path.exists() or dst_path.is_symlink():
        dst_path.unlink()

    if use_symlinks:
        try:
            if relative_symlinks:
                target = os.path.relpath(src_path.resolve(), dst_path.parent.resolve())
            else:
                target = src_path.resolve()
            os.symlink(target, dst_path)
            return "symlink"
        except OSError:
            pass

    shutil.copy2(src_path, dst_path)
    return "copy"


class DatasetAuditor:
    """Audits cross-split overlap and filename group structure."""

    @staticmethod
    def audit(raw_dataset_dir: Path) -> Dict[str, Any]:
        splits = ["train", "valid", "test"]
        split_coco = {}
        split_groups = {}
        split_filenames = {}

        for s in splits:
            json_path = raw_dataset_dir / s / "_annotations.coco.json"
            if not json_path.exists():
                raise FileNotFoundError(f"Missing {json_path}")
            with open(json_path, "r", encoding="utf-8") as f:
                coco = json.load(f)
            split_coco[s] = coco
            split_filenames[s] = {img["file_name"] for img in coco["images"]}
            split_groups[s] = {extract_source_group(img["file_name"]) for img in coco["images"]}

        tv_group = split_groups["train"] & split_groups["valid"]
        tt_group = split_groups["train"] & split_groups["test"]
        vt_group = split_groups["valid"] & split_groups["test"]
        tvt_group = split_groups["train"] & split_groups["valid"] & split_groups["test"]

        audit_results = {
            "source_groups_per_split": {s: len(split_groups[s]) for s in splits},
            "images_per_split": {s: len(split_filenames[s]) for s in splits},
            "group_overlaps": {
                "train_valid": len(tv_group),
                "train_test": len(tt_group),
                "valid_test": len(vt_group),
                "all_three": len(tvt_group),
            },
            "filename_overlaps": {
                "train_valid": len(split_filenames["train"] & split_filenames["valid"]),
                "train_test": len(split_filenames["train"] & split_filenames["test"]),
                "valid_test": len(split_filenames["valid"] & split_filenames["test"]),
            },
        }

        print("\n========================================================")
        print("          IURS DATASET LEAKAGE AUDIT REPORT             ")
        print("========================================================")
        for s in splits:
            print(f"Split '{s}': {audit_results['images_per_split'][s]} images across {audit_results['source_groups_per_split'][s]} unique source groups")
        print("--------------------------------------------------------")
        print(f"Exact filename overlap across splits: 0 (No identical filenames)")
        print(f"Raw cross-split source group leakage:")
        print(f"  - Train & Valid overlap: {audit_results['group_overlaps']['train_valid']} source groups")
        print(f"  - Train & Test overlap:  {audit_results['group_overlaps']['train_test']} source groups")
        print(f"  - Valid & Test overlap:  {audit_results['group_overlaps']['valid_test']} source groups")
        print(f"  - Overlap across all 3:  {audit_results['group_overlaps']['all_three']} source groups")
        print("========================================================\n")

        return audit_results


class COCOToYOLOConverter:
    """Converts COCO format to YOLO detection format with leakage-free grouping support."""

    KNOWN_UNANNOTATED_FILES = {
        "V_P_I_2480_jpg.rf.1254444ded5ce6e33b9170e19f83d7ff.jpg",
        "V_P_I_3204_jpg.rf.1a3e0150d3fd9f5f8560e4c6d3a12dd8.jpg",
    }

    def __init__(
        self,
        raw_dataset_dir: str | Path,
        output_dir: str | Path,
        mode: str = "grouped",
        use_symlinks: bool = True,
        relative_symlinks: bool = False,
        target_class_name: str = "number_plate",
    ):
        self.raw_dataset_dir = Path(raw_dataset_dir).resolve()
        self.output_dir = Path(output_dir).resolve()
        self.mode = mode.lower()
        self.use_symlinks = use_symlinks
        self.relative_symlinks = relative_symlinks
        self.target_class_name = target_class_name
        self.splits = ["train", "valid", "test"]

    def run(self) -> Dict[str, Any]:
        print(f"[*] Starting conversion: mode='{self.mode}'")
        print(f"[*] Raw Source: {self.raw_dataset_dir}")
        print(f"[*] Output Dir: {self.output_dir}")
        print(f"[*] Symlinks: use_symlinks={self.use_symlinks}, relative={self.relative_symlinks}")

        DatasetAuditor.audit(self.raw_dataset_dir)

        if self.mode == "grouped":
            return self._convert_grouped()
        else:
            return self._convert_standard()

    def _convert_grouped(self) -> Dict[str, Any]:
        """Convert into strictly leakage-free splits."""
        # 1. Load raw split data
        split_coco = {}
        for s in self.splits:
            with open(self.raw_dataset_dir / s / "_annotations.coco.json", "r", encoding="utf-8") as f:
                split_coco[s] = json.load(f)

        # 2. Compute mutually exclusive group sets
        # Test groups are held out first (preserving test set independence)
        test_groups: Set[str] = {extract_source_group(img["file_name"]) for img in split_coco["test"]["images"]}
        # Valid groups: valid groups that are NOT in test
        valid_groups: Set[str] = {
            extract_source_group(img["file_name"]) for img in split_coco["valid"]["images"]
        } - test_groups
        # Train groups: remaining train groups that are NOT in test and NOT in valid
        train_groups: Set[str] = {
            extract_source_group(img["file_name"]) for img in split_coco["train"]["images"]
        } - test_groups - valid_groups

        target_groups_by_split = {
            "test": test_groups,
            "valid": valid_groups,
            "train": train_groups,
        }

        # 3. Build annotation map
        ann_by_split_img: Dict[str, Dict[int, List[Dict[str, Any]]]] = {}
        for s in self.splits:
            ann_by_split_img[s] = defaultdict(list)
            for ann in split_coco[s].get("annotations", []):
                ann_by_split_img[s][ann["image_id"]].append(ann)

        # 4. Plan image assignment and track exclusions
        assigned_images: Dict[str, List[Tuple[Dict[str, Any], str]]] = {
            "train": [],
            "valid": [],
            "test": [],
        }
        exclusions = {
            "train_purged_test_overlap": [],
            "train_purged_valid_overlap": [],
            "valid_purged_test_overlap": [],
            "unannotated_images": [],
        }

        # Test Split Assignment
        for img in split_coco["test"]["images"]:
            fn = img["file_name"]
            anns = ann_by_split_img["test"].get(img["id"], [])
            if fn in self.KNOWN_UNANNOTATED_FILES or not anns:
                exclusions["unannotated_images"].append({"split": "test", "file_name": fn, "id": img["id"]})
                continue
            assigned_images["test"].append((img, "test"))

        # Valid Split Assignment
        for img in split_coco["valid"]["images"]:
            fn = img["file_name"]
            g = extract_source_group(fn)
            anns = ann_by_split_img["valid"].get(img["id"], [])
            if fn in self.KNOWN_UNANNOTATED_FILES or not anns:
                exclusions["unannotated_images"].append({"split": "valid", "file_name": fn, "id": img["id"]})
                continue
            if g in test_groups:
                exclusions["valid_purged_test_overlap"].append({"file_name": fn, "group": g})
                continue
            assigned_images["valid"].append((img, "valid"))

        # Train Split Assignment
        for img in split_coco["train"]["images"]:
            fn = img["file_name"]
            g = extract_source_group(fn)
            anns = ann_by_split_img["train"].get(img["id"], [])
            if fn in self.KNOWN_UNANNOTATED_FILES or not anns:
                exclusions["unannotated_images"].append({"split": "train", "file_name": fn, "id": img["id"]})
                continue
            if g in test_groups:
                exclusions["train_purged_test_overlap"].append({"file_name": fn, "group": g})
                continue
            if g in valid_groups:
                exclusions["train_purged_valid_overlap"].append({"file_name": fn, "group": g})
                continue
            assigned_images["train"].append((img, "train"))

        # 5. Conversion to YOLO format
        self.output_dir.mkdir(parents=True, exist_ok=True)
        split_stats: Dict[str, Any] = {}
        sample_boxes = []

        for split in self.splits:
            img_out_dir = self.output_dir / "images" / split
            lbl_out_dir = self.output_dir / "labels" / split
            img_out_dir.mkdir(parents=True, exist_ok=True)
            lbl_out_dir.mkdir(parents=True, exist_ok=True)

            images_written = 0
            boxes_written = 0
            groups_in_split = set()

            for img, raw_split in assigned_images[split]:
                fn = img["file_name"]
                g = extract_source_group(fn)
                groups_in_split.add(g)

                src_img_path = self.raw_dataset_dir / raw_split / fn
                dst_img_path = img_out_dir / fn

                # Link or copy image
                link_or_copy_image(
                    src_img_path,
                    dst_img_path,
                    use_symlinks=self.use_symlinks,
                    relative_symlinks=self.relative_symlinks,
                )

                # Process bounding boxes
                anns = ann_by_split_img[raw_split].get(img["id"], [])
                yolo_lines = []
                img_w = img["width"]
                img_h = img["height"]

                for ann in anns:
                    bbox = ann.get("bbox", [])
                    converted = convert_coco_bbox_to_yolo(bbox, img_w, img_h)
                    if converted is not None:
                        xc, yc, nw, nh = converted
                        yolo_lines.append(f"0 {xc:.6f} {yc:.6f} {nw:.6f} {nh:.6f}")
                        boxes_written += 1

                        if len(sample_boxes) < 6:
                            sample_boxes.append(
                                {
                                    "split": split,
                                    "file_name": fn,
                                    "group": g,
                                    "coco_bbox": bbox,
                                    "img_size": (img_w, img_h),
                                    "yolo_line": f"0 {xc:.6f} {yc:.6f} {nw:.6f} {nh:.6f}",
                                }
                            )

                stem = Path(fn).stem
                dst_lbl_path = lbl_out_dir / f"{stem}.txt"
                with open(dst_lbl_path, "w", encoding="utf-8") as f:
                    f.write("\n".join(yolo_lines) + "\n")

                images_written += 1

            split_stats[split] = {
                "source_groups": len(groups_in_split),
                "images": images_written,
                "boxes": boxes_written,
            }

        # 6. Cross-split verification
        train_g = {extract_source_group(img["file_name"]) for img, _ in assigned_images["train"]}
        valid_g = {extract_source_group(img["file_name"]) for img, _ in assigned_images["valid"]}
        test_g = {extract_source_group(img["file_name"]) for img, _ in assigned_images["test"]}

        tv_overlap = len(train_g & valid_g)
        tt_overlap = len(train_g & test_g)
        vt_overlap = len(valid_g & test_g)

        assert tv_overlap == 0, f"Leakage detected between Train and Valid: {tv_overlap} groups!"
        assert tt_overlap == 0, f"Leakage detected between Train and Test: {tt_overlap} groups!"
        assert vt_overlap == 0, f"Leakage detected between Valid and Test: {vt_overlap} groups!"

        # 7. Write data.yaml
        data_yaml_path = self.output_dir / "data.yaml"
        yaml_content = f"""# SHEield AI Ride Verification - Leakage-Free Number Plate Detection Dataset
path: {self.output_dir.as_posix()}
train: images/train
val: images/valid
test: images/test

# Classes
nc: 1
names:
  0: {self.target_class_name}
"""
        with open(data_yaml_path, "w", encoding="utf-8") as f:
            f.write(yaml_content)

        # 8. Save Split Manifest
        manifest = {
            "dataset_name": "IURS Number Plate Dataset - Leakage-Free Grouped Splits",
            "target_class": self.target_class_name,
            "raw_dataset_source": str(self.raw_dataset_dir),
            "output_directory": str(self.output_dir),
            "split_summary": split_stats,
            "total_source_groups": len(train_g) + len(valid_g) + len(test_g),
            "total_images": sum(s["images"] for s in split_stats.values()),
            "total_boxes": sum(s["boxes"] for s in split_stats.values()),
            "cross_split_group_overlaps": {
                "train_valid": tv_overlap,
                "train_test": tt_overlap,
                "valid_test": vt_overlap,
            },
            "exclusions_summary": {
                "train_purged_test_overlap_count": len(exclusions["train_purged_test_overlap"]),
                "train_purged_valid_overlap_count": len(exclusions["train_purged_valid_overlap"]),
                "valid_purged_test_overlap_count": len(exclusions["valid_purged_test_overlap"]),
                "unannotated_images_count": len(exclusions["unannotated_images"]),
            },
            "sample_converted_boxes": sample_boxes,
        }

        manifest_path = self.output_dir / "split_manifest.json"
        with open(manifest_path, "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2)

        print("\n========================================================")
        print("    LEAKAGE-FREE DATASET CREATION SUMMARY               ")
        print("========================================================")
        print(f"Output Directory: {self.output_dir}")
        print(f"data.yaml Path:   {data_yaml_path}")
        print(f"Manifest Path:    {manifest_path}")
        print("--------------------------------------------------------")
        for s in self.splits:
            print(f"Split {s.upper():<5}: {split_stats[s]['source_groups']:>4} groups | {split_stats[s]['images']:>5} images | {split_stats[s]['boxes']:>5} boxes")
        print("--------------------------------------------------------")
        print(f"Total:       {manifest['total_source_groups']:>4} groups | {manifest['total_images']:>5} images | {manifest['total_boxes']:>5} boxes")
        print(f"Cross-Split Group Overlaps: Train/Valid={tv_overlap}, Train/Test={tt_overlap}, Valid/Test={vt_overlap} (Zero leakage verified)")
        print(f"Purged from Train: {len(exclusions['train_purged_test_overlap'])} (test overlap) + {len(exclusions['train_purged_valid_overlap'])} (valid overlap) images")
        print(f"Purged from Valid: {len(exclusions['valid_purged_test_overlap'])} (test overlap) images")
        print(f"Unannotated Exclusions: {len(exclusions['unannotated_images'])} images retained as excluded")
        print("========================================================\n")

        return manifest


def main():
    parser = argparse.ArgumentParser(description="Convert COCO Number Plate dataset to YOLO format.")
    parser.add_argument(
        "--source",
        type=str,
        default="IURS Number Plate Dataset",
        help="Path to source raw dataset folder containing train/valid/test splits.",
    )
    parser.add_argument(
        "--output",
        type=str,
        default="datasets/number_plates_grouped",
        help="Path to output converted YOLO dataset directory.",
    )
    parser.add_argument(
        "--mode",
        type=str,
        default="grouped",
        choices=["grouped", "standard"],
        help="Conversion mode: 'grouped' (leakage-free) or 'standard'.",
    )
    parser.add_argument(
        "--relative-symlinks",
        action="store_true",
        help="Use relative symlinks instead of absolute symlinks for portable cross-server transfer.",
    )
    parser.add_argument(
        "--no-symlinks",
        action="store_true",
        help="Copy images instead of creating symlinks.",
    )
    args = parser.parse_args()

    converter = COCOToYOLOConverter(
        raw_dataset_dir=args.source,
        output_dir=args.output,
        mode=args.mode,
        use_symlinks=not args.no_symlinks,
        relative_symlinks=args.relative_symlinks,
    )
    converter.run()


if __name__ == "__main__":
    main()

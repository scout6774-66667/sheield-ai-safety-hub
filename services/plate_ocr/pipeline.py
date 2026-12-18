"""
Pipeline B: End-to-End YOLO11n Plate Detection -> Crop Preprocessing -> PaddleOCR.
"""

from __future__ import annotations

import base64
import hashlib
import re
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple, Union

from config import get_plate_ocr_config

_CFG = get_plate_ocr_config()

import cv2
import numpy as np

_DETECTOR = None
_OCR = None

STANDARD_RTO_RE = re.compile(r"^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$")
BH_SERIES_RE = re.compile(r"^[0-9]{2}BH[0-9]{4}[A-Z]{1,2}$")


def validate_plate_detector_checkpoint(detector: Any) -> None:
    """Reject generic 80-class COCO checkpoints that are not fine-tuned for license plates."""
    names = getattr(detector, "names", None)
    if isinstance(names, dict):
        cls_names = [str(v).lower() for v in names.values()]
        if len(cls_names) == 80 and "person" in cls_names and not any("plate" in n for n in cls_names):
            raise ValueError(
                "Generic 80-class COCO checkpoint detected; expected fine-tuned license-plate YOLO weights."
            )


def get_weights_sha256(path: Path) -> Optional[str]:
    if not path.exists():
        return None
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def get_detector(weights_path: Optional[Path] = None):
    global _DETECTOR
    if _DETECTOR is None:
        target = weights_path or _CFG.yolo_weights_path
        if not target.exists():
            raise FileNotFoundError(
                f"YOLO weights not found at '{target}'. Place trained weights or set YOLO_WEIGHTS_PATH."
            )
        from ultralytics import YOLO

        det = YOLO(str(target))
        validate_plate_detector_checkpoint(det)
        _DETECTOR = det
    return _DETECTOR


def get_ocr():
    global _OCR
    if _OCR is None:
        from anpr_ocr_adapter import AwirosAnprOcr

        _OCR = AwirosAnprOcr(device="cpu")
    return _OCR


MAX_IMAGE_WIDTH = 4096
MAX_IMAGE_HEIGHT = 4096


def load_image(image_input: Union[str, bytes, np.ndarray, Path]) -> np.ndarray:
    img: Optional[np.ndarray] = None
    if isinstance(image_input, np.ndarray):
        img = image_input
    elif isinstance(image_input, Path):
        img = cv2.imread(str(image_input))
        if img is None:
            raise ValueError(f"Failed to decode image from {image_input}")
    elif isinstance(image_input, bytes):
        arr = np.frombuffer(image_input, dtype=np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if img is None:
            raise ValueError("Failed to decode image bytes")
    elif isinstance(image_input, str):
        if image_input.startswith("data:image") or len(image_input) > 512:
            b64 = image_input.split(",", 1)[1] if "," in image_input else image_input
            return load_image(base64.b64decode(b64))
        return load_image(Path(image_input))
    else:
        raise TypeError(f"Unsupported image input type: {type(image_input)}")

    h, w = img.shape[:2]
    if w > MAX_IMAGE_WIDTH or h > MAX_IMAGE_HEIGHT:
        raise ValueError(f"Image dimensions ({w}x{h}) exceed maximum ({MAX_IMAGE_WIDTH}x{MAX_IMAGE_HEIGHT}).")
    return img


def preprocess_plate_crop(crop_bgr: np.ndarray) -> np.ndarray:
    """Upscale small crops and normalize contrast via CLAHE on luminance."""
    h, w = crop_bgr.shape[:2]
    if h < 48 or w < 128:
        scale = max(48.0 / max(h, 1), 128.0 / max(w, 1), 2.0)
        crop_bgr = cv2.resize(crop_bgr, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_CUBIC)
    lab = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2LAB)
    l_ch, a_ch, b_ch = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    l_norm = clahe.apply(l_ch)
    return cv2.cvtColor(cv2.merge((l_norm, a_ch, b_ch)), cv2.COLOR_LAB2BGR)


def normalize_indian_plate(raw_text: str) -> Tuple[str, bool, str]:
    """Normalize whitespace/line-breaks/separators without aggressive character substitution."""
    raw_clean = raw_text.strip().upper()
    # Collapse spaces, line breaks (dual-row plates), hyphens, and non-alphanumeric separators
    candidate = re.sub(r"[^A-Z0-9]", "", raw_clean)
    # Strip optional IND / INDIA HSRP badge prefix only if remaining length >= 8
    if candidate.startswith("INDIA") and len(candidate) - 5 >= 8:
        candidate = candidate[5:]
    elif candidate.startswith("IND") and len(candidate) - 3 >= 8:
        candidate = candidate[3:]

    if BH_SERIES_RE.match(candidate):
        return candidate, True, "BH_SERIES"
    if STANDARD_RTO_RE.match(candidate):
        return candidate, True, "STANDARD_RTO"
    return candidate, False, "UNCERTAIN"


def run_ocr_on_crop(crop_bgr: np.ndarray, ocr_engine: Any) -> Tuple[str, str, float, bool, str, bool]:
    """Run Awiros/anpr-ocr on a BGR plate crop and return raw + normalized candidate fields."""
    if hasattr(ocr_engine, "recognize"):
        raw_text, avg_conf = ocr_engine.recognize(crop_bgr)
    else:
        processed = preprocess_plate_crop(crop_bgr)
        res = ocr_engine.ocr(processed)
        tokens: List[str] = []
        scores: List[float] = []
        if res and isinstance(res, list):
            for page in res:
                if isinstance(page, dict):
                    texts = page.get("rec_texts") or []
                    confs = page.get("rec_scores") or []
                    for t, c in zip(texts, confs):
                        tokens.append(str(t))
                        scores.append(float(c))
                elif isinstance(page, list):
                    for line in page:
                        if isinstance(line, (list, tuple)) and len(line) >= 2 and isinstance(line[1], (list, tuple)):
                            tokens.append(str(line[1][0]))
                            scores.append(float(line[1][1]))
        raw_text = " ".join(tokens).strip()
        avg_conf = float(sum(scores) / len(scores)) if scores else 0.0

    norm, is_valid, fmt = normalize_indian_plate(raw_text)
    norm_applied = norm != raw_text.strip()
    return raw_text, norm, avg_conf, is_valid, fmt, norm_applied


def predict_plates(image_input: Union[str, bytes, np.ndarray, Path]) -> Dict[str, Any]:
    t0 = time.perf_counter()
    img = load_image(image_input)
    h, w = img.shape[:2]

    detector = get_detector()
    ocr_engine = get_ocr()

    det_res = detector(img, conf=_CFG.detection_confidence_threshold, verbose=False)[0]
    boxes = det_res.boxes

    if len(boxes) == 0:
        return {
            "success": False,
            "status": "NO_PLATE_DETECTED",
            "total_plates_detected": 0,
            "primary_plate": None,
            "all_plates": [],
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 2),
        }

    candidates = []
    for idx in sorted(range(len(boxes)), key=lambda i: float(boxes[i].conf[0]), reverse=True):
        b = boxes[idx]
        det_conf = float(b.conf[0])
        x1, y1, x2, y2 = [int(v) for v in b.xyxy[0]]
        pad_x, pad_y = int((x2 - x1) * 0.05), int((y2 - y1) * 0.05)
        cx1, cy1, cx2, cy2 = max(0, x1 - pad_x), max(0, y1 - pad_y), min(w, x2 + pad_x), min(h, y2 + pad_y)
        crop = img[cy1:cy2, cx1:cx2]

        raw_text, plate_text, ocr_conf, is_valid, fmt, norm_applied = run_ocr_on_crop(crop, ocr_engine)
        candidates.append(
            {
                "plate_text": plate_text,
                "normalized_plate": plate_text,
                "normalized_candidate": plate_text,
                "raw_text": raw_text,
                "raw_ocr_text": raw_text,
                "normalization_applied": norm_applied,
                "detection_confidence": round(det_conf, 4),
                "ocr_confidence": round(ocr_conf, 4),
                "format_valid": is_valid,
                "is_valid_format": is_valid,
                "plate_format_type": fmt,
                "format_type": fmt,
                "registration_verified": False,
                "bbox": [x1, y1, x2, y2],
                "readable": bool(plate_text and ocr_conf >= _CFG.ocr_confidence_threshold),
            }
        )

    readable = [c for c in candidates if c["readable"]]
    primary = (
        max(readable, key=lambda c: (1 if c["is_valid_format"] else 0, c["ocr_confidence"] * c["detection_confidence"]))
        if readable
        else candidates[0]
    )
    latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    return {
        "success": bool(readable),
        "status": "SUCCESS" if readable else "UNREADABLE_TEXT",
        "total_plates_detected": len(candidates),
        "primary_plate": primary,
        "all_plates": candidates,
        "latency_ms": latency_ms,
        "model_version": "yolo11n-awiros-anpr-ocr-v1",
    }

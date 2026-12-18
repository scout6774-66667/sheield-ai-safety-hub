"""
Fail-fast configuration for the isolated Pipeline B (Plate Detection & OCR) microservice.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

SERVICE_DIR = Path(__file__).resolve().parent
REPO_ROOT = SERVICE_DIR.parent.parent


def _load_root_env() -> None:
    env_path = REPO_ROOT / ".env"
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'").strip()
        if k and k not in os.environ:
            os.environ[k] = v


def _parse_float(name: str, default: float, min_v: float, max_v: float) -> float:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    val = float(raw.strip())
    if val < min_v or val > max_v:
        raise ValueError(f"{name} must be in [{min_v}, {max_v}], got {val}")
    return val


@dataclass(frozen=True)
class PlateOcrConfig:
    yolo_weights_path: Path
    detection_confidence_threshold: float
    ocr_confidence_threshold: float
    service_url: str


def get_plate_ocr_config() -> PlateOcrConfig:
    _load_root_env()
    os.environ.setdefault("MPLCONFIGDIR", "/tmp/matplotlib")
    os.environ.setdefault("YOLO_CONFIG_DIR", "/tmp/Ultralytics")
    os.environ.setdefault("PADDLE_HOME", "/tmp/paddle")
    os.environ.setdefault("PADDLE_PDX_CACHE_HOME", "/tmp/paddlex")
    os.environ.setdefault("PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK", "True")

    default_weights = REPO_ROOT / "backend" / "ml" / "models" / "plate_detector_best.pt"
    weights_raw = os.getenv("YOLO_WEIGHTS_PATH", "").strip()
    weights_path = Path(weights_raw) if weights_raw else default_weights

    return PlateOcrConfig(
        yolo_weights_path=weights_path,
        detection_confidence_threshold=_parse_float("DETECTION_CONFIDENCE_THRESHOLD", 0.25, 0.01, 1.0),
        ocr_confidence_threshold=_parse_float("OCR_CONFIDENCE_THRESHOLD", 0.20, 0.0, 1.0),
        service_url=os.getenv("PLATE_OCR_SERVICE_URL", os.getenv("ML_PLATE_DETECTOR_URL", "")).strip(),
    )

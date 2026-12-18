"""
Centralized, fail-fast configuration loader for SHEield AI Python ML & Evaluation pipelines.
Loads `.env` from the repository root before third-party ML SDKs are imported,
validates numeric thresholds and paths, and never logs secret values.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path
from typing import Optional


def _parse_bool(value: Optional[str], default: bool = False) -> bool:
    if value is None:
        return default
    norm = value.strip().lower()
    if norm in {"true", "1", "yes", "on"}:
        return True
    if norm in {"false", "0", "no", "off", ""}:
        return False
    raise ValueError(f"Invalid boolean environment value: {value!r}")


def _parse_float(name: str, default: float, min_val: float, max_val: float) -> float:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    try:
        val = float(raw.strip())
    except ValueError as exc:
        raise ValueError(f"Environment variable {name} must be a float, got {raw!r}") from exc
    if val < min_val or val > max_val:
        raise ValueError(
            f"Environment variable {name} must be between {min_val} and {max_val}, got {val}"
        )
    return val


def _parse_int(name: str, default: int, min_val: int) -> int:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    try:
        val = int(raw.strip())
    except ValueError as exc:
        raise ValueError(f"Environment variable {name} must be an integer, got {raw!r}") from exc
    if val < min_val:
        raise ValueError(f"Environment variable {name} must be >= {min_val}, got {val}")
    return val


def load_env_file(repo_root: Optional[Path] = None) -> None:
    """Load `.env` into `os.environ` without overwriting already-exported variables."""
    root = repo_root or Path(__file__).resolve().parent.parent.parent
    env_path = root / ".env"

    try:
        from dotenv import load_dotenv  # type: ignore

        if env_path.exists():
            load_dotenv(dotenv_path=env_path, override=False)
            return
    except ImportError:
        pass

    if not env_path.exists():
        return

    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip()
        if (val.startswith('"') and val.endsWith('"')) if hasattr(val, "endsWith") else False:
            val = val[1:-1]
        elif (val.startswith('"') and val.endswith('"')) or (
            val.startswith("'") and val.endswith("'")
        ):
            val = val[1:-1]
        val = val.strip()
        if key and key not in os.environ:
            os.environ[key] = val


# Centralized Dataset Governance Thresholds (Pipeline A)
# Workflow validation proves pipeline mechanics only (not statistical reliability)
MIN_WORKFLOW_TRAIN = 10
MIN_WORKFLOW_EVAL = 20
MIN_WORKFLOW_PER_CLASS = 2

# Production approval requires independent coverage per class AND per language (en, hi, bn)
MIN_TRAIN_PER_CLASS = 15
MIN_EVAL_PER_CLASS = 5
MIN_TRAIN_PER_LANGUAGE = 15
MIN_EVAL_PER_LANGUAGE = 5
MIN_TOTAL_TRAIN = 105  # 7 classes * 15
MIN_TOTAL_EVAL = 35    # 7 classes * 5
SUPPORTED_LANGUAGES = ("en", "hi", "bn")


@dataclass(frozen=True)
class MLConfig:
    repo_root: Path
    backend_dir: Path
    ml_dir: Path
    models_dir: Path
    data_dir: Path

    risk_model_path: Path
    news_model_path: Path
    plate_model_path: Path

    force_ml_fallback: bool
    news_abstention_threshold: float
    news_min_text_length: int
    news_max_text_length: int
    plate_detector_conf: float
    ocr_min_confidence: float

    mplconfigdir: str
    yolo_config_dir: str
    paddle_home: str
    paddle_pdx_cache_home: str
    paddle_pdx_disable_model_source_check: str


_CONFIG_CACHE: Optional[MLConfig] = None


def get_ml_config(force_reload: bool = False) -> MLConfig:
    global _CONFIG_CACHE
    if _CONFIG_CACHE is not None and not force_reload:
        return _CONFIG_CACHE

    ml_dir = Path(__file__).resolve().parent
    backend_dir = ml_dir.parent
    repo_root = backend_dir.parent
    load_env_file(repo_root)

    models_dir = ml_dir / "models"
    data_dir = backend_dir / "data"

    proj_paddlex = repo_root / ".cache" / "paddlex"
    default_paddlex = str(proj_paddlex) if proj_paddlex.exists() else "/tmp/paddlex"

    mplconfigdir = os.environ.setdefault("MPLCONFIGDIR", "/tmp/matplotlib")
    yolo_config_dir = os.environ.setdefault("YOLO_CONFIG_DIR", "/tmp/Ultralytics")
    paddle_home = os.environ.setdefault("PADDLE_HOME", "/tmp/paddle")
    paddle_pdx_cache_home = os.environ.setdefault("PADDLE_PDX_CACHE_HOME", default_paddlex)
    paddle_pdx_disable = os.environ.setdefault("PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK", "True")

    _CONFIG_CACHE = MLConfig(
        repo_root=repo_root,
        backend_dir=backend_dir,
        ml_dir=ml_dir,
        models_dir=models_dir,
        data_dir=data_dir,
        risk_model_path=models_dir / "safety_risk_model.joblib",
        news_model_path=models_dir / "news_relevance_model.joblib",
        plate_model_path=models_dir / "plate_detector_best.pt",
        force_ml_fallback=_parse_bool(os.getenv("FORCE_ML_FALLBACK"), default=False),
        news_abstention_threshold=_parse_float(
            "NEWS_CLASSIFIER_ABSTENTION_THRESHOLD", default=0.58, min_val=0.0, max_val=1.0
        ),
        news_min_text_length=_parse_int("NEWS_CLASSIFIER_MIN_TEXT_LENGTH", default=40, min_val=1),
        news_max_text_length=_parse_int("NEWS_CLASSIFIER_MAX_TEXT_LENGTH", default=50000, min_val=100),
        plate_detector_conf=_parse_float("PLATE_DETECTOR_CONF", default=0.25, min_val=0.01, max_val=1.0),
        ocr_min_confidence=_parse_float("OCR_MIN_CONFIDENCE", default=0.2, min_val=0.0, max_val=1.0),
        mplconfigdir=mplconfigdir,
        yolo_config_dir=yolo_config_dir,
        paddle_home=paddle_home,
        paddle_pdx_cache_home=paddle_pdx_cache_home,
        paddle_pdx_disable_model_source_check=paddle_pdx_disable,
    )
    return _CONFIG_CACHE

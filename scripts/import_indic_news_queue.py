"""Download auxiliary Hindi/Bengali news corpora and populate human-review queue.

Strict integrity rules:
- Auxiliary topic datasets are stored separately in backend/data/external/news_corpora/.
- Topic labels from external datasets are NEVER auto-converted into SHEield's 7 relevance labels.
- Populates backend/data/exports/indic_review_queue.csv with empty relevance_label and PENDING_REVIEW status.
"""

from __future__ import annotations

import csv
import hashlib
import json
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

import pandas as pd

REPO_ROOT = Path(__file__).resolve().parents[1]
EXTERNAL_DIR = REPO_ROOT / "backend" / "data" / "external" / "news_corpora"
QUEUE_CSV = REPO_ROOT / "backend" / "data" / "exports" / "indic_review_queue.csv"
MANIFEST_JSON = EXTERNAL_DIR / "corpora_manifest.json"

CORPORA = [
    {
        "dataset_id": "nahid-hub/BLUGE-bengali-news-classification",
        "language": "bn",
        "license": "cc-by-4.0",
        "url": "https://huggingface.co/datasets/nahid-hub/BLUGE-bengali-news-classification/resolve/main/test.parquet",
        "local_file": "bluge_bengali_test.parquet",
        "max_rows": 100,
    },
    {
        "dataset_id": "justmalhar/hindi-short-news",
        "language": "hi",
        "license": "unlicense",
        "url": "https://huggingface.co/datasets/justmalhar/hindi-short-news/resolve/main/data/train-00000-of-00001.parquet",
        "local_file": "hindi_short_news_train.parquet",
        "max_rows": 100,
    },
]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def download_file(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.is_file() and dest.stat().st_size > 0:
        return
    req = urllib.request.Request(url, headers={"User-Agent": "sheield-ml-ingestion/1.0"})
    with urllib.request.urlopen(req, timeout=60) as resp, dest.open("wb") as out:
        while True:
            chunk = resp.read(1024 * 256)
            if not chunk:
                break
            out.write(chunk)


def extract_text_and_title(row: Dict[str, Any]) -> tuple[str, str]:
    title = ""
    text = ""
    for k in ("title", "headline", "heading", "Title", "Headline", "completion"):
        if k in row and row[k] is not None and str(row[k]).strip():
            title = str(row[k]).strip()
            break
    for k in ("text", "content", "article", "body", "description", "summary", "Content", "Text", "prompt"):
        if k in row and row[k] is not None and str(row[k]).strip():
            text = str(row[k]).strip()
            break
    if not text and title:
        text = title
    if not title and text:
        title = text[:120]
    return title, text


def main() -> None:
    EXTERNAL_DIR.mkdir(parents=True, exist_ok=True)
    QUEUE_CSV.parent.mkdir(parents=True, exist_ok=True)

    manifest: List[Dict[str, Any]] = []
    queue_rows: List[Dict[str, Any]] = []
    seen_hashes: set[str] = set()

    for spec in CORPORA:
        dest = EXTERNAL_DIR / spec["local_file"]
        download_file(spec["url"], dest)
        file_sha = sha256_file(dest)
        df = pd.read_parquet(dest)
        manifest.append(
            {
                "dataset_id": spec["dataset_id"],
                "language": spec["language"],
                "license": spec["license"],
                "local_file": str(dest),
                "sha256": file_sha,
                "total_rows_in_file": int(len(df)),
                "columns": [str(c) for c in df.columns],
                "imported_at": datetime.now(timezone.utc).isoformat(),
                "note": "Auxiliary topic corpus only; topic labels are NOT converted to SHEield relevance labels.",
            }
        )

        added = 0
        for idx, rec in df.iterrows():
            if added >= spec["max_rows"]:
                break
            row_dict = rec.to_dict()
            title, body = extract_text_and_title(row_dict)
            if len(body) < 30:
                continue
            text_hash = hashlib.sha256(f"{spec['language']}:{title}\n{body}".encode("utf-8")).hexdigest()
            if text_hash in seen_hashes:
                continue
            seen_hashes.add(text_hash)
            queue_rows.append(
                {
                    "record_id": f"{spec['language']}_{text_hash[:12]}",
                    "source_dataset": spec["dataset_id"],
                    "source_license": spec["license"],
                    "language": spec["language"],
                    "title": title[:300],
                    "content": body[:2000],
                    "relevance_label": "",
                    "incident_categories": "",
                    "evidence_span": "",
                    "reviewer_1_id": "",
                    "reviewer_2_id": "",
                    "review_timestamp": "",
                    "adjudication_status": "PENDING_REVIEW",
                    "adjudicator_id": "",
                }
            )
            added += 1

    MANIFEST_JSON.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    fieldnames = [
        "record_id",
        "source_dataset",
        "source_license",
        "language",
        "title",
        "content",
        "relevance_label",
        "incident_categories",
        "evidence_span",
        "reviewer_1_id",
        "reviewer_2_id",
        "review_timestamp",
        "adjudication_status",
        "adjudicator_id",
    ]
    with QUEUE_CSV.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(queue_rows)

    print(
        json.dumps(
            {
                "corpora_downloaded": len(manifest),
                "queue_rows_exported": len(queue_rows),
                "by_language": {
                    lang: sum(1 for r in queue_rows if r["language"] == lang)
                    for lang in ("hi", "bn")
                },
                "manifest_path": str(MANIFEST_JSON),
                "queue_csv": str(QUEUE_CSV),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()

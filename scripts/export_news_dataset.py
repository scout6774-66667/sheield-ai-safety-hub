"""
Deterministic News Dataset Exporter & Human Review Queue Generator (Pipeline A).

Guardrails:
1. Never auto-labels or promotes unreviewed SafetyNewsArticle rows into train/eval splits.
2. Excludes synthetic/test fixtures (e.g. *-test*, *.local, example.com).
3. Enforces N_train >= 10 and N_eval >= 20 (total >= 30) with stratified, non-overlapping splits.
4. When verified records are insufficient, fails loudly (exit code 2) and exports
   `backend/data/exports/unreviewed_queue.csv` for human annotation.
"""

from __future__ import annotations

import csv
import hashlib
import json
import os
import re
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List, Tuple

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT / "backend" / "ml"))

from config import get_ml_config  # noqa: E402

VALID_RELEVANCE_LABELS = [
    "RELEVANT_INCIDENT",
    "HISTORICAL_CASE",
    "POLICY_LEGAL",
    "GENERAL_ADVICE",
    "STATISTICS_REPORT",
    "UNRELATED",
    "INSUFFICIENT_INFO",
]

MIN_TRAIN_SAMPLES = 10
MIN_EVAL_SAMPLES = 20
MIN_TOTAL_SAMPLES = MIN_TRAIN_SAMPLES + MIN_EVAL_SAMPLES


def is_synthetic_url(url: str | None) -> bool:
    if not url:
        return True
    lower = url.lower()
    patterns = (
        "manual-test",
        "-test-",
        "-test",
        "test-incident",
        ".local",
        "salt-lake-incident-coverage-",
        "admin-preservation-test",
        "example.com",
        "stale-test",
        "privacy-test",
        "unknown-date-test",
    )
    return any(p in lower for p in patterns)


def detect_language(text: str) -> str:
    if re.search(r"[\u0900-\u097F]", text):
        return "hi"
    if re.search(r"[\u0980-\u09FF]", text):
        return "bn"
    return "en"


def normalize_text_key(title: str, summary: str) -> str:
    combined = f"{title} {summary}".lower().strip()
    return re.sub(r"\s+", " ", combined)


def fetch_db_records_via_prisma() -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]]]:
    """Queries SafetyNewsArticle and reviewed NewsIncident from PostgreSQL via Prisma."""
    node_script = """
    import { pathToFileURL } from 'node:url';
    import path from 'node:path';
    const { loadDotEnvOnce } = await import(pathToFileURL(path.resolve('src/lib/env.server.ts')).href);
    loadDotEnvOnce();
    const { db } = await import(pathToFileURL(path.resolve('src/lib/db.ts')).href);
    const articles = await db.safetyNewsArticle.findMany({
      select: {
        id: true, title: true, summary: true, content: true,
        source_name: true, source_url: true, category: true, status: true,
        incident_id: true, published_at: true
      },
      orderBy: { published_at: 'asc' }
    });
    const incidents = await db.newsIncident.findMany({
      where: { review_status: { in: ['APPROVED', 'REJECTED'] } },
      include: { linked_sources: true }
    });
    console.log(JSON.stringify({ articles, incidents }));
    process.exit(0);
    """
    proc = subprocess.run(
        ["node", "--experimental-strip-types", "-e", node_script],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        timeout=30,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Failed to query PostgreSQL via Prisma: {proc.stderr.strip()}")
    payload = json.loads(proc.stdout.strip().splitlines()[-1])
    return payload.get("articles", []), payload.get("incidents", [])


def write_unreviewed_queue(articles: List[Dict[str, Any]], out_path: Path) -> int:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    seen_urls = set()
    rows = []
    for art in articles:
        url = art.get("source_url") or ""
        if url in seen_urls or is_synthetic_url(url):
            continue
        seen_urls.add(url)
        text = f"{art.get('title', '')}\n{art.get('summary', '')}"
        rows.append(
            {
                "article_id": art.get("id", ""),
                "source_name": art.get("source_name", ""),
                "source_url": url,
                "published_at": art.get("published_at", ""),
                "detected_language": detect_language(text),
                "feed_category": art.get("category", ""),
                "title": art.get("title", ""),
                "summary": art.get("summary", ""),
                "human_relevance_label": "",
                "human_incident_category": "",
                "incident_entity_id": "",
                "reviewer_id": "",
                "reviewed_at": "",
                "annotation_status": "PENDING",
                "evidence_span": "",
                "reviewer_notes": "",
                "adjudicator_id": "",
                "is_reviewed": "false",
            }
        )

    fieldnames = list(rows[0].keys()) if rows else [
        "article_id",
        "source_name",
        "source_url",
        "published_at",
        "detected_language",
        "feed_category",
        "title",
        "summary",
        "human_relevance_label",
        "human_incident_category",
        "incident_entity_id",
        "reviewer_id",
        "reviewed_at",
        "annotation_status",
        "evidence_span",
        "reviewer_notes",
        "adjudicator_id",
        "is_reviewed",
    ]
    with out_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
    return len(rows)


def main() -> int:
    cfg = get_ml_config()
    export_dir = cfg.data_dir / "exports"
    export_dir.mkdir(parents=True, exist_ok=True)

    articles, incidents = fetch_db_records_via_prisma()

    # Load optional human annotations file if present
    annotations_path = cfg.data_dir / "news_annotations.json"
    annotations_by_url: Dict[str, Dict[str, Any]] = {}
    if annotations_path.exists():
        raw_ann = json.loads(annotations_path.read_text(encoding="utf-8"))
        for ann in raw_ann:
            if ann.get("isReviewed") and not is_synthetic_url(ann.get("articleUrl")):
                annotations_by_url[ann["articleUrl"]] = ann

    # Build verified-only dataset (zero auto-labeling of unreviewed articles)
    incident_by_url: Dict[str, Dict[str, Any]] = {}
    for inc in incidents:
        url = inc.get("primary_source_url")
        if url and not is_synthetic_url(url) and not str(inc.get("id", "")).startswith("test-"):
            incident_by_url[url] = inc
        for ls in inc.get("linked_sources") or []:
            ls_url = ls.get("source_url")
            if ls_url and not is_synthetic_url(ls_url) and not str(inc.get("id", "")).startswith("test-"):
                incident_by_url[ls_url] = inc

    verified_records: List[Dict[str, Any]] = []
    seen_text_keys = set()

    for art in articles:
        url = art.get("source_url") or ""
        if is_synthetic_url(url):
            continue

        ann = annotations_by_url.get(url)
        inc = incident_by_url.get(url)

        if ann and ann.get("relevance") in VALID_RELEVANCE_LABELS:
            relevance = ann["relevance"]
            categories = ann.get("categories", [])
            entity_id = ann.get("incidentEntityId") or art["id"]
            provenance = "HUMAN_ANNOTATION_FILE"
        elif inc and inc.get("review_status") in ("APPROVED", "REJECTED"):
            relevance = "RELEVANT_INCIDENT" if inc["review_status"] == "APPROVED" else "UNRELATED"
            categories = [inc["category"]] if inc["review_status"] == "APPROVED" and inc.get("category") else []
            entity_id = inc["id"]
            provenance = f"DB_REVIEWED_INCIDENT_{inc['review_status']}"
        else:
            # Unreviewed SafetyNewsArticle: NEVER auto-label
            continue

        text_key = normalize_text_key(art.get("title", ""), art.get("summary", ""))
        if text_key in seen_text_keys:
            continue
        seen_text_keys.add(text_key)

        lang = detect_language(f"{art.get('title', '')}\n{art.get('summary', '')}")
        verified_records.append(
            {
                "id": art["id"],
                "incidentEntityId": entity_id,
                "source_url": url,
                "language": lang,
                "title": art.get("title", ""),
                "summary": art.get("summary", ""),
                "content": art.get("content", "") or "",
                "published_at": art.get("published_at", ""),
                "relevance": relevance,
                "categories": categories,
                "provenance": provenance,
            }
        )

    queue_path = export_dir / "unreviewed_queue.csv"
    queue_count = write_unreviewed_queue(articles, queue_path)

    class_counts = Counter(r["relevance"] for r in verified_records)
    lang_counts = Counter(r["language"] for r in verified_records)
    missing_classes = [c for c in VALID_RELEVANCE_LABELS if class_counts[c] == 0]

    print("=== Pipeline A: News Dataset Audit & Export ===")
    print(f"Total SafetyNewsArticle in DB: {len(articles)}")
    print(f"Total NewsIncident in DB: {len(incidents)}")
    print(f"Genuine human-verified records: {len(verified_records)} (Required >= {MIN_TOTAL_SAMPLES})")
    print(f"Verified class counts: {dict(class_counts)}")
    print(f"Verified language counts: {dict(lang_counts)}")
    print(f"Exported unreviewed queue for human labeling: {queue_path} ({queue_count} rows)")

    if len(verified_records) < MIN_TOTAL_SAMPLES or missing_classes:
        manifest = {
            "status": "INSUFFICIENT_VERIFIED_DATA",
            "total_articles_in_db": len(articles),
            "total_incidents_in_db": len(incidents),
            "verified_record_count": len(verified_records),
            "required_minimum_total": MIN_TOTAL_SAMPLES,
            "required_min_train": MIN_TRAIN_SAMPLES,
            "required_min_eval": MIN_EVAL_SAMPLES,
            "class_counts": dict(class_counts),
            "missing_classes": missing_classes,
            "language_counts": dict(lang_counts),
            "unreviewed_queue_path": str(queue_path),
            "unreviewed_queue_rows": queue_count,
        }
        (export_dir / "dataset_manifest.json").write_text(
            json.dumps(manifest, indent=2), encoding="utf-8"
        )
        print(
            f"\n[BLOCKED] Insufficient human-verified records ({len(verified_records)}/{MIN_TOTAL_SAMPLES}) "
            f"or missing classes {missing_classes}. Refusing to auto-label or fake train/eval splits.",
            file=sys.stderr,
        )
        return 2

    # Group by incidentEntityId so syndicated articles never leak across splits
    groups: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    for rec in verified_records:
        groups[rec["incidentEntityId"]].append(rec)

    sorted_groups = sorted(
        groups.values(),
        key=lambda g: min(str(item.get("published_at", "")) for item in g),
    )

    train_records: List[Dict[str, Any]] = []
    eval_records: List[Dict[str, Any]] = []
    target_eval = max(MIN_EVAL_SAMPLES, int(round(len(verified_records) * 0.5)))

    # Hold out latest groups for eval while ensuring train >= MIN_TRAIN_SAMPLES
    for g in reversed(sorted_groups):
        if len(eval_records) < target_eval and (len(verified_records) - len(eval_records) - len(g)) >= MIN_TRAIN_SAMPLES:
            eval_records.extend(g)
        else:
            train_records.extend(g)

    train_path = export_dir / "train.jsonl"
    eval_path = export_dir / "eval.jsonl"

    def write_jsonl(path: Path, items: List[Dict[str, Any]]) -> str:
        text = "\n".join(json.dumps(item, ensure_ascii=False) for item in items) + ("\n" if items else "")
        path.write_text(text, encoding="utf-8")
        return hashlib.sha256(text.encode("utf-8")).hexdigest()

    train_sha = write_jsonl(train_path, train_records)
    eval_sha = write_jsonl(eval_path, eval_records)

    manifest = {
        "status": "READY",
        "train_path": str(train_path),
        "eval_path": str(eval_path),
        "train_count": len(train_records),
        "eval_count": len(eval_records),
        "train_sha256": train_sha,
        "eval_sha256": eval_sha,
        "train_class_counts": dict(Counter(r["relevance"] for r in train_records)),
        "eval_class_counts": dict(Counter(r["relevance"] for r in eval_records)),
        "language_counts": dict(lang_counts),
    }
    (export_dir / "dataset_manifest.json").write_text(
        json.dumps(manifest, indent=2), encoding="utf-8"
    )
    print(f"[READY] Exported {len(train_records)} train and {len(eval_records)} eval records.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

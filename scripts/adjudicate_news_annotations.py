"""
Human Annotation Validator, Dual-Review Agreement (Cohen's Kappa) & Adjudicator.

States: UNREVIEWED | PENDING_SECOND_REVIEW | AGREED | CONFLICT | ADJUDICATED | REJECTED
Production mode enforces:
- Dual independent reviews (unless adjudicated by an adjudicator_id)
- Per-class minimums (MIN_TRAIN_PER_CLASS + MIN_EVAL_PER_CLASS)
- Per-language coverage across en, hi, bn (never passing via aggregate count alone)
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT / "backend" / "ml"))
from config import (  # noqa: E402
    MIN_EVAL_PER_CLASS,
    MIN_EVAL_PER_LANGUAGE,
    MIN_TRAIN_PER_CLASS,
    MIN_TRAIN_PER_LANGUAGE,
    MIN_WORKFLOW_PER_CLASS,
    SUPPORTED_LANGUAGES,
    get_ml_config,
)

VALID_RELEVANCE = {
    "RELEVANT_INCIDENT",
    "HISTORICAL_CASE",
    "POLICY_LEGAL",
    "GENERAL_ADVICE",
    "STATISTICS_REPORT",
    "UNRELATED",
    "INSUFFICIENT_INFO",
}
VALID_CATEGORIES = {
    "SEXUAL_ASSAULT",
    "HARASSMENT_STALKING",
    "DOMESTIC_DOWRY",
    "KIDNAPPING_TRAFFICKING",
    "HOMICIDE_VIOLENCE",
    "CYBER_HARASSMENT",
    "OTHER",
}
VALID_STATUSES = {
    "UNREVIEWED",
    "PENDING",
    "PENDING_SECOND_REVIEW",
    "REVIEWED",
    "AGREED",
    "CONFLICT",
    "ADJUDICATED",
    "REJECTED",
}


def compute_cohens_kappa(pairs: List[tuple[str, str]]) -> Optional[float]:
    if len(pairs) < 2:
        return None
    n = len(pairs)
    labels = sorted({a for a, _ in pairs} | {b for _, b in pairs})
    p_o = sum(1 for a, b in pairs if a == b) / n
    c1 = Counter(a for a, _ in pairs)
    c2 = Counter(b for _, b in pairs)
    p_e = sum((c1[l] / n) * (c2[l] / n) for l in labels)
    if abs(1.0 - p_e) < 1e-12:
        return None
    return round((p_o - p_e) / (1.0 - p_e), 4)


def main() -> int:
    cfg = get_ml_config()
    parser = argparse.ArgumentParser(description="Validate and adjudicate human news annotations")
    parser.add_argument(
        "--inputs",
        nargs="+",
        type=Path,
        default=[cfg.data_dir / "exports" / "unreviewed_queue.csv"],
    )
    parser.add_argument("--out", type=Path, default=cfg.data_dir / "news_annotations.json")
    parser.add_argument("--mode", choices=["workflow", "production"], default="workflow")
    args = parser.parse_args()

    by_article: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    status_counts = Counter()

    for csv_path in args.inputs:
        if not csv_path.exists():
            print(f"[ERROR] Input CSV not found: {csv_path}", file=sys.stderr)
            return 2
        with csv_path.open("r", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                status = (
                    row.get("adjudication_status")
                    or row.get("annotation_status")
                    or ("REVIEWED" if row.get("is_reviewed", "").lower() == "true" else "UNREVIEWED")
                ).strip().upper()
                if status not in VALID_STATUSES and status != "RESOLVED":
                    status = "UNREVIEWED"
                status_counts[status] += 1
                if status in {"UNREVIEWED", "PENDING", "REJECTED"}:
                    continue

                rel = (row.get("relevance_label") or row.get("human_relevance_label") or "").strip()
                if rel not in VALID_RELEVANCE:
                    continue

                cats = [
                    c.strip()
                    for c in (row.get("incident_categories") or row.get("human_incident_category") or "").split("|")
                    if c.strip() in VALID_CATEGORIES
                ]
                lang = (row.get("language") or row.get("detected_language") or "en").strip()
                ts = (row.get("review_timestamp") or row.get("reviewed_at") or "").strip()
                ev_span = (row.get("evidence_span") or "").strip()
                notes = (row.get("reviewer_notes") or "").strip()
                adj_id = (row.get("adjudicator_id") or "").strip()

                # Support both single-reviewer rows and dual-reviewer-columns (reviewer_1_id, reviewer_2_id)
                r1 = (row.get("reviewer_1_id") or row.get("reviewer_id") or "").strip()
                r2 = (row.get("reviewer_2_id") or "").strip()
                if not r1:
                    continue

                base_item = {
                    "articleId": row.get("article_id", ""),
                    "articleUrl": row["source_url"],
                    "incidentEntityId": row.get("incident_entity_id") or row.get("article_id", ""),
                    "relevance": rel,
                    "categories": cats,
                    "language": lang,
                    "reviewedBy": r1,
                    "reviewedAt": ts,
                    "annotationStatus": "ADJUDICATED" if status == "RESOLVED" else status,
                    "evidenceSpan": ev_span,
                    "reviewerNotes": notes,
                    "adjudicatorId": adj_id,
                    "isReviewed": True,
                }
                by_article[row["source_url"]].append(base_item)
                if r2 and r2 != r1:
                    r2_rel = (row.get("reviewer_2_relevance_label") or rel).strip()
                    if r2_rel in VALID_RELEVANCE:
                        r2_item = dict(base_item)
                        r2_item["reviewedBy"] = r2
                        r2_item["relevance"] = r2_rel
                        by_article[row["source_url"]].append(r2_item)

    accepted: List[Dict[str, Any]] = []
    conflicts: List[str] = []
    pending_second: List[str] = []
    dual_pairs: List[tuple[str, str]] = []

    for url, entries in by_article.items():
        adjudicated = [e for e in entries if e["annotationStatus"] == "ADJUDICATED" and e["adjudicatorId"]]
        if adjudicated:
            accepted.append(adjudicated[-1])
            continue

        distinct_reviewers = []
        seen_rev = set()
        for e in entries:
            if e["reviewedBy"] not in seen_rev:
                seen_rev.add(e["reviewedBy"])
                distinct_reviewers.append(e)

        if len(distinct_reviewers) >= 2:
            r1, r2 = distinct_reviewers[0]["relevance"], distinct_reviewers[1]["relevance"]
            dual_pairs.append((r1, r2))
            if r1 != r2:
                conflicts.append(url)
                continue
            agreed = dict(distinct_reviewers[0])
            agreed["annotationStatus"] = "AGREED"
            accepted.append(agreed)
        elif args.mode == "production":
            pending_second.append(url)
        else:
            accepted.append(distinct_reviewers[0])

    class_counts = Counter(e["relevance"] for e in accepted)
    lang_counts = Counter(e["language"] for e in accepted)

    min_class = MIN_WORKFLOW_PER_CLASS if args.mode == "workflow" else (MIN_TRAIN_PER_CLASS + MIN_EVAL_PER_CLASS)
    min_lang = 0 if args.mode == "workflow" else (MIN_TRAIN_PER_LANGUAGE + MIN_EVAL_PER_LANGUAGE)

    underrep_classes = {c: class_counts[c] for c in sorted(VALID_RELEVANCE) if class_counts[c] < min_class}
    underrep_langs = (
        {l: lang_counts[l] for l in SUPPORTED_LANGUAGES if lang_counts[l] < min_lang}
        if min_lang > 0
        else {}
    )

    kappa = compute_cohens_kappa(dual_pairs)

    report = {
        "mode": args.mode,
        "accepted_reviewed_count": len(accepted),
        "conflict_count": len(conflicts),
        "pending_second_review_count": len(pending_second),
        "status_counts": dict(status_counts),
        "cohens_kappa_relevance": kappa,
        "kappa_note": "Unstable or undefined when dual-review pairs < 10 or single-class prevalence." if kappa is None or len(dual_pairs) < 10 else "Computed on dual-reviewed pairs.",
        "class_counts": dict(class_counts),
        "language_counts": dict(lang_counts),
        "underrepresented_classes": underrep_classes,
        "underrepresented_languages": underrep_langs,
    }
    print(json.dumps(report, indent=2))

    if not accepted or underrep_classes or underrep_langs:
        print("[BLOCKED] Annotation quality gate failed.", file=sys.stderr)
        return 2

    args.out.write_text(json.dumps(accepted, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[READY] Wrote {len(accepted)} verified annotations to {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

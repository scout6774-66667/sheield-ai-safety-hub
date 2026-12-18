# SHEield AI — Multilingual Safety News Annotation Guidelines

## 1. Core Rules

- **Never** derive `human_relevance_label` from `feed_category` (`BRIEFING`, `LEGAL_RIGHTS`, etc.).
- Only rows with `annotation_status` in `{"REVIEWED", "ADJUDICATED"}` and a non-empty `reviewer_id`, `reviewed_at`, and `evidence_span` may enter `news_annotations.json` or ML training/eval splits.
- **Workflow-validation threshold:** `N >= 30` (`>= 10` train, `>= 20` held-out eval) with `>= 2` samples per class validates the end-to-end pipeline only.
- **Production-quality threshold:** `>= 15` training samples and `>= 5` held-out eval samples **per class** across all 7 relevance classes (`>= 140` total), with representation in `en`, `hi`, and `bn`.

## 2. The 7 Relevance Classes

1. **`RELEVANT_INCIDENT`**: Reports a **recent/active** women's safety or gender-based violence incident in India (e.g., assault, stalking, harassment, kidnapping, dowry violence, cyber harassment) with an identifiable incident location or FIR/police action.
2. **`HISTORICAL_CASE`**: Reports a court verdict, sentencing, appeal, or retrospective trial of an incident that occurred in a prior year/period (must NOT trigger live area-safety alerts).
3. **`POLICY_LEGAL`**: Government schemes, legislation, helpline launches, policing initiatives, or court policy directives without a specific recent crime event.
4. **`GENERAL_ADVICE`**: Commuter safety tips, awareness campaigns, self-defense guides, or opinion columns.
5. **`STATISTICS_REPORT`**: Aggregate crime statistics (e.g., NCRB annual compendiums, survey percentages) without a single specific incident.
6. **`UNRELATED`**: Sports, entertainment, general politics, business, or overseas incidents with no Indian women's safety relevance.
7. **`INSUFFICIENT_INFO`**: Truncated snippets (< 40 chars), broken headlines, or ambiguous text where relevance cannot be determined.

## 3. Incident Categories (Multi-Label, only for `RELEVANT_INCIDENT` / `HISTORICAL_CASE`)

`SEXUAL_ASSAULT`, `HARASSMENT_STALKING`, `DOMESTIC_DOWRY`, `KIDNAPPING_TRAFFICKING`, `HOMICIDE_VIOLENCE`, `CYBER_HARASSMENT`, `OTHER`.

## 4. Adjudication Policy

When two reviewers assign different `human_relevance_label` values to the same `article_id` or `source_url`, `adjudicate_news_annotations.py` marks the record `CONFLICT` and excludes it from ML datasets until an `adjudicator_id` resolves it with `annotation_status = "ADJUDICATED"`.

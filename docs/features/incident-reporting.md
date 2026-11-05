# AI Incident Reporting

## Purpose

AI Incident Reporting provides a structured, secure channel for community members to document safety hazards, suspicious activities, harassment, or infrastructure issues (such as broken street lighting).

## User Problem

Many non-emergency safety incidents go unreported because traditional police reporting processes are intimidating, time-consuming, or unsuited for minor environmental hazards that nevertheless compromise neighborhood safety.

## User Flow

```text
User selects "Report Incident"
              │
              ▼
Choose Incident Category:
  - Street Harassment / Stalking
  - Poor Lighting / Dark Alley
  - Suspicious Activity
  - Public Transit Hazard
              │
              ▼
Capture Location & Timestamp (Auto-populated via GPS)
              │
              ▼
Add Description & Optional Media Evidence (Photos / Audio)
              │
              ▼
Toggle Privacy (Submit Anonymously vs. Verified Profile)
              │
              ▼
Submit Report ──► Persist in PostgreSQL & Update Community Risk Layer
```

## Current Implementation

- **Status**: Implemented (Data Model & Server) / Prototype (Media Upload).
- **Location**: `src/lib/dashboard.server.ts` (`Report` model queries), `src/routes/dashboard.tsx`, and `mobile-android/app/src/main/java/com/sheield/ai/ui/screens/Screens.kt`.
- **Functionality**: Stores structured reports with `title`, `location`, `time_ago`, `distance_away`, and `risk_level` (High Risk, Important, Moderate).

## Architecture

```text
Client Incident Payload
            │
            ▼
Zod Input Sanitization (Text validation, length limits)
            │
            ▼
Server Function Handler
            │
            ▼
PostgreSQL Database (`Report` Table)
            │
            ▼
Risk Engine Ingestion (Contributes to Route Safety Scoring)
```

## Data Used

- `Report` attributes: `user_id`, `title`, `location`, `time_ago`, `distance_away`, `risk_level`, `created_at`.
- Privacy flags (`User.priv_anonymous_reports`).

## Security Considerations

- Anonymization: Scrub personally identifiable information (PII) before surfacing reports on public community feeds.
- Spam & Abuse Prevention: Rate limit report creation per user to prevent false alarm manipulation.

## Limitations

- Evidence media uploads (images and audio files) currently use placeholder workflows; object storage (e.g., AWS S3 / Cloudflare R2) is required for production media retention.

## Production Implementation

- S3-compatible pre-signed URLs for direct, encrypted client-to-storage media uploads.
- Automated NLP classification using sentiment and keyword models to detect urgent threats.

## Future Enhancements

- Integration with municipal municipal grievance portals for civic issues (e.g., broken street lamps automatically reported to city councils).

---

## Cross References

- [Community Safety Network](community-safety.md)
- [Incident Intelligence](../ai/incident-intelligence.md)
- [Database Reports Reference](../database/reports.md)

# Community Safety Network — Feature Specifications

## 1. Overview of Implemented Features

The **SHEield AI Community Safety Network** provides a robust, real-time safety ecosystem for urban commuters. Below is the detailed specification of all functional capabilities implemented in the codebase.

---

## 2. Community Safety Reports

### Description

Enables authenticated users to report environmental safety concerns, infrastructure failures, or active hazards directly into the platform.

### Report Attributes

- **Category:** Categorized into standard safety domain enums.
- **Title:** Concise summary (min 3 chars, max 100 chars).
- **Description:** Contextual explanation with safe alternate advice (min 5 chars, max 500 chars).
- **Location Name:** Human-readable landmark or intersection (min 2 chars, max 120 chars).
- **Geotag Coordinates:** Validated latitude (`-90` to `90`) and longitude (`-180` to `180`).
- **Severity Rating:** `LOW`, `MODERATE`, `HIGH`, or `CRITICAL`.
- **Status Lifecycle:** `PENDING` $\rightarrow$ `UNDER_REVIEW` $\rightarrow$ `VERIFIED` $\rightarrow$ `RESOLVED` (or `REJECTED`).
- **Evidence URL:** Optional HTTPS media link for photos, video clips, or audio.
- **Timestamps:** Automatic `created_at`, `updated_at`, and `resolved_at` tracking.

---

## 3. Supported Report Categories

| Category Enum         | Display Name        | Standard Use Case                                                 |
| :-------------------- | :------------------ | :---------------------------------------------------------------- |
| `POOR_LIGHTING`       | Poor Lighting       | Dark alleys, blown street lamps, non-functioning transit lights   |
| `SUSPICIOUS_ACTIVITY` | Suspicious Activity | Unidentified loitering, intimidation, or aggressive behavior      |
| `HARASSMENT`          | Harassment          | Verbal catcalling, stalking, or physical intimidation             |
| `UNSAFE_ROAD`         | Unsafe Road         | Broken sidewalks, dangerous construction detours, potholes        |
| `TRANSPORT_ISSUE`     | Transport Issue     | Unregistered transit operators, unsafe bus stops, surge scams     |
| `CROWDED_AREA`        | Crowded Area        | Dangerous pinch points, stampede risks, overwhelming crowds       |
| `MISSING_PERSON`      | Missing Person      | Urgent local missing person notices with police case references   |
| `INFRASTRUCTURE`      | Infrastructure      | Waterlogging, exposed electrical wiring, structural hazards       |
| `SAFE_HAVEN`          | Safe Haven          | 24/7 verified police kiosks, well-lit hospitals, emergency booths |
| `OTHER`               | Other Concern       | Any uncategorized safety hazard requiring commuter caution        |

---

## 4. Location-Based Discovery & Search

### Dynamic Radius & Landmark Search

- Real-time text search across report `title`, `description`, and `location_name` with case-insensitive matching (`mode: "insensitive"` in Prisma).
- Geographic sorting prioritizing active nearby incidents.
- Category filtering tabs allow instant single-click switching between `ALL`, `Poor Lighting`, `Suspicious Activity`, `Harassment`, `Unsafe Road`, `Transport Issue`, and `Safe Haven`.

---

## 5. Community Verification (Confirmations)

### Decentralized Crowd Validation

- Any authenticated commuter can confirm a report if they have personally observed the condition.
- **Uniqueness Guarantee:** Enforced at the database level via `@@unique([report_id, user_id])` on the `CommunityVerification` table. A user cannot vote multiple times.
- **Toggle Mechanism:** Clicking "Confirm" toggles verification on/off with optimistic UI responsiveness.
- **Auto-Promotion Rule:** If an unverified `PENDING` report receives **5 or more distinct community confirmations**, the system automatically promotes its status to `VERIFIED`.
- **Author Notification:** The original reporter receives an automated in-app notification when another user confirms their report.

---

## 6. Report Disputes

### Inaccuracy Reporting

- When conditions have changed (e.g. street lights repaired, detour cleared) or a report is inaccurate, users can submit a dispute.
- **1-Per-User Constraint:** Unique constraint prevents users from spamming disputes.
- **Dispute Escalation:** When a report accumulates **5 or more disputes**, the system automatically demotes or transitions its status to `UNDER_REVIEW` for moderator inspection.
- **Dispute Mutual Exclusivity:** Submitting a dispute automatically removes any previous positive confirmation by the same user.

---

## 7. Content Flagging & Abuse Reporting

### Moderation Flagging Modal

Users can flag inappropriate submissions through the flag modal by selecting one of the supported reasons:

1. `False information`
2. `Spam or commercial advertising`
3. `Harassment or targeted abuse`
4. `Privacy violation / Personal data exposure`
5. `Offensive or hateful content`
6. `Other safety concern`

Flags are upserted into the `CommunityFlag` table and presented to administrators.

---

## 8. Interactive Community Safety Map

### Visual Mapping System

- Custom interactive SVG visualizer scaling geographic coordinates to canvas viewports.
- **Severity-Coded Markers:**
  - **Red / Coral (`HIGH`, `CRITICAL`):** Pulse ring indicator for high-risk hazards.
  - **Amber / Orange (`MODERATE`):** Warning pin for transit issues or poor lighting.
  - **Emerald / Green (`LOW`, `SAFE_HAVEN`, `RESOLVED`):** Safe zones, 24/7 booths, and cleared roads.
- **Interactive Marker Detail Card:** Clicking any marker reveals a summary popup with title, category, severity badge, confirmations count, location, and action links.
- **Map Filter Toolbar:** Quick toggle between `ALL`, `SAFE`, `CAUTION`, `HIGH RISK`, and `FACILITIES`.

---

## 9. Dynamic Area Safety Score

### Live Safety Calculation

- Bounded score between `60` and `100` calculated on every query.
- Evaluates total nearby reports, high-risk incident ratios, community confirmation ratios, and resolved status offsets.
- Classifies score status as:
  - `GOOD` (Score $\ge 80$) $\rightarrow$ Safe for solo commuting.
  - `MODERATE` (Score $70 - 79$) $\rightarrow$ Recommended vigilance and primary route adherence.
  - `HIGH ALERT` (Score $< 70$) $\rightarrow$ Caution advised; active alerts present.

---

## 10. User Contribution Statistics

### Real-Time User Metrics

The database dynamically computes each logged-in user's safety impact:

- **Reports Submitted:** Total count of reports authored by the user.
- **Reports Verified:** Submissions by the user that achieved `VERIFIED` or `RESOLVED` status.
- **Helpful Confirmations:** Count of other commuters' reports confirmed by the user.
- **Community Impact Score (People Helped):** Dynamic formula computing estimated commuters protected based on submitted reports and verifications.

---

## 11. Modal Interfaces

### Report Creation Modal

- Form with category dropdown, title, description, location string, severity selection, and optional media upload/URL.
- Frontend validation ensuring character limits and valid inputs before submission.
- Real-time duplicate detection warning if a similar report exists within the vicinity.

### Dispute & Flagging Modals

- Clean, focused dialog with reason selection radio buttons, additional text explanation, and immediate feedback confirmation.

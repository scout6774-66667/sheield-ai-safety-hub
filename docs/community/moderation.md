# Community Safety Network — Moderation Workflow & Governance

## 1. Governance Principles

The SHEield AI Community Safety Network operates under a dual-layer validation model:

1. **Decentralized Community Signals:** Fast, peer-to-peer verification and dispute signals from everyday commuters.
2. **Administrative Moderation:** Authoritative platform oversight responsible for content sanitation, resolution tracking, and platform integrity.

> **Important Platform Disclaimer:**
> **Community Verification** represents peer commuter consensus and crowd confidence. It is **NOT** an official law-enforcement, government, or municipal confirmation. Official dispatches remain the domain of emergency authorities.

---

## 2. Report Status Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING: User Submits Report

    PENDING --> VERIFIED: 5+ Community Confirmations OR Admin Approval
    PENDING --> UNDER_REVIEW: 5+ Disputes OR Community Flags
    PENDING --> REJECTED: Admin Moderation

    UNDER_REVIEW --> VERIFIED: Admin Approval / Resolution
    UNDER_REVIEW --> REJECTED: Admin Moderation (Spam/False)

    VERIFIED --> UNDER_REVIEW: Accumulation of Disputes
    VERIFIED --> RESOLVED: Hazard Cleared / Admin Resolution

    RESOLVED --> [*]
    REJECTED --> [*]
```

---

## 3. Status Definitions

| Status         | Meaning                                                                     | Commuter Visibility                             |
| :------------- | :-------------------------------------------------------------------------- | :---------------------------------------------- |
| `PENDING`      | Newly submitted report; awaiting peer validation or administrative review.  | Visible with "Pending Review" badge.            |
| `UNDER_REVIEW` | Report flagged for moderation due to disputes, flags, or high severity.     | Visible with amber caution badge.               |
| `VERIFIED`     | Validated by $\ge 5$ community confirmations or approved by platform admin. | Highlighted as verified community intelligence. |
| `RESOLVED`     | Hazard cleared, infrastructure repaired, or safe zone established.          | Marked as green resolved indicator.             |
| `REJECTED`     | Identified as spam, false alarm, or inappropriate; excluded from feed.      | Hidden from public map and feed.                |

---

## 4. Moderation Triggers & Escalation

### Automatic Escalations

1. **Auto-Promotion Threshold:** When a `PENDING` report receives **5 unique confirmations**, its status automatically upgrades to `VERIFIED`.
2. **Dispute Re-Review Threshold:** When a report receives **5 unique disputes**, its status transitions to `UNDER_REVIEW` to prevent misleading commuters.
3. **High-Severity Alert:** Submissions marked `CRITICAL` or `HIGH` are immediately surfaced on the active alerts dashboard for priority review.

### Administrative Action Matrix

Administrators access the moderation controls to execute the following actions:

- **Verify / Approve:** Elevates reports directly to `VERIFIED`.
- **Resolve:** Transitions hazard to `RESOLVED` when local authorities or commuters report the condition has cleared.
- **Reject / Remove:** Marks inaccurate, defamatory, or abusive reports as `REJECTED` or deletes them permanently via `deleteCommunityReport`.
- **Inspect Evidence:** Reviews attached images, audio, or video evidence URLs.

---

## 5. Audit Logging & Notification Feedback

Every administrative moderation event generates a traceable record:

1. **Database Update:** Status updated in `CommunityReport` with corresponding `updated_at` and `resolved_at` timestamps.
2. **Reporter Notification:** An automated in-app `Notification` is delivered to the original report author informing them of the status change (e.g. _"Your community safety report 'Street Lighting Outage' status is now VERIFIED."_).

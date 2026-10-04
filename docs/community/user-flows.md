# Community Safety Network — End-to-End User Flows

## Flow 1: Accessing the Community Safety Network

```mermaid
sequenceDiagram
    autonumber
    actor User as Commuter
    participant App as Dashboard UI
    participant Server as community.server.ts
    participant DB as PostgreSQL

    User->>App: Clicks "Community" in Sidebar
    App->>Server: getCommunityData({ category: "ALL", search: "" })
    Server->>Server: Verify 'sheield_session' JWT
    Server->>DB: Query reports, user stats, and contributions
    DB-->>Server: Return active dataset
    Server->>Server: Compute Area Safety Score & Contribution totals
    Server-->>App: JSON { reports, stats, userContribution }
    App-->>User: Render KPI cards, Safety Map, and Incident Feed
```

---

## Flow 2: Creating a Community Safety Report

```mermaid
sequenceDiagram
    autonumber
    actor User as Commuter
    participant UI as CommunityView.tsx
    participant Server as community.server.ts
    participant DB as PostgreSQL

    User->>UI: Clicks "+ Report a Safety Issue"
    UI-->>User: Opens Report Creation Modal
    User->>UI: Fills Category, Title, Description, Location & Severity
    User->>UI: Clicks "Submit Safety Report"
    UI->>Server: createCommunityReport(payload)
    Server->>Server: Verify rate limit (<5 reports/hr)
    Server->>DB: Check for duplicate report within 2 hours
    Server->>DB: Execute $transaction: create CommunityReport (PENDING) + CommunityVerification (Author) + Notification
    DB-->>Server: Return created report record
    Server-->>UI: { success: true, report }
    UI->>UI: Add new report to feed with PENDING badge
    UI-->>User: Toast: "Safety report submitted successfully!"
```

---

## Flow 3: Verifying / Confirming a Report

```mermaid
sequenceDiagram
    autonumber
    actor User as Commuter
    participant UI as CommunityView.tsx
    participant Server as community.server.ts
    participant DB as PostgreSQL

    User->>UI: Clicks "Confirm" on a Report Card
    UI->>UI: Optimistically toggle confirmed state & increment count (+1)
    UI->>Server: toggleVerifyCommunityReport({ reportId })
    Server->>Server: Authenticate user session
    Server->>DB: Check existing CommunityVerification row
    alt Already Verified
        Server->>DB: Delete verification & decrement count
    else Not Verified
        Server->>DB: Insert verification, remove any dispute & increment count
        Server->>DB: Check if count >= 5 (Auto-promote to VERIFIED)
        Server->>DB: Create Notification for author
    end
    DB-->>Server: Transaction committed
    Server-->>UI: { success: true, verified: true, verification_count }
    UI-->>User: Toast: "Report confirmed! Your verification helps nearby commuters."
```

---

## Flow 4: Disputing an Inaccurate Report

```mermaid
sequenceDiagram
    autonumber
    actor User as Commuter
    participant UI as CommunityView.tsx
    participant Server as community.server.ts
    participant DB as PostgreSQL

    User->>UI: Clicks "Dispute" on a Report Card
    User->>UI: Submits reason in prompt dialog
    UI->>Server: disputeCommunityReport({ reportId, reason })
    Server->>DB: Check if user already disputed
    Server->>DB: Insert CommunityDispute & remove existing verification
    Server->>DB: Increment dispute_count
    Server->>DB: If disputes >= 5 -> update status to UNDER_REVIEW
    DB-->>Server: Transaction committed
    Server-->>UI: { success: true, disputed: true }
    UI-->>User: Toast: "Feedback noted. SHEield AI moderators will re-verify this report."
```

---

## Flow 5: Flagging Inappropriate Content

```mermaid
sequenceDiagram
    autonumber
    actor User as Commuter
    participant UI as CommunityView.tsx
    participant Server as community.server.ts
    participant DB as PostgreSQL

    User->>UI: Clicks "Flag" icon on Report Card
    UI-->>User: Opens Flag Content Modal
    User->>UI: Selects reason (e.g. "False information") and submits
    UI->>Server: flagCommunityReport({ reportId, reason, details })
    Server->>DB: Upsert row in CommunityFlag
    DB-->>Server: Flag recorded
    Server-->>UI: { success: true }
    UI-->>User: Toast: "Report flagged for moderation review."
```

---

## Flow 6: Administrative Moderation & Resolution

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrator
    participant UI as CommunityView.tsx
    participant Server as community.server.ts
    participant DB as PostgreSQL

    Admin->>UI: Selects status change (e.g. "RESOLVED" or "VERIFIED")
    UI->>Server: moderateCommunityReport({ reportId, status: "RESOLVED" })
    Server->>DB: Verify user role is ADMIN or MODERATOR
    Server->>DB: Update CommunityReport status & set resolved_at timestamp
    Server->>DB: Create in-app Notification for report author
    DB-->>Server: Update committed
    Server-->>UI: { success: true, report }
    UI-->>Admin: Toast: "Report status updated to RESOLVED."
```

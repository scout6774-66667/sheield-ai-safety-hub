# Community Safety Network — Server Functions & API Reference

## Architectural Standard

All backend operations in the SHEield AI Community module are exposed as type-safe **TanStack Start Server Functions** defined in [`src/lib/community.server.ts`](file:///Users/sohamghosh/sheield-ai-safety-hub/src/lib/community.server.ts). They are invoked via RPC calls from the frontend and execute in an isolated server environment with automatic request context, cookie parsing, and session verification.

---

## 1. `getCommunityData`

### Purpose

Fetches filtered community reports, KPI dashboard statistics, dynamic area safety score, user contribution counts, and current user verification state.

- **Method:** `GET` (via `createServerFn({ method: "GET" })`)
- **Authentication:** Required (extracts user session from `sheield_session` cookie).

### Input Validation

```typescript
{
  category?: string;  // e.g. "POOR_LIGHTING", "ALL"
  status?: string;    // e.g. "VERIFIED", "ALL"
  search?: string;    // text search query
  radius?: number;    // optional radius in km
  lat?: number;       // optional center latitude
  lng?: number;       // optional center longitude
}
```

### Database Operations

1. Queries authenticated user role and profile.
2. Checks report count; if zero, auto-seeds initial demo records for the baseline area.
3. Queries up to 50 matching `CommunityReport` records ordered by `created_at desc`.
4. Includes relational joins on `verifications`, `disputes`, and `flags` matching the current `userId`.
5. Calculates real-time user contribution metrics (`reportsSubmitted`, `reportsVerified`, `helpfulConfirmations`, `peopleHelped`).
6. Evaluates dynamic Area Safety Score with recency penalties and resolved status boosts.

### Response

```typescript
{
  success: true,
  currentUser: { id: string, full_name: string, role: string, membership: string },
  reports: CommunityReportItem[],
  stats: {
    totalNearbyReports: number,
    verifiedReportsCount: number,
    activeAlertsCount: number,
    resolvedCount: number,
    areaSafetyScore: number,
    scoreStatus: "GOOD" | "MODERATE" | "HIGH ALERT"
  },
  userContribution: {
    reportsSubmitted: number,
    reportsVerified: number,
    helpfulConfirmations: number,
    peopleHelped: number
  }
}
```

---

## 2. `createCommunityReport`

### Purpose

Creates a new crowdsourced safety report with duplicate checking, rate limiting, and author confirmation.

- **Method:** `POST`
- **Authentication:** Required

### Input Validation Schema (`Zod`)

```typescript
z.object({
  category: z.enum([
    "POOR_LIGHTING",
    "SUSPICIOUS_ACTIVITY",
    "HARASSMENT",
    "UNSAFE_ROAD",
    "TRANSPORT_ISSUE",
    "CROWDED_AREA",
    "MISSING_PERSON",
    "INFRASTRUCTURE",
    "SAFE_HAVEN",
    "OTHER",
  ]),
  title: z.string().min(3).max(100),
  description: z.string().min(5).max(500),
  location_name: z.string().min(2).max(120),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  severity: z.enum(["LOW", "MODERATE", "HIGH", "CRITICAL"]).default("MODERATE"),
  evidence_url: z.string().url().optional().or(z.literal("")),
});
```

### Execution Logic & Safeguards

1. **Rate Limiting:** Enforces a maximum of 5 reports per hour per user.
2. **Duplicate Detection:** Queries for identical category reports in the same landmark vicinity within the last 2 hours.
3. **Transaction Execution (`$transaction`):**
   - Creates `CommunityReport` with initial status `PENDING`.
   - Adds author's initial verification record in `CommunityVerification`.
   - Creates a database `Notification` confirming report submission.

---

## 3. `toggleVerifyCommunityReport`

### Purpose

Toggles community confirmation for a report. Enforces strict 1-per-user uniqueness.

- **Method:** `POST`
- **Authentication:** Required

### Input Validation

```typescript
z.object({
  reportId: z.string().uuid(),
});
```

### Execution Logic

Executed within a Prisma ACID transaction:

1. If user already verified $\rightarrow$ Deletes `CommunityVerification` row and decrements `CommunityReport.verification_count`.
2. If not verified $\rightarrow$ Inserts `CommunityVerification` row, deletes any prior `CommunityDispute` by the same user, and increments `verification_count`.
3. **Auto-Promotion:** If `verification_count >= 5` and status is `PENDING`, automatically upgrades status to `VERIFIED`.
4. **Notification:** Sends an in-app notification to the original report author.

---

## 4. `disputeCommunityReport`

### Purpose

Submits inaccuracy feedback for a community report.

- **Method:** `POST`
- **Authentication:** Required

### Input Validation

```typescript
z.object({
  reportId: z.string().uuid(),
  reason: z.string().max(200).optional(),
});
```

### Execution Logic

1. Checks for existing dispute (prevents multi-disputing).
2. Inserts `CommunityDispute` row.
3. Removes any existing positive verification by the user on that report.
4. Increments `dispute_count`.
5. **Moderation Trigger:** If disputes reach $\ge 5$, automatically updates report status to `UNDER_REVIEW`.

---

## 5. `flagCommunityReport`

### Purpose

Flags abusive, inappropriate, or privacy-violating content for administrator review.

- **Method:** `POST`
- **Authentication:** Required

### Input Validation

```typescript
z.object({
  reportId: z.string().uuid(),
  reason: z.string().min(2).max(100),
  details: z.string().max(300).optional(),
});
```

### Execution Logic

Upserts record in `CommunityFlag` table mapped to `report_id` and `user_id`.

---

## 6. `deleteCommunityReport`

### Purpose

Deletes a community report. Allowed only for the report author or an administrator.

- **Method:** `POST`
- **Authentication:** Required
- **Authorization:** Author (`report.user_id === userId`) or Admin (`user.role === "ADMIN"`).

### Input Validation

```typescript
z.object({
  reportId: z.string().uuid(),
});
```

---

## 7. `moderateCommunityReport`

### Purpose

Administrative endpoint to transition report status and resolve issues.

- **Method:** `POST`
- **Authentication:** Required
- **Authorization:** Administrator / Moderator only (`user.role === "ADMIN" || "MODERATOR"`).

### Input Validation

```typescript
z.object({
  reportId: z.string().uuid(),
  status: z.enum(["PENDING", "UNDER_REVIEW", "VERIFIED", "RESOLVED", "REJECTED"]),
});
```

### Execution Logic

1. Verifies administrative permissions; throws `Forbidden` if unauthorized.
2. Updates `CommunityReport.status` and sets `resolved_at` if status is `RESOLVED`.
3. Generates database `Notification` informing the author of the status update.

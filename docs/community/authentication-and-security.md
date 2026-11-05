# Community Safety Network — Authentication, Authorization & Security

## 1. Authentication Architecture

The Community module relies strictly on the existing **SHEield AI Authentication System**. No second authentication system or alternate credential store is created.

### Session Identification Flow

1. Upon logging in via Firebase Auth / Email / Password, a cryptographically signed JWT session cookie named `sheield_session` is set (HTTP-only, Secure, SameSite).
2. When any Community server function is called, the server reads `getCookie("sheield_session")`.
3. The JWT payload is verified against the server secret via `verifyJWT(token)`.
4. The verified `userId` is extracted and used for all database operations.
5. **Zero Trust for Client User IDs:** The backend never trusts a `userId` supplied in request payloads or URL parameters.

```mermaid
sequenceDiagram
    participant Browser as Client Browser
    participant Server as TanStack Start Server
    participant Auth as Auth Server (verifyJWT)
    participant DB as PostgreSQL Database

    Browser->>Server: Call createCommunityReport(data) + Cookie
    Server->>Server: Extract 'sheield_session' Cookie
    Server->>Auth: verifyJWT(token)
    alt Invalid / Expired Token
        Auth-->>Server: null
        Server-->>Browser: Error("Unauthorized: Invalid session")
    else Valid Token
        Auth-->>Server: payload { userId, email }
        Server->>DB: Query User where id = payload.userId
        Server->>DB: Execute Action with verified userId
        DB-->>Server: Result
        Server-->>Browser: JSON { success: true }
    end
```

---

## 2. Role-Based Access Control (RBAC)

The Community module implements strict authorization boundaries:

| Action                         | Authenticated User |  Report Author  | Moderator / Admin |
| :----------------------------- | :----------------: | :-------------: | :---------------: |
| **Browse Reports & Map**       |         ✅         |       ✅        |        ✅         |
| **Submit Safety Report**       |         ✅         |       ✅        |        ✅         |
| **Verify / Confirm Report**    |         ✅         |       ✅        |        ✅         |
| **Dispute Report**             |         ✅         |       ✅        |        ✅         |
| **Flag Inappropriate Content** |         ✅         |       ✅        |        ✅         |
| **Delete Report**              |         ❌         | ✅ (Own report) |  ✅ (Any report)  |
| **Moderate / Change Status**   |         ❌         |       ❌        |        ✅         |
| **Resolve Incident**           |         ❌         |       ❌        |        ✅         |

---

## 3. Server-Side Validation

All server function payloads are validated using **Zod** before reaching business logic or database queries:

```typescript
// Strict coordinate range validation
latitude: z.number().min(-90).max(90).optional();
longitude: z.number().min(-180).max(180).optional();

// Text length boundaries
title: z.string().min(3).max(100);
description: z.string().min(5).max(500);
location_name: z.string().min(2).max(120);

// Strict Enum membership
severity: z.enum(["LOW", "MODERATE", "HIGH", "CRITICAL"]);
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
]);
```

---

## 4. Privacy & Personal Data Protection

To protect commuter privacy and prevent real-world retaliation or stalking:

1. **No Personal Contact Details Exposed:** Community feeds never display a reporter's phone number, email address, home address, or IP address.
2. **Landmark Geocoding:** Location is displayed as a public landmark (e.g. "Salt Lake, Sector V") rather than a private residential coordinate.
3. **Anonymized Author Display:** Public cards show only the verified first name or community avatar badge.

---

## 5. Abuse Prevention & Anti-Spam Controls

### 1. Rate Limiting

- A user can create a maximum of **5 reports per hour**. Exceeding this threshold throws an immediate rate-limit error.

### 2. Duplicate Detection

- Before creating a new report, the system queries for existing reports with the same category in the same landmark vicinity within the last **2 hours**. If detected, the user is notified so they can confirm the existing report rather than fragmenting community data.

### 3. Sybil & Multi-Vote Protection

- `@@unique([report_id, user_id])` on `CommunityVerification` prevents a single user or bot from inflating verification counts.
- `@@unique([report_id, user_id])` on `CommunityDispute` prevents dispute flooding.

### 4. Injection & Mass Assignment Prevention

- Prisma ORM generates parameterized SQL queries, eliminating SQL injection risks.
- Explicit field mapping in server functions prevents mass assignment vulnerabilities.

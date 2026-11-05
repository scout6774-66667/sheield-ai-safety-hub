# Community Safety Network — Database Schema & Prisma Models

## Overview

The Community Safety Network stores all data inside the existing **PostgreSQL (Neon)** database using **Prisma ORM**. The data model extends the central `User` entity, ensuring unified user records, referential integrity, and cascading deletions.

---

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ CommunityReport : "authors"
    User ||--o{ CommunityVerification : "confirms"
    User ||--o{ CommunityDispute : "disputes"
    User ||--o{ CommunityFlag : "flags"
    User ||--o{ Notification : "receives"

    CommunityReport ||--o{ CommunityVerification : "receives"
    CommunityReport ||--o{ CommunityDispute : "receives"
    CommunityReport ||--o{ CommunityFlag : "receives"

    User {
        string id PK
        string email UK
        string full_name
        string role
        string membership
    }

    CommunityReport {
        string id PK
        string user_id FK
        enum category
        string title
        string description
        string location_name
        float latitude
        float longitude
        enum status
        enum severity
        int verification_count
        int dispute_count
        string evidence_url
        datetime created_at
        datetime updated_at
        datetime resolved_at
    }

    CommunityVerification {
        string id PK
        string report_id FK
        string user_id FK
        datetime created_at
    }

    CommunityDispute {
        string id PK
        string report_id FK
        string user_id FK
        string reason
        datetime created_at
    }

    CommunityFlag {
        string id PK
        string report_id FK
        string user_id FK
        string reason
        string details
        datetime created_at
    }

    Notification {
        string id PK
        string user_id FK
        string title
        string message
        boolean read
        datetime created_at
    }
```

---

## Model Definitions

### 1. `CommunityReport` Model

Stores individual crowdsourced safety incidents, infrastructure issues, and safe havens.

```prisma
model CommunityReport {
  id                 String                  @id @default(uuid())
  user_id            String
  category           CommunityReportCategory @default(OTHER)
  title              String
  description        String
  location_name      String?
  latitude           Float?
  longitude          Float?
  status             CommunityReportStatus   @default(PENDING)
  severity           CommunityReportSeverity @default(MODERATE)
  verification_count Int                     @default(0)
  dispute_count      Int                     @default(0)
  evidence_url       String?
  created_at         DateTime                @default(now())
  updated_at         DateTime                @updatedAt
  resolved_at        DateTime?

  user               User                    @relation(fields: [user_id], references: [id], onDelete: Cascade)
  verifications      CommunityVerification[]
  disputes           CommunityDispute[]
  flags              CommunityFlag[]

  @@index([user_id])
  @@index([status])
  @@index([category])
  @@index([created_at])
  @@index([severity])
}
```

#### Field Specifications:

- `id`: UUID primary key.
- `user_id`: Foreign key referencing `User.id` with `onDelete: Cascade`.
- `category`: Categorical enum for query indexing and filtering.
- `title` & `description`: Sanitized text describing the incident and suggested commuter detours.
- `location_name`: Human-readable landmark string (e.g., "Park Street Metro, Kolkata").
- `latitude` & `longitude`: Geolocation floats used for radius filtering and map rendering.
- `status`: Lifecycle moderation state.
- `severity`: Hazard intensity (`LOW`, `MODERATE`, `HIGH`, `CRITICAL`).
- `verification_count`: Denormalized count synchronized transactionally for high-performance reading.
- `dispute_count`: Denormalized dispute count updated on verified feedback.
- `evidence_url`: Secure URL for supporting media.
- `resolved_at`: Timestamp marked upon administrative resolution or status completion.

---

### 2. `CommunityVerification` Model

Enforces unique community confirmations and tracks voter identity.

```prisma
model CommunityVerification {
  id         String          @id @default(uuid())
  report_id  String
  user_id    String
  created_at DateTime        @default(now())

  report     CommunityReport @relation(fields: [report_id], references: [id], onDelete: Cascade)
  user       User            @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@unique([report_id, user_id])
  @@index([report_id])
  @@index([user_id])
}
```

#### Key Constraint:

- `@@unique([report_id, user_id])`: **Crucial security invariant**. Guarantees at the database level that no user can verify the same report more than once. Any duplicate insert attempts are rejected immediately by PostgreSQL.

---

### 3. `CommunityDispute` Model

Tracks community reports marked as inaccurate or resolved.

```prisma
model CommunityDispute {
  id         String          @id @default(uuid())
  report_id  String
  user_id    String
  reason     String?
  created_at DateTime        @default(now())

  report     CommunityReport @relation(fields: [report_id], references: [id], onDelete: Cascade)
  user       User            @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@unique([report_id, user_id])
  @@index([report_id])
  @@index([user_id])
}
```

#### Key Constraint:

- `@@unique([report_id, user_id])`: Enforces one dispute per user per report.

---

### 4. `CommunityFlag` Model

Stores flagged reports submitted to the moderation queue.

```prisma
model CommunityFlag {
  id         String          @id @default(uuid())
  report_id  String
  user_id    String
  reason     String
  details    String?
  created_at DateTime        @default(now())

  report     CommunityReport @relation(fields: [report_id], references: [id], onDelete: Cascade)
  user       User            @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@unique([report_id, user_id])
  @@index([report_id])
  @@index([user_id])
}
```

---

## Database Enums

### 1. `CommunityReportCategory`

```prisma
enum CommunityReportCategory {
  POOR_LIGHTING
  SUSPICIOUS_ACTIVITY
  HARASSMENT
  UNSAFE_ROAD
  TRANSPORT_ISSUE
  CROWDED_AREA
  MISSING_PERSON
  INFRASTRUCTURE
  SAFE_HAVEN
  OTHER
}
```

### 2. `CommunityReportStatus`

```prisma
enum CommunityReportStatus {
  PENDING
  UNDER_REVIEW
  VERIFIED
  RESOLVED
  REJECTED
}
```

### 3. `CommunityReportSeverity`

```prisma
enum CommunityReportSeverity {
  LOW
  MODERATE
  HIGH
  CRITICAL
}
```

---

## Indexing Strategy

To guarantee high query throughput and sub-millisecond lookups on large datasets:

1. `@@index([user_id])`: Optimizes user contribution aggregation and profile queries.
2. `@@index([status])`: Speeds up active vs resolved report lookups.
3. `@@index([category])`: Enables fast category filter switching.
4. `@@index([created_at])`: Accelerates recency sorting and time-decay calculations.
5. `@@index([severity])`: Speeds up high-risk alert queries and emergency escalations.

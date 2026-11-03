# Community Safety Network — Architecture & Technical Design

## Architectural Overview

The **SHEield AI Community Safety Network** is implemented as a full-stack, server-authoritative system built on **TanStack Start**, **React 19**, **Prisma ORM**, and **PostgreSQL (Neon)**.

The architecture strictly avoids duplicate microservices, secondary databases, or unauthenticated client-side state mutations. All mutations and sensitive queries execute through type-safe TanStack Start server functions using cryptographically verified JWT session tokens.

```mermaid
flowchart TD
    subgraph Client Layer [Frontend / React 19]
        UI[CommunityView.tsx]
        Route[routes/dashboard.tsx]
        State[Optimistic UI State & Modals]
    end

    subgraph Transport & RPC Layer [TanStack Start RPC]
        ServerFn[community.server.ts Functions]
    end

    subgraph Security & Verification [Server Runtime]
        Cookie[Cookie Parser: sheield_session]
        Auth[verifyJWT / Auth Server]
        RBAC[Role-Based Access Control]
        Zod[Zod Schema Validators]
    end

    subgraph Business Logic & Operations
        Logic[Duplicate Detection / Recency Decay / Rate Limiting]
        Scoring[Area Safety Score Calculator]
    end

    subgraph Data Access Layer [Prisma ORM]
        Prisma[Prisma Client Client & Transactions]
    end

    subgraph Database Layer [PostgreSQL]
        PG[(Neon PostgreSQL Database)]
    end

    UI --> Route
    Route --> State
    State -->|RPC Call| ServerFn
    ServerFn --> Cookie --> Auth --> RBAC --> Zod
    Zod --> Logic --> Scoring
    Scoring --> Prisma
    Prisma -->|Raw SQL / ACID Transactions| PG
    PG --> Prisma --> ServerFn --> State --> UI
```

---

## Technical Stack

| Layer                         | Technology                                  | Purpose                                                |
| :---------------------------- | :------------------------------------------ | :----------------------------------------------------- |
| **Frontend Framework**        | React 19 + TanStack Router                  | Component tree, interactive modals, responsive states  |
| **Full-Stack Meta-Framework** | TanStack Start                              | Server-side rendering (SSR) and RPC server functions   |
| **Validation**                | Zod                                         | Runtime payload and input validation                   |
| **Authentication**            | JWT (`sheield_session`) + Firebase Auth     | Session verification and identity extraction           |
| **Data Layer**                | Prisma ORM 6.x                              | Schema migrations, type-safe queries, and transactions |
| **Database**                  | PostgreSQL (Neon Cloud)                     | ACID-compliant relational data store with foreign keys |
| **Styling & Animation**       | Tailwind CSS + Framer Motion + Lucide Icons | Responsive UI, animated alerts, and micro-interactions |

---

## File Responsibilities

### 1. `prisma/schema.prisma`

- **Location:** `prisma/schema.prisma`
- **Responsibility:** Defines relational models (`CommunityReport`, `CommunityVerification`, `CommunityDispute`, `CommunityFlag`), database enums (`CommunityReportCategory`, `CommunityReportStatus`, `CommunityReportSeverity`), index strategies, cascading deletes, and unique compound constraints (such as `@@unique([report_id, user_id])`).

### 2. `src/lib/community.server.ts`

- **Location:** `src/lib/community.server.ts`
- **Responsibility:** Houses all server-authoritative backend RPC functions:
  - `getCommunityData`: Multi-criteria search, category filters, auto-seeding demo baseline, dynamic score calculation, and user contribution computation.
  - `createCommunityReport`: Input sanitation, duplicate detection (500m/2h window), rate limiting (5 reports/hr), and database transaction management.
  - `toggleVerifyCommunityReport`: Transactional verification toggle with unique constraint handling and auto-status promotion.
  - `disputeCommunityReport`: Submits dispute feedback, increments dispute counts, and triggers review transitions.
  - `flagCommunityReport`: Persists abuse reports for moderation review.
  - `deleteCommunityReport`: Enforces report ownership or administrator privileges before record removal.
  - `moderateCommunityReport`: Admin-only status updates (`VERIFIED`, `RESOLVED`, `REJECTED`, etc.) with user notification generation.

### 3. `src/components/dashboard/CommunityView.tsx`

- **Location:** `src/components/dashboard/CommunityView.tsx`
- **Responsibility:** The primary client dashboard view for the Community module:
  - Renders 4 high-level KPI stat cards (Nearby Reports, Verified Issues, Active Alerts, Community Impact).
  - Displays dynamic Category Filter pills and real-time Search.
  - Generates the interactive SVG-based Community Safety Map with clickable geotag markers, color-coded severity rings, and marker popups.
  - Presents community report cards with optimistic verification toggling, dispute triggers, content flagging, and direct delete actions.
  - Houses the **"Report a Safety Issue"** and **"Flag Content"** modals.
  - Displays the user's personal contribution breakdown and community safety guidelines.

### 4. `src/routes/dashboard.tsx`

- **Location:** `src/routes/dashboard.tsx`
- **Responsibility:** Top-level authenticated dashboard route:
  - Mounts `CommunityView` when the `activeTab === "Community"`.
  - Passes the authenticated database user context (`dbUser`) and system handlers (e.g. `onTriggerSos`).
  - Preserves sidebar layout, responsive mobile drawer, and bottom-anchored sidebar artwork across all tab transitions.

---

## End-to-End Data Execution Flow

```text
1. Client Action
   User clicks "Confirm / Verify" on a report card in CommunityView.tsx.
   ↓
2. Optimistic UI Update
   Client instantly toggles confirmed state and increments verification count locally.
   ↓
3. RPC Transmission
   TanStack Start executes toggleVerifyCommunityReport({ reportId }).
   ↓
4. Authentication Extraction
   community.server.ts extracts JWT from 'sheield_session' cookie and verifies signature via verifyJWT().
   ↓
5. Authorization & Validation
   Zod verifies UUID format; server verifies user exists in database.
   ↓
6. ACID Transaction Execution
   Prisma executes $transaction:
   - Inserts/Deletes CommunityVerification row (enforcing @@unique).
   - Increments/Decrements CommunityReport.verification_count.
   - Evaluates auto-promotion threshold (>=5 confirmations -> VERIFIED).
   - Generates database notification for report creator.
   ↓
7. Response & Reconciliation
   Server returns updated record; client reconciles state or rolls back on error.
```

# Database Infrastructure & Lifecycle

This document describes the PostgreSQL database integration, connection pooling, migration strategy, and data lifecycle management in **SHEield AI**.

---

## Database Specifications

- **Database Engine**: PostgreSQL `14.0+`
- **Object-Relational Mapping**: Prisma Client `v6.19.x`
- **Client Generation Output**: `src/generated/prisma`
- **Schema Location**: `prisma/schema.prisma`

---

## Connection Singleton (`src/lib/db.ts`)

To avoid creating excessive client instances during development Hot Module Replacement (HMR), Prisma Client is instantiated as a global singleton:

```typescript
import { PrismaClient } from "../generated/prisma";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const db =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
```

---

## Database Management Commands

| Operation              | Command                  | Notes                                                   |
| ---------------------- | ------------------------ | ------------------------------------------------------- |
| Generate Prisma Client | `npx prisma generate`    | Regenerates type-safe TypeScript models                 |
| Push Schema to DB      | `npx prisma db push`     | Rapid prototyping sync without migration files          |
| Create Migration       | `npx prisma migrate dev` | Generates SQL migration scripts for production tracking |
| Open Visual Studio GUI | `npx prisma studio`      | Interactive web interface to view/edit database records |

---

## Auto-Seeding & Initial Data Population

When a new user accesses the safety dashboard (`src/lib/dashboard.server.ts`), the system verifies if associated records exist. If empty, the server automatically populates baseline demonstration records:

1. **User Preferences**: Seeds `risk_alerts: true`, `silent_guardian: true`, `location_sharing: true`.
2. **Journeys**: Seeds realistic recent journeys (e.g., "Salt Lake to Park Street - 8.4 km").
3. **Reports**: Seeds recent local incidents (e.g., "Active security report in Salt Lake Sector V").
4. **Notifications**: Seeds onboarding setup alerts and system notices.
5. **Ride Verifications**: Seeds sample verified ride records with safety scores.

---

## Data Lifecycle & Cascading Rules

The database schema enforces relational integrity with cascading deletes (`onDelete: Cascade`):

- When a `User` record is deleted (e.g., via `deleteUserAccount`), all associated records in `Journey`, `Report`, `Notification`, `UserPreference`, `RideVerification`, and `LoginHistory` are automatically purged by PostgreSQL.

---

## Cross References

- [Prisma Schema Reference](prisma-schema.md)
- [Database Schema Overview](../database/schema-overview.md)
- [Database Deployment Guide](../deployment/database-deployment.md)

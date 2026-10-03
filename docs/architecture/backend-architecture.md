# Backend Architecture

This document details the server architecture, request execution pipeline, data handling, and server function mechanics in **SHEield AI**.

---

## Server Execution Model

SHEield AI employs a full-stack server model powered by **TanStack Start** and the **Nitro** server engine. Instead of maintaining a separate standalone Express/Fastify server, the application utilizes type-safe **Server Functions** that run directly in Node.js or edge environments.

```text
Client Application (Web / Mobile)
               │
               ▼
HTTP Request / RPC Call
               │
               ▼
Session Cookie & JWT Extraction (getCookie("sheield_session"))
               │
               ▼
Cryptographic Token Verification (verifyJWT with jose)
               │
               ▼
Payload Validation (Zod Schemas)
               │
               ▼
Business Logic & Safety Rules
               │
               ▼
Prisma ORM Query Execution
               │
               ▼
PostgreSQL Relational Database
```

---

## Server Function Anatomy

Server functions are declared using `createServerFn` from `@tanstack/react-start`:

```typescript
import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { db } from "./db";
import { verifyJWT } from "./auth.server";

export const updateSafetySettings = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    // 1. Zod input validation and sanitization
    const schema = z.object({
      risk_alerts: z.boolean(),
      silent_guardian: z.boolean(),
    });
    return schema.parse(input);
  })
  .handler(async ({ data }) => {
    // 2. Authentication check
    const token = getCookie("sheield_session");
    if (!token) throw new Error("Unauthorized");

    const payload = await verifyJWT(token);
    if (!payload) throw new Error("Unauthorized");

    // 3. Database operation via Prisma
    const updated = await db.userPreference.update({
      where: { user_id: payload.userId },
      data: { risk_alerts: data.risk_alerts },
    });

    // 4. Return serialized response to client
    return { success: true, settings: updated };
  });
```

---

## Core Server Function Modules

1. **Authentication Handlers (`src/lib/auth.server.ts`)**:
   - `registerUser`: Validates input, hashes password via PBKDF2, stores user in DB, issues JWT session.
   - `loginUser`: Verifies credentials, logs login metadata in `LoginHistory`, issues JWT session.
   - `logoutUser`: Clears the HTTP-only cookie.
   - `requestPasswordReset` & `resetPasswordWithToken`: Generates and validates time-limited password reset tokens.

2. **Dashboard Handlers (`src/lib/dashboard.server.ts`)**:
   - `getDashboardData`: Loads user safety score, active journeys, reports, notifications, and auto-seeds baseline data if empty.
   - `updateUserPreferences`: Updates real-time alert and tracking preferences.
   - `triggerSosAlert`: Creates a high-risk report and dispatches an emergency notification.
   - `saveRideVerification` & `getRideVerifications`: Stores and retrieves vehicle verification audit logs.

3. **Profile Handlers (`src/lib/profile.server.ts`)**:
   - `updatePersonalDetails`: Modifies name, username, email, phone, and date of birth.
   - `updateAddressDetails`: Updates geographic address attributes.
   - `updateEmergencyContacts`: Manages the trusted emergency contact JSON array.
   - `updateMedicalInfo`: Saves blood group, allergies, and emergency medical notes.
   - `changeUserPassword`: Verifies old password and hashes updated password.
   - `updateNotificationPreferences` & `updatePrivacySettings`: Persists granular user switches.
   - `deleteUserAccount`: Cascades user record deletion and destroys active session cookies.

---

## Database Connection Management

Database interactions utilize a singleton Prisma client instance (`src/lib/db.ts`):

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

This prevents connection exhaustion during development Hot Module Replacement (HMR).

---

## Cross References

- [System Architecture Overview](overview.md)
- [Server Functions Reference](../backend/server-functions.md)
- [Prisma Schema Reference](../backend/prisma-schema.md)
- [Authentication Architecture](security-architecture.md)

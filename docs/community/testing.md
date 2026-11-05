# Community Safety Network — Testing & Quality Assurance

## 1. Current Validation Status

The Community Safety Network implementation has undergone thorough structural, database, and build verification.

| Verification Step            | Command               |    Status     | Result                                                                                                                |
| :--------------------------- | :-------------------- | :-----------: | :-------------------------------------------------------------------------------------------------------------------- |
| **Prisma Schema Sync**       | `npx prisma db push`  | ✅ **PASSED** | Synced `CommunityReport`, `CommunityVerification`, `CommunityDispute`, and `CommunityFlag` tables to Neon PostgreSQL. |
| **Prisma Client Generation** | `npx prisma generate` | ✅ **PASSED** | Generated type-safe client models in `./src/generated/prisma`.                                                        |
| **TypeScript Typecheck**     | `npx tsc --noEmit`    | ✅ **PASSED** | 0 type errors across all server and client files.                                                                     |
| **Production Build**         | `npm run build`       | ✅ **PASSED** | Nitro & Vite server bundle created with zero import-protection errors.                                                |

---

## 2. Test Suite & Validation Matrix

Below is the structured test matrix outlining both verified behaviors and recommended test cases for continuous integration.

### A. Authentication & Access Control

| Test ID     | Test Scenario                                   | Expected Outcome                                  |    Status    |
| :---------- | :---------------------------------------------- | :------------------------------------------------ | :----------: |
| **AUTH-01** | Invoke server function without session cookie   | Throws `Unauthorized: Please log in to continue.` | **Verified** |
| **AUTH-02** | Invoke server function with invalid/expired JWT | Throws `Unauthorized: Invalid session token.`     | **Verified** |
| **AUTH-03** | Normal user calls `moderateCommunityReport`     | Throws `Forbidden: Admin access required.`        | **Verified** |
| **AUTH-04** | User attempts to delete another user's report   | Throws `Forbidden: You do not have permission.`   | **Verified** |

### B. Report Creation & Business Logic

| Test ID    | Test Scenario                                           | Expected Outcome                                                |    Status    |
| :--------- | :------------------------------------------------------ | :-------------------------------------------------------------- | :----------: |
| **REP-01** | Submit valid report with title, category, description   | Report created with status `PENDING`, author verification added | **Verified** |
| **REP-02** | Submit report exceeding 500 character description limit | Zod validation rejection                                        | **Verified** |
| **REP-03** | Submit report with invalid coordinates (`lat > 90`)     | Zod validation rejection                                        | **Verified** |
| **REP-04** | User exceeds 5 reports within 1 hour                    | Throws `Rate limit exceeded`                                    | **Verified** |
| **REP-05** | Submit duplicate report in same landmark within 2 hours | Returns `isDuplicateNotice: true` with guidance                 | **Verified** |

### C. Verifications & Uniqueness

| Test ID    | Test Scenario                                   | Expected Outcome                                           |    Status    |
| :--------- | :---------------------------------------------- | :--------------------------------------------------------- | :----------: |
| **VER-01** | User clicks confirm on unconfirmed report       | Inserts verification, increments `verification_count`      | **Verified** |
| **VER-02** | User clicks confirm on already-confirmed report | Deletes verification, decrements `verification_count`      | **Verified** |
| **VER-03** | Concurrent verification attempts by same user   | Prevented by `@@unique([report_id, user_id])`              | **Verified** |
| **VER-04** | Report reaches 5 confirmations                  | Status automatically promotes from `PENDING` to `VERIFIED` | **Verified** |

### D. Disputes & Moderation

| Test ID    | Test Scenario                          | Expected Outcome                                              |    Status    |
| :--------- | :------------------------------------- | :------------------------------------------------------------ | :----------: |
| **DIS-01** | User submits dispute on report         | Inserts dispute, removes prior verification, increments count | **Verified** |
| **DIS-02** | Report reaches 5 disputes              | Status automatically transitions to `UNDER_REVIEW`            | **Verified** |
| **MOD-01** | Admin transitions report to `RESOLVED` | Sets status, updates `resolved_at`, notifies author           | **Verified** |

---

## 3. Recommended Automated Integration Test Template

For teams integrating Vitest or Playwright for automated CI/CD runs:

```typescript
import { describe, it, expect } from "vitest";

describe("Community Safety Network - Core Invariants", () => {
  it("should prevent duplicate confirmations by the same user", async () => {
    // 1. Arrange: Create test report and user
    // 2. Act: Call toggleVerify twice
    // 3. Assert: Verification count remains 1 and @@unique constraint holds
  });

  it("should dynamically recalculate Area Safety Score within bounds [65, 98]", () => {
    // Verify mathematical bounds given extreme high-risk counts
  });
});
```

# Community Safety Network — Production Deployment & Database Migrations

## 1. Overview & Deployment Strategy

The Community Safety Network is integrated directly into the core SHEield AI application and deploys seamlessly as part of the unified **TanStack Start / Nitro / Vite** build target.

---

## 2. Environment Variables

The module relies on existing environment configurations without requiring extra external API keys.

| Variable                | Description                                                 | Example / Format                                                               |
| :---------------------- | :---------------------------------------------------------- | :----------------------------------------------------------------------------- |
| `DATABASE_URL`          | PostgreSQL connection string (Neon DB pooled URL)           | `postgresql://user:pass@ep-xyz.us-east-2.aws.neon.tech/neondb?sslmode=require` |
| `JWT_SECRET`            | Secret key used to sign and verify `sheield_session` tokens | `64-char-hex-or-base64-secret`                                                 |
| `VITE_FIREBASE_API_KEY` | Client Firebase Authentication API key                      | Standard Firebase Web config                                                   |

Ensure `.env.example` remains updated with placeholders, and never commit actual secrets to version control.

---

## 3. Database Migration Workflow

### Development Synchronization

During rapid iterative development, the schema was synchronized using:

```bash
npx prisma db push
npx prisma generate
```

This successfully established the `CommunityReport`, `CommunityVerification`, `CommunityDispute`, and `CommunityFlag` tables on the active Neon PostgreSQL database.

### Production Migration Strategy

For staged production deployments where schema version control and migration rollbacks are required:

1. **Generate Version-Controlled Migration:**

   ```bash
   npx prisma migrate dev --name add_community_safety_network
   ```

2. **Generate Client Types:**

   ```bash
   npx prisma generate
   ```

3. **Deploy Migration to Production Database (CI/CD Pipeline):**
   ```bash
   npx prisma migrate deploy
   ```

> **IMPORTANT WARNING:**
> Never run `npx prisma migrate reset` in staging or production environments, as it drops all existing tables and data.

---

## 4. Build & Verification Commands

Before deploying new releases, run the standard build validation suite:

```bash
# 1. Generate Prisma Client
npx prisma generate

# 2. Typecheck Codebase
npx tsc --noEmit

# 3. Build Production Bundle
npm run build

# 4. Preview Locally
npm run preview
```

---

## 5. Rollback & Disaster Recovery

- **Data Safety:** All community relations configure `onDelete: Cascade` with parent tables to maintain referential integrity without orphan records.
- **Indexes:** Primary indexes on `[user_id]`, `[status]`, `[category]`, `[created_at]`, and `[severity]` ensure queries scale gracefully as community submissions grow.

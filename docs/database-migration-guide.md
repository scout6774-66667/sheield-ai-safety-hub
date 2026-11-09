# SHEield AI - Database Migration Guide

This document outlines the database migration procedure for operators deploying SHEield AI to staging and production environments.

## Architecture & Baseline

The SHEield AI database uses Prisma ORM with PostgreSQL.
The baseline migration is recorded under:
`prisma/migrations/0_init/migration.sql`

## Scenarios

### Scenario A: Greenfield Deployments (New Environment)

For a fresh database without existing tables:

```bash
npx prisma migrate deploy
```

This runs the `0_init` migration and establishes all schemas, enums, tables, and foreign keys.

### Scenario B: Existing Databases (Production / Neon Staging with Pre-existing Data)

If the database was originally provisioned using `prisma db push` or raw SQL scripts, applying `0_init` directly would fail due to object collision ("relation already exists").

To establish the migration history table (`_prisma_migrations`) without resetting existing user data or incidents:

```bash
# 1. Mark the baseline migration as already applied
npx prisma migrate resolve --applied 0_init

# 2. Verify migration status
npx prisma migrate status

# 3. For any subsequent incremental migrations, run
npx prisma migrate deploy
```

## Safety Rules for Operators

1. **Never run `prisma migrate reset` in production or staging.** It drops the public schema and destroys user records.
2. Always ensure `DATABASE_URL` is configured with SSL parameters (`sslmode=require`) in Cloud / Neon environments.
3. Validate schema changes in a local or CI test database before deploying.

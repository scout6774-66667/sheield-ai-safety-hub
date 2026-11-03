# Database Deployment & Migration Guide

This document describes provisioning, deploying, and maintaining the PostgreSQL database for **SHEield AI** in production.

---

## Production Database Provisioning

- **Engine**: PostgreSQL `v14+` (AWS RDS, Supabase, Neon, or Managed DigitalOcean).
- **SSL Mode**: Always enforce `sslmode=require` in production connection strings.
- **Connection Pooling**: Use PgBouncer or native managed connection poolers when scaling concurrent server function instances.

---

## Running Production Migrations

In production CI/CD pipelines, execute Prisma migrations before starting the new application container:

```bash
# Apply pending production migrations
npx prisma migrate deploy
```

_Note: Do not run `prisma db push` in production as it can lead to unintentional schema drift without migration history logs._

---

## Backup & Recovery Strategy

1. **Automated Daily Snapshots**: Retain 30 days of rolling backups.
2. **Point-In-Time Recovery (PITR)**: Enable WAL (Write-Ahead Logging) archiving for sub-5-minute recovery point objectives (RPO).
3. **Disaster Recovery Drills**: Test database restore procedures quarterly.

---

## Cross References

- [Database Architecture Reference](../backend/database.md)
- [Prisma Schema Reference](../backend/prisma-schema.md)
- [Web Deployment Guide](web-deployment.md)

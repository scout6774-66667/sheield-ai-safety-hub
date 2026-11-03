# Production Deployment Checklist

This document provides a comprehensive pre-launch checklist to verify security, reliability, data integrity, and compliance for **SHEield AI**.

---

## 1. Application & Server

- [ ] Build compiles cleanly with `npm run build` without TypeScript errors.
- [ ] Production environment variables (`DATABASE_URL`, `JWT_SECRET`) populated in cloud secret store.
- [ ] `NODE_ENV` set to `production`.
- [ ] HTTPS enforced with TLS 1.3 across all subdomains.
- [ ] Error boundary logging configured to capture unhandled SSR failures without leaking stack traces.

---

## 2. Database & Data Layer

- [ ] Production PostgreSQL database provisioned with private VPC networking.
- [ ] `npx prisma migrate deploy` executed successfully.
- [ ] Automated daily backups and point-in-time recovery (PITR) configured.
- [ ] Database connection limits and pooling configured (PgBouncer).

---

## 3. Authentication & Security

- [ ] High-entropy 512-bit `JWT_SECRET` generated and secured.
- [ ] HTTP-only, secure, sameSite session cookie attributes verified.
- [ ] Rate limiting enabled on authentication endpoints (`/login`, `/signup`).
- [ ] Account deletion flow tested for complete cascading data removal.

---

## 4. Mobile & Offline Readiness

- [ ] Android release APK/AAB compiled and signed with production keystore.
- [ ] Runtime permission flows tested for Location, Camera, and Audio on physical Android devices.
- [ ] ProGuard / R8 code shrinking enabled.
- [ ] Offline local caching and fallback states verified under airplane mode.

---

## 5. Compliance & Privacy

- [ ] Privacy policy and Terms of Service linked from public landing pages.
- [ ] Location privacy switches tested for location masking and ephemeral telemetry handling.
- [ ] Emergency contact notification consent mechanisms in place.

---

## Cross References

- [Web Deployment Guide](web-deployment.md)
- [Database Deployment Guide](database-deployment.md)
- [Android Build Guide](android-build.md)
- [Production Hardening Checklist](../security/production-hardening.md)

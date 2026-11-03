# Production Security Hardening Checklist

This document details required security hardening steps before deploying **SHEield AI** into a public production environment.

---

## 1. Environment & Secret Management

- [ ] Replace development `JWT_SECRET` with a cryptographically secure 512-bit random key.
- [ ] Inject secrets via platform-managed environment stores (e.g., Cloudflare Secrets, AWS Secrets Manager, Kubernetes Secrets) rather than committing `.env` files.
- [ ] Set up automated 90-day secret rotation schedules.

---

## 2. Network & Transport Security

- [ ] Enforce HTTPS (TLS 1.3 only) across all web domains and API gateways.
- [ ] Enable HTTP Strict Transport Security (HSTS) with `preload` and `includeSubDomains`.
- [ ] Set security response headers:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Content-Security-Policy (CSP)` restricting unauthorized script sources.

---

## 3. Authentication & API Protection

- [ ] Implement rate-limiting middleware on `/login`, `/signup`, and `/forgot-password` endpoints (e.g., 5 failed attempts per 15 minutes per IP).
- [ ] Enforce account lockout policies after repeated failed authentication attempts.
- [ ] Migrate password derivation from fixed-salt PBKDF2 to Argon2id with unique per-user salts.

---

## 4. Database Security

- [ ] Restrict PostgreSQL access to private VPC networks; never expose port `5432` to the public internet.
- [ ] Enable PostgreSQL Transparent Data Encryption (TDE) for data-at-rest.
- [ ] Maintain automated, point-in-time daily database backups with encrypted offsite replication.

---

## 5. Mobile Application Hardening

- [ ] Sign Android production builds using a hardware-backed keystore.
- [ ] Enable ProGuard / R8 code obfuscation in `build.gradle.kts` (`isMinifyEnabled = true`).
- [ ] Implement SSL Certificate Pinning on mobile HTTP clients to prevent man-in-the-middle (MITM) proxy interception.

---

## Cross References

- [Security Overview](security-overview.md)
- [Authentication Security](authentication-security.md)
- [Production Deployment Checklist](../deployment/production-checklist.md)

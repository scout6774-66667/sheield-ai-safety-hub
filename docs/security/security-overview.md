# Security Overview & Threat Model

This document outlines the security policies, threat vectors, defense mechanisms, and data boundary protections governing **SHEield AI**.

---

## Core Security Tenets

1. **Confidentiality**: Personal user details, emergency contacts, and location data must only be accessible to the authenticated owner.
2. **Integrity**: Incident reports, ride verification records, and audit histories cannot be tampered with or retroactively modified by unauthorized actors.
3. **Availability**: Critical SOS alerting and local emergency caches must remain functional even under network degradation.

---

## Threat Model & Mitigations

| Threat Vector                    | Potential Impact             | Implemented Mitigation                                                |
| -------------------------------- | ---------------------------- | --------------------------------------------------------------------- |
| Session Token Hijacking          | Account Takeover             | HS256 JWTs stored in `httpOnly`, `SameSite=Lax`, `secure` cookies     |
| SQL Injection                    | Database Compromise          | Type-safe parameterized queries enforced by Prisma ORM                |
| Cross-Site Scripting (XSS)       | DOM Execution / Exfiltration | React 19 JSX auto-escaping; cookies inaccessible to JavaScript        |
| Insecure Direct Object Reference | Unauthorized Profile Access  | Server functions enforce `where: { id: userId }` using session tokens |
| Password Database Leak           | Credential Exposure          | PBKDF2-SHA256 password derivation with 100,000 rounds and salt        |
| Malicious Incident Spam          | Feed Distortion              | Rate limiting and user reputation scoring                             |

---

## Cross References

- [Authentication Security](authentication-security.md)
- [Data Privacy Guide](data-privacy.md)
- [Location Privacy](location-privacy.md)
- [Production Hardening Checklist](production-hardening.md)

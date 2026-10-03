# Security Architecture

This document describes the security controls, authentication mechanisms, cryptographic protocols, data protection policies, and boundary safeguards implemented in **SHEield AI**.

---

## Security Model Overview

SHEield AI manages highly sensitive personal and safety data. The platform implements defense-in-depth principles across all architectural tiers:

```text
+-------------------------------------------------------------------------------+
|                             CLIENT / EDGE SECURITY                            |
|  - Input validation via strict Zod schemas                                    |
|  - HTTP-Only, SameSite=Lax session cookies (mitigates script theft)           |
|  - UI state sanitization                                                      |
+-------------------------------------------------------------------------------+
                                       │
                                       ▼
+-------------------------------------------------------------------------------+
|                           AUTHENTICATION & SESSIONS                           |
|  - HS256 signed JSON Web Tokens (jose library)                                |
|  - 7-day token expiration with explicit revocation on logout                  |
|  - Password derivation: Web Crypto PBKDF2 (100,000 rounds, SHA-256 + salt)    |
+-------------------------------------------------------------------------------+
                                       │
                                       ▼
+-------------------------------------------------------------------------------+
|                            AUTHORIZATION & ACCESS                             |
|  - Server-side session verification on every server function                  |
|  - Scoped data access: users can only query/mutate their own records          |
+-------------------------------------------------------------------------------+
                                       │
                                       ▼
+-------------------------------------------------------------------------------+
|                              PERSISTENCE SECURITY                             |
|  - Parameterized queries via Prisma ORM (prevents SQL Injection)              |
|  - Relational cascade deletion on account removal                             |
+-------------------------------------------------------------------------------+
```

---

## Password Hashing Implementation

Passwords are processed using standard Web Cryptography APIs rather than legacy plaintext algorithms:

```typescript
// Located in src/lib/auth.server.ts
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const salt = encoder.encode("sheield-ai-safety-salt-2026");
  const hashBuffer = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    passwordKey,
    256
  );
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
```

---

## Session Token Management

- **Signing**: Tokens are signed with a high-entropy secret (`JWT_SECRET`) using HS256.
- **Cookie Security Attributes**:
  - `httpOnly: true`: Prevents access via client JavaScript (`document.cookie`), mitigating Cross-Site Scripting (XSS) credential theft.
  - `sameSite: "lax"`: Provides protection against Cross-Site Request Forgery (CSRF).
  - `secure: process.env.NODE_ENV === "production"`: Enforces HTTPS transmission in production environments.
  - `maxAge: 60 * 60 * 24 * 7`: Enforces strict 7-day session lifetime.

---

## Data Boundary & Authorization Checks

All server functions require explicit user identity verification before executing database operations:

```typescript
async function getAuthorizedUserId(): Promise<string> {
  const token = getCookie("sheield_session");
  if (!token) throw new Error("Unauthorized");
  
  const payload = await verifyJWT(token);
  if (!payload || !payload.userId) throw new Error("Unauthorized");
  
  return payload.userId;
}
```

Every database query includes `where: { id: userId }` or `where: { user_id: userId }` to prevent Insecure Direct Object Reference (IDOR) vulnerabilities.

---

## Production Security Roadmap

Before deploying to live production with real users:
1. **Per-User Dynamic Salt**: Upgrade the PBKDF2 hashing implementation to generate unique, cryptographically random 16-byte salts per user record or transition to Argon2id.
2. **Rate Limiting**: Implement token-bucket rate limiting on `/login`, `/signup`, and `/forgot-password` endpoints to prevent brute-force credential stuffing.
3. **Database Encryption at Rest**: Enable PostgreSQL Transparent Data Encryption (TDE) for medical and emergency contact columns.
4. **Content Security Policy (CSP)**: Configure strict HTTP response headers restricting script and media execution domains.

---

## Cross References

- [Authentication Security](../security/authentication-security.md)
- [Data Privacy Guide](../security/data-privacy.md)
- [Production Hardening Checklist](../security/production-hardening.md)

# Authentication & Identity Architecture

This document describes the registration, login, token issuance, and password recovery workflows implemented in `src/lib/auth.server.ts`.

---

## 1. User Registration Flow

```text
Registration Input (full_name, email, phone, password, emergency_contact)
                                  │
                                  ▼
Validate Input with registerSchema (Zod)
                                  │
                                  ▼
Check Existing Unique Constraints (Email & Phone in db.user)
                                  │
                                  ▼
Derive Password Hash (Web Crypto PBKDF2-SHA256, 100k rounds)
                                  │
                                  ▼
Insert User Record in PostgreSQL (db.user.create)
                                  │
                                  ▼
Issue HS256 Signed JWT Token (jose SignJWT, 7-day expiry)
                                  │
                                  ▼
Set HTTP-Only Cookie ("sheield_session") & Return Success
```

---

## 2. User Login Flow

```text
Login Input (email, password)
              │
              ▼
Validate with loginSchema (Zod)
              │
              ▼
Find User by Email (db.user.findUnique)
              │
              ▼
Compare Hashes (comparePassword with PBKDF2 derivation)
              │
              ├──── Password Mismatch ────► Throw "Invalid email or password"
              │
              └──── Password Matches ─────► Continue
                                               │
                                               ▼
Record Login Audit Entry in db.loginHistory (IP, Device, Browser)
                                               │
                                               ▼
Sign JWT Token with User ID
                                               │
                                               ▼
Set "sheield_session" Cookie & Return Success
```

---

## 3. Password Reset Workflow

```text
User Requests Reset with Email
               │
               ▼
Generate Random UUID Reset Token (30-Minute Expiry)
               │
               ▼
Store in db.passwordReset Table
               │
               ▼
Return Token Payload (In production: send via transactional email)
               │
               ▼
User Submits Token & New Password
               │
               ▼
Verify Token Validity & Expiry Time
               │
               ▼
Hash New Password & Update db.user.password_hash
               │
               ▼
Delete Used Token from db.passwordReset
```

---

## Cryptographic Constants

- **Token Algorithm**: HS256 (HMAC with SHA-256)
- **Token Duration**: 7 days (`7d`)
- **Key Derivation Function**: PBKDF2 (SubtleCrypto)
- **Derivation Iterations**: 100,000 rounds
- **Hash Output Length**: 256 bits (64 hex characters)

---

## Cross References

- [Server Functions Reference](server-functions.md)
- [Sessions Reference](sessions.md)
- [Authentication Security](../security/authentication-security.md)

# Authentication Security Details

This document provides a technical evaluation of the authentication and cryptographic implementation in `src/lib/auth.server.ts` and `src/lib/firebase-admin.server.ts`.

---

## 1. Multi-Provider Security Architecture

SHEield AI enforces defense-in-depth across email/password and Firebase Identity Provider channels:

```text
Identity Source (Email, Google, Phone OTP)
                   │
                   ▼
Client Verification & Token Issuance (Firebase Auth / Web Crypto)
                   │
                   ▼
Cryptographic Token Transfer (HTTPS / TLS 1.3)
                   │
                   ▼
Server-Side Token Verification (Firebase Admin SDK / jose JWT)
                   │
                   ▼
PostgreSQL User Record Lookup & Linking (Prisma)
                   │
                   ▼
HTTP-Only, Secure, SameSite Session Cookie ("sheield_session")
```

---

## 2. Firebase ID Token Verification

- **Never Trust Client Claims**: The backend never accepts client-provided user IDs, emails, or phone numbers without independent cryptographic verification.
- **Verification Engine**: `firebase-admin/auth` (`verifyIdToken`).
- **Signature Algorithm**: RS256 (RSA with SHA-256) signed by Google's rotating public keys.
- **Revocation Checking**: Enforces token expiration (`exp`), valid audience (`aud`), matching project ID (`shield-ai-ddb05`), and issuer (`iss`).

---

## 3. Server Secret Isolation & Admin Credential Safety

- **Zero Client Exposure**: Firebase Admin SDK credentials, service account JSON files, and private keys are strictly kept on the server and omitted from client-side bundles.
- **Git Protection**: Strict ignore rules prevent accidental commits of:
  - `service-account*.json`
  - `firebase-adminsdk*.json`
  - `*-firebase-adminsdk*.json`
  - `.env` and `.env.*`
- **Frontend Safe Scope**: Only public web client configuration (`apiKey`, `authDomain`, `projectId`, `appId`) is accessible via `VITE_*` environment variables.

---

## 4. Phone OTP & reCAPTCHA Protection

- **Bot & Abuse Prevention**: Phone number authentication requires solving an invisible reCAPTCHA challenge before SMS dispatch.
- **No Manual OTP Storage**: Raw verification codes are never stored in the application database or exposed to client JavaScript.
- **Rate Limiting & Expiry**: Firebase Authentication automatically enforces SMS rate limiting, quota checks, and 5-minute code expiration.

---

## 5. Password Security

- **Algorithm**: PBKDF2 (Password-Based Key Derivation Function 2)
- **Hash Function**: SHA-256
- **Iteration Count**: 100,000 rounds
- **Implementation**: Native Web Crypto API (`crypto.subtle.deriveBits`)

---

## 6. Session Token Security

- **Library**: `jose` (JWT standard implementation)
- **Algorithm**: `HS256` (HMAC with SHA-256)
- **Token Duration**: 7 days (`7d`)
- **Storage**: HTTP-only, secure, SameSite=lax session cookie (`sheield_session`)

---

## Cross References

- [Backend Authentication Architecture](../backend/authentication.md)
- [Environment Configuration](../deployment/environment-configuration.md)
- [Getting Started Environment](../getting-started/environment.md)

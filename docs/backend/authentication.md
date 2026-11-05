# Authentication & Identity Architecture

This document describes the unified multi-provider authentication system in SHEield AI, supporting:

1. **Email & Password Authentication**
2. **Continue with Google (Firebase Authentication)**
3. **Continue with Phone Number + OTP (Firebase Authentication)**

The implementation bridges client-side Firebase Authentication with the SHEield AI backend PostgreSQL database via cryptographic token verification and HTTP-only session issuance.

---

## Target Authentication Architecture

```text
                         SHEield AI
                              │
              ┌───────────────┼───────────────┐
              │               │               │
        Email/Password      Google         Phone OTP
              │               │               │
              └───────────────┼───────────────┘
                              │
                     Firebase Authentication
                              │
                         Firebase UID
                              │
                    Verified ID Token
                              │
                       SHEield Backend
                              │
                    PostgreSQL / Prisma
                              │
                       SHEield User
                              │
                    Application Session
                              │
                          Dashboard
```

---

## 1. Firebase Multi-Provider Authentication Flow

```text
User selects "Continue with Google" or "Continue with Phone"
                              │
                              ▼
Client interacts with Firebase Web SDK (Google Provider / RecaptchaVerifier + Phone OTP)
                              │
                              ▼
Firebase returns authenticated UserCredential and cryptographically signed ID Token
                              │
                              ▼
Frontend calls backend server function: firebaseAuthenticate({ idToken, provider, clientProfile })
                              │
                              ▼
Server verifies ID Token with Firebase Admin SDK (verifyFirebaseIdToken)
                              │
                              ▼
Server extracts verified Firebase UID, email, phone number, name, and profile picture
                              │
                              ▼
Account Lookup & Linking Strategy:
  1. Find existing User by firebase_uid
  2. Else Find existing User by verified email -> link firebase_uid
  3. Else Find existing User by verified phone -> link firebase_uid
  4. Else Create new User in PostgreSQL with verified credentials & default preferences
                              │
                              ▼
Issue SHEield HS256 JWT application session ("sheield_session" HTTP-only cookie)
                              │
                              ▼
Log authentication entry in db.loginHistory
                              │
                              ▼
Grant access to protected routes (/dashboard, /profile, etc.)
```

---

## 2. Phone Authentication & OTP Lifecycle

```text
User enters Phone Number (+91 default or international)
                              │
                              ▼
Client triggers setupRecaptchaVerifier (Invisible reCAPTCHA)
                              │
                              ▼
Client calls sendPhoneOtp(phoneNumber, verifier) via Firebase Auth
                              │
                              ▼
Firebase dispatches 6-digit SMS OTP to user
                              │
                              ▼
User enters 6-digit verification code into InputOTP slots
                              │
                              ▼
Client calls verifyPhoneOtp(confirmationResult, otpCode)
                              │
                              ▼
Firebase validates OTP code and returns verified ID Token
                              │
                              ▼
Backend verifies ID Token, resolves user record, and establishes session
```

---

## 3. Email & Password Flows

### User Registration

- Validates payload with `registerSchema` (Zod).
- Enforces unique email and phone constraints.
- Derives password hash via PBKDF2-SHA256 (100,000 rounds).
- Creates PostgreSQL user record and issues session.

### User Login

- Validates payload with `loginSchema` (Zod).
- Checks if account was created via social/phone auth without password.
- Verifies password against PBKDF2 hash.
- Issues 7-day session token in HTTP-only cookie.

---

## 4. Account Linking & Duplicate Prevention

To prevent duplicate accounts when a user signs in through multiple authentication channels:

- If a user registered with email `jane@example.com` and later logs in with Google using `jane@example.com`, the backend automatically links their `firebase_uid` to the existing SHEield user.
- Verified phone numbers are normalized to E.164 standard (`+919876543210`) to match accurately across phone OTP and manual profile entries.
- User-customized profile pictures and names are protected and not overwritten unnecessarily during recurring logins.

---

## 5. Firebase Console Configuration & Checklist

```text
Firebase Console (Project ID: shield-ai-ddb05)
    │
    ├── Authentication
    │     ├── Sign-in method
    │     │     ├── Google → Enabled
    │     │     └── Phone → Enabled
    │
    ├── Authorized Domains
    │     ├── localhost
    │     ├── shield-ai-ddb05.web.app
    │     ├── shield-ai-ddb05.firebaseapp.com
    │     └── production domain
    │
    └── Project Settings
          ├── Web App (apiKey, authDomain, projectId, storageBucket, etc.)
          └── Service Accounts (for server-side ID token verification)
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

- [Authentication Security](../security/authentication-security.md)
- [Environment Configuration](../deployment/environment-configuration.md)
- [Getting Started Environment](../getting-started/environment.md)

# Session Management & Token Architecture

This document describes how authenticated sessions are established, validated, maintained, and terminated across **SHEield AI**.

---

## Session Model

SHEield AI utilizes a **Stateless Token-in-Cookie** session architecture. Rather than querying a central session database on every micro-request, identity state is encapsulated within signed JSON Web Tokens (JWT) and delivered via secure HTTP cookies.

```text
+-------------------+        Sign JWT Token (HS256)        +-------------------+
|  Server Function  | ───────────────────────────────────► |   Client Cookie   |
|   (auth.server)   | ◄─────────────────────────────────── | (sheield_session) |
+-------------------+        verifyJWT on Every Call       +-------------------+
```

---

## Token Specifications

- **Token Standard**: JSON Web Token (JWT) via `jose` library
- **Algorithm**: HS256 (`HMAC-SHA256`)
- **Payload Structure**:
  ```json
  {
    "userId": "d290f1ee-6c54-4b01-90e6-d701748f0851",
    "iat": 1775232000,
    "exp": 1775836800
  }
  ```
- **Lifespan**: 7 days from time of issue.

---

## Cookie Configuration (`sheield_session`)

When a user registers or logs in, the cookie is set using `@tanstack/react-start/server`:

```typescript
setCookie("sheield_session", token, {
  httpOnly: true,                                // Inaccessible to client JavaScript
  secure: process.env.NODE_ENV === "production", // Transmitted only via HTTPS in prod
  sameSite: "lax",                               // Mitigates CSRF vulnerabilities
  maxAge: 60 * 60 * 24 * 7,                      // 7 days in seconds
  path: "/",                                     // Available across all routes
});
```

---

## Session Lifecycle Operations

1. **Establishment**: Triggered on successful `registerUser` or `loginUser` execution.
2. **Verification**: Executed on protected route transitions (`beforeLoad`) and within server function handlers via `verifyJWT`.
3. **Revocation / Logout**: `logoutUser` and `deleteUserAccount` set `maxAge: 0` on `sheield_session`, instructing the client browser to immediately purge the cookie.

---

## Cross References

- [Authentication Flow](authentication.md)
- [Server Functions Reference](server-functions.md)
- [Authentication Security](../security/authentication-security.md)

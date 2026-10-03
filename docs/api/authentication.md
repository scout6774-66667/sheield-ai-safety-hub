# Authentication API Reference

This document details the authentication server functions implemented in `src/lib/auth.server.ts`.

---

## 1. `registerUser`

- **Purpose**: Registers a new user account and creates an authenticated session.
- **Method**: `POST`
- **Authentication**: None
- **Input Payload**:
  ```typescript
  {
    full_name: string;                // Min 2 characters
    email: string;                    // Valid email
    phone: string;                    // Min 10 digits
    password: string;                 // Min 8 chars, mixed case, number, special char
    emergency_contact_name?: string;
    emergency_contact_number?: string;
  }
  ```
- **Validation**: `registerSchema` via Zod.
- **Database Effects**: Creates a `User` entity with PBKDF2 password hash.
- **Response**:
  ```json
  {
    "success": true,
    "user": {
      "id": "uuid",
      "full_name": "Jane Doe",
      "email": "jane@example.com",
      "phone": "+1234567890",
      "safety_score": 92
    }
  }
  ```
- **Errors**: `400 Bad Request` if email/phone is already in use or validation fails.

---

## 2. `loginUser`

- **Purpose**: Validates user credentials, records login audit history, and issues session cookie.
- **Method**: `POST`
- **Authentication**: None
- **Input Payload**:
  ```typescript
  {
    email: string;
    password: string;
  }
  ```
- **Validation**: `loginSchema` via Zod.
- **Database Effects**: Verifies PBKDF2 hash, inserts record into `LoginHistory`.
- **Response**:
  ```json
  {
    "success": true,
    "user": {
      "id": "uuid",
      "full_name": "Jane Doe",
      "email": "jane@example.com"
    }
  }
  ```
- **Errors**: `401 Unauthorized` if credentials do not match.

---

## 3. `logoutUser`

- **Purpose**: Clears the session cookie (`sheield_session`).
- **Method**: `POST`
- **Authentication**: Required
- **Response**:
  ```json
  { "success": true }
  ```

---

## Cross References

- [API Overview](overview.md)
- [Users API](users.md)
- [Backend Authentication Architecture](../backend/authentication.md)

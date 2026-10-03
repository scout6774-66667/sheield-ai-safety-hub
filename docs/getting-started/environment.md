# Environment Variables Configuration

This document outlines all environment variables utilized within the **SHEield AI** project, including database connection parameters, authentication secrets, and runtime configurations.

---

## Environment File Structure

The project relies on environment variables loaded at runtime. Never commit `.env` or production credentials to source control.

| Environment File | Purpose | Version Controlled |
|---|---|---|
| `.env` | Local development variables and database credentials | No (`.gitignore`) |
| `.env.example` | Template demonstrating required variables with placeholders | Yes |
| `.env.production` | Production deployment variables (managed via CI/CD secrets) | No |

---

## Variable Reference

### 1. `DATABASE_URL`

- **Type**: String (URI)
- **Required**: Yes
- **Usage**: Configures the PostgreSQL connection string for Prisma ORM client and database migrations.
- **Format**:
  ```text
  postgresql://[USER]:[PASSWORD]@[HOST]:[PORT]/[DATABASE]?schema=[SCHEMA]&sslmode=[SSL_MODE]
  ```
- **Example**:
  ```env
  DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sheield_safety_db?schema=public"
  ```

### 2. `JWT_SECRET`

- **Type**: String
- **Required**: Yes (Defaults to a fallback string in development, strictly required in production)
- **Usage**: Used by `jose` and `src/lib/auth.server.ts` to sign and verify HS256 authentication tokens stored in the `sheield_session` HTTP-only cookie.
- **Recommended Length**: Minimum 256 bits (32 characters or base64 equivalent).
- **Example**:
  ```env
  JWT_SECRET="your-secure-random-jwt-secret-key-min-32-chars"
  ```

### 3. `OPENWEATHER_API_KEY` (Optional / Planned)

- **Type**: String
- **Required**: No
- **Usage**: Reserved for future weather and visibility risk heuristic calculations in route safety modeling.
- **Example**:
  ```env
  OPENWEATHER_API_KEY="your_api_key"
  ```

---

## Complete Template (`.env.example`)

```env
# ==============================================================================
# SHEield AI Environment Configuration Template
# ==============================================================================

# Database Connection (PostgreSQL)
DATABASE_URL="postgresql://username:password@localhost:5432/sheield_safety_db?schema=public"

# Authentication & Session Security
JWT_SECRET="your_high_entropy_jwt_secret_min_32_characters"

# External Integrations (Optional)
# OPENWEATHER_API_KEY="your_openweather_key"
```

---

## Environment Handling in Code

The runtime loads environment variables during server initialization:

- **Server-Side Handlers**: Access variables via `process.env[VARIABLE_NAME]`.
- **SSR Wrapper (`src/server.ts`)**: Injects environment bindings from the execution context into `process.env` during request handling.
- **Client-Side Code**: For security reasons, environment variables without explicit framework prefixes are never bundled into client JavaScript.

---

## Security Best Practices

1. **Secret Rotation**: Rotate `JWT_SECRET` periodically. Note that rotating the secret invalidates active user sessions, requiring re-authentication.
2. **Database Isolation**: Use separate database instances or schemas for `development`, `staging`, and `production`.
3. **CI/CD Integration**: In production platforms (Cloudflare, Vercel, Railway, Docker, or AWS), inject variables as platform-managed secrets rather than static files.

---

## Cross References

- [Installation Guide](installation.md)
- [Authentication & Security Architecture](../architecture/security-architecture.md)
- [Production Deployment](../deployment/web-deployment.md)

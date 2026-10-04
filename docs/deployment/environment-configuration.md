# Production Environment Configuration

This document outlines environment variable setup across cloud platforms and CI/CD pipelines for **SHEield AI**.

---

## Required Production Variables

```env
# Production PostgreSQL Connection (Enforce SSL)
DATABASE_URL="postgresql://[DB_USER]:[DB_PASSWORD]@[PROD_HOST]:5432/sheield_safety_prod?schema=public&sslmode=require"

# High-Entropy 512-bit JWT Signing Secret
JWT_SECRET="e9a71f087268d4bfb879c9339281e05a3dfc78572eef01198642a8b965c49b6b"

# Firebase Client Configuration (Frontend Web SDK)
VITE_FIREBASE_API_KEY="[YOUR_PRODUCTION_FIREBASE_WEB_API_KEY]"
VITE_FIREBASE_AUTH_DOMAIN="shield-ai-ddb05.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="shield-ai-ddb05"
VITE_FIREBASE_STORAGE_BUCKET="shield-ai-ddb05.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="[SENDER_ID]"
VITE_FIREBASE_APP_ID="[FIREBASE_WEB_APP_ID]"

# Firebase Admin SDK (Server-Side ID Token Verification)
FIREBASE_PROJECT_ID="shield-ai-ddb05"
FIREBASE_CLIENT_EMAIL="[FIREBASE_ADMIN_SERVICE_ACCOUNT_EMAIL]"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
# Or raw JSON string:
# FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account",...}'

# Node Environment Flag
NODE_ENV="production"

# Port (Optional, defaults to 3000)
PORT=3000
```

---

## Platform-Specific Secret Provisioning

- **Docker / Kubernetes**: Inject via Kubernetes `Secret` mapped to container environment variables.
- **Cloudflare / Vercel / Netlify**: Store server-side secrets (`FIREBASE_PRIVATE_KEY`, `FIREBASE_CLIENT_EMAIL`, `DATABASE_URL`, `JWT_SECRET`) in encrypted environment secrets. Expose only `VITE_FIREBASE_*` variables to the client bundle.
- **AWS / GCP**: Fetch service account credentials dynamically or use Google Workload Identity / Application Default Credentials attached to the compute service.

---

## Cross References

- [Environment Variables Reference](../getting-started/environment.md)
- [Backend Authentication Architecture](../backend/authentication.md)
- [Authentication Security Details](../security/authentication-security.md)
- [Web Deployment Guide](web-deployment.md)
- [Production Checklist](production-checklist.md)

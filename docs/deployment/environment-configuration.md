# Production Environment Configuration

This document outlines environment variable setup across cloud platforms and CI/CD pipelines for **SHEield AI**.

---

## Required Production Variables

```env
# Production PostgreSQL Connection (Enforce SSL)
DATABASE_URL="postgresql://[DB_USER]:[DB_PASSWORD]@[PROD_HOST]:5432/sheield_safety_prod?schema=public&sslmode=require"

# High-Entropy 512-bit JWT Signing Secret
JWT_SECRET="e9a71f087268d4bfb879c9339281e05a3dfc78572eef01198642a8b965c49b6b"

# Node Environment Flag
NODE_ENV="production"

# Port (Optional, defaults to 3000)
PORT=3000
```

---

## Platform-Specific Secret Provisioning

- **Docker / Kubernetes**: Inject via Kubernetes `Secret` mapped to container environment variables.
- **Cloudflare / Vercel**: Use `wrangler secret put JWT_SECRET` or platform UI secret manager.
- **AWS / GCP**: Fetch secrets from AWS Secrets Manager / GCP Secret Manager during task execution.

---

## Cross References

- [Environment Variables Reference](../getting-started/environment.md)
- [Web Deployment Guide](web-deployment.md)
- [Production Checklist](production-checklist.md)

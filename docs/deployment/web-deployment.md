# Web Application Deployment

This document describes how to build, containerize, and deploy the full-stack **SHEield AI** web application.

---

## Build Pipeline

SHEield AI compiles client and server code using Vite and the Nitro SSR framework:

```bash
# 1. Install dependencies
npm install --frozen-lockfile

# 2. Generate Prisma client types
npx prisma generate

# 3. Compile client assets and Nitro SSR worker
npm run build
```

The compiled output is placed in `.output/`:

- `.output/public/`: Static client assets, fonts, media, and images.
- `.output/server/`: Server-side JavaScript runtime files and Nitro handlers.

---

## Deployment Options

### 1. Node.js Server Deployment

Run the compiled server bundle in a standard Node.js runtime:

```bash
# Start server from compiled output
node .output/server/index.mjs
```

### 2. Cloudflare Pages / Workers (Nitro Preset)

The Nitro build system automatically generates Cloudflare worker manifests (`.output/server/wrangler.json`). Deploy using Wrangler:

```bash
npx wrangler deploy
```

### 3. Docker Container Deployment

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/package*.json ./
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

---

## Cross References

- [Database Deployment](database-deployment.md)
- [Environment Configuration Guide](environment-configuration.md)
- [Production Hardening Checklist](../security/production-hardening.md)

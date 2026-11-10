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

For production deployments requiring genuine machine learning inference, the container must provide both Node.js (v22) and Python (>=3.10) with the required inference packages (`requirements.txt`) and trained model artifacts (`backend/ml/models/`):

```dockerfile
# Multi-stage production container with Node.js 22 and Python ML runtime
FROM node:22-bullseye-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:22-bullseye-slim AS runner
WORKDIR /app
ENV NODE_ENV=production

# Install Python 3, venv, and build dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-venv \
    python3-pip \
    && rm -rf /var/lib/apt/lists/*

# Copy built application, ML scripts, requirements, and trained model artifacts
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/backend/ml ./backend/ml
COPY --from=builder /app/backend/data ./backend/data
COPY --from=builder /app/requirements.txt ./requirements.txt

# Create Python virtual environment and install ML inference dependencies
RUN python3 -m venv .venv && \
    .venv/bin/pip install --no-cache-dir --upgrade pip && \
    .venv/bin/pip install --no-cache-dir -r requirements.txt

EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

### 4. Edge & Serverless Runtime Notes

- **Cloudflare Workers / Vercel Edge / Netlify Edge:**
  Edge runtimes operate in isolated V8 sandboxes where spawning child processes via `child_process.execFile` is unsupported. When deployed to Edge runtimes, SHEield AI transparently activates its calibrated rule-based fallback (`assessment_method: "RULE_BASED_EVIDENCE_INDEX"`), honestly reporting `is_genuine_ml: false` with null confidence.
- To execute active ML inference in serverless architectures, configure an external dedicated Python inference service (e.g., FastAPI on Cloud Run or AWS ECS) and route predictions via secure server-side HTTPS requests.

---

## Cross References

- [Database Deployment](database-deployment.md)
- [Environment Configuration Guide](environment-configuration.md)
- [Production Hardening Checklist](../security/production-hardening.md)

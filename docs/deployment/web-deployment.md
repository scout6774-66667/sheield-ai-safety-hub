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

### 3. Direct Node.js + Python Runtime Deployment

For production deployments requiring genuine machine learning inference, the host must provide both Node.js (v22+) and Python (>=3.10) with the required inference packages (`requirements.txt`) and trained model artifacts (`backend/ml/models/`):

```bash
python3 -m venv .venv
.venv/bin/pip install --no-cache-dir --upgrade pip
.venv/bin/pip install --no-cache-dir -r requirements.txt
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
NODE_ENV=production node .output/server/index.mjs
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

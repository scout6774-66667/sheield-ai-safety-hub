# ==============================================================================
# SHEield AI Production Image (Node.js 22 + Python 3.11 ML Runtime)
# ==============================================================================
FROM node:22-bookworm-slim AS base

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-venv \
    python3-pip \
    openssl \
    ca-certificates \
    curl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Install Python ML dependencies into project .venv
COPY requirements.txt ./
RUN python3 -m venv .venv \
  && .venv/bin/pip install --no-cache-dir --upgrade pip \
  && .venv/bin/pip install --no-cache-dir -r requirements.txt

# 2. Install Node.js dependencies and generate Prisma Client
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci && npx prisma generate

# 3. Copy source and build production Nitro Node server
COPY . .
RUN npm run build

ENV NODE_ENV=production \
    PORT=3000 \
    PYTHON_BIN=/app/.venv/bin/python

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3000/api/health || exit 1

CMD ["node", ".output/server/index.mjs"]

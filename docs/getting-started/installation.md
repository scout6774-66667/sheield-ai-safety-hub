# Local Installation Guide

This document provides step-by-step instructions for setting up the **SHEield AI** repository on a local development workstation.

---

## Prerequisites

Before beginning, ensure that your development machine has the following tools installed:

- **Node.js**: `v20.x` or higher (`v22.x` LTS recommended).
- **Package Manager**: `npm` (v10+), `pnpm`, or `bun`.
- **Database**: PostgreSQL `v14.0` or higher (running locally or provisioned via a managed cloud provider such as Supabase, Neon, or AWS RDS).
- **Git**: For version control management.
- **Android Studio** _(Optional, for native mobile work)_: Android Studio Hedgehog (2023.1.1) or newer with Android SDK Platform 34 installed.

Verify your installed versions:

```bash
node -v
npm -v
git --version
```

---

## Repository Setup

Clone the repository to your local machine:

```bash
git clone https://github.com/your-username/sheield-ai-safety-hub.git
cd sheield-ai-safety-hub
```

---

## Dependency Installation

Install the required JavaScript and TypeScript dependencies using `npm`:

```bash
npm install
```

This installs core dependencies including:

- React 19 and TanStack Start / Router
- Prisma Client and database tooling
- Tailwind CSS 4 and Radix UI components
- Motion (Framer Motion) animation runtime
- Cryptographic and validation libraries (`jose`, `zod`, `bcryptjs`)

---

## Environment Configuration

Copy the example environment template to create a local `.env` file:

```bash
cp .env.example .env
```

If `.env.example` is not present, create `.env` in the root directory with the following variables:

```env
# Relational Database Connection URL (PostgreSQL)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sheield_safety_db?schema=public"

# JSON Web Token Signing Secret (Min 32 characters)
JWT_SECRET="sheield-ai-safety-development-secret-jwt-key-2026-auth"

# Optional External API Keys (Future Integration)
# OPENWEATHER_API_KEY="your_api_key_here"
```

For detailed guidance on environment variables, refer to the [Environment Configuration Guide](environment.md).

---

## Database Provisioning & Prisma Setup

SHEield AI utilizes Prisma ORM with PostgreSQL. Initialize your database schema:

```bash
# Generate the Prisma Client types
npx prisma generate

# Sync schema with your PostgreSQL instance
npx prisma db push
```

If you prefer using formal migration histories:

```bash
npx prisma migrate dev --name init
```

_Note: The application includes auto-seeding logic in `src/lib/dashboard.server.ts` that will automatically populate default journey records, security alerts, and preferences when a user logs in for the first time._

---

## Starting the Development Server

Run the development server using Vite:

```bash
npm run dev
```

The application will start at:

```text
http://localhost:3000
```

---

## Verifying the Installation

1. Open your browser and navigate to `http://localhost:3000`.
2. Navigate to `/signup` and create a test user profile.
3. Once redirected to `/dashboard`, confirm that the Safety Hub dashboard, active score, and journey statistics render without console errors.

---

## Production Build Verification

To verify that the application compiles cleanly for production:

```bash
# Compile SSR server and client assets
npm run build

# Preview the compiled build locally
npm run preview
```

---

## Next Steps

- Review the [Development Workflow](development.md) for testing and code styling conventions.
- Consult the [System Architecture Overview](../architecture/overview.md) to understand platform subsystems.
- If you encounter issues during setup, see the [Troubleshooting Guide](troubleshooting.md).

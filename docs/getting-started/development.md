# Development Workflow & Tooling

This document describes the development environment, tooling, scripting standards, and coding conventions used in **SHEield AI**.

---

## Tooling & Runtime Environment

- **Node.js**: Minimum `v20.x`, recommended `v22.x`
- **TypeScript**: `v5.8.x` with strict type-checking enabled in `tsconfig.json`
- **Build Engine**: Vite `v8.x` with `@vitejs/plugin-react` and `@tailwindcss/vite`
- **SSR Engine**: Nitro server module via TanStack Start
- **Linter**: ESLint `v9.x` with `typescript-eslint` and React Hooks plugins
- **Formatter**: Prettier `v3.x` with `eslint-config-prettier`

---

## Available NPM Scripts

The `package.json` file provides the following scripts for day-to-day development:

| Command             | Purpose                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`       | Starts the Vite development server with Hot Module Replacement (HMR) and SSR |
| `npm run build`     | Compiles client assets and generates the Nitro SSR bundle                    |
| `npm run build:dev` | Compiles the production bundle in development mode                           |
| `npm run preview`   | Previews the compiled build locally using Vite                               |
| `npm run lint`      | Runs ESLint across all TypeScript and React files                            |
| `npm run format`    | Executes Prettier across the repository to enforce formatting rules          |

---

## Prisma & Database Workflow

When altering database entities or adding new fields:

1. Edit the schema definition in `prisma/schema.prisma`.
2. Generate updated TypeScript types for Prisma Client:
   ```bash
   npx prisma generate
   ```
3. Synchronize changes to your local PostgreSQL instance:
   ```bash
   npx prisma db push
   ```
4. Update any associated Zod validation schemas in `src/lib/auth-schemas.ts` and server function handlers in `src/lib/*.server.ts`.

---

## Code Organization & Guidelines

### 1. Component Boundaries

- **Landing & Marketing**: Located in `src/components/landing/` (e.g., `Hero.tsx`, `Navbar.tsx`, `Sections.tsx`).
- **UI Primitives**: Located in `src/components/ui/` based on Radix UI primitives.
- **Routes & Pages**: Located in `src/routes/` utilizing TanStack Router's file-based routing conventions.

### 2. Client vs. Server Functions

- All server-side data mutations, database calls, and cryptographic operations must be wrapped in `createServerFn` handlers located within `src/lib/*.server.ts`.
- Components in `src/routes/` consume these functions directly using TanStack Start's RPC mechanism.
- Validate all incoming RPC arguments with `zod` schemas using `.validator(...)` before entering the `.handler(...)` block.

### 3. Styling Standards

- Style elements using Tailwind CSS utility classes.
- Use the `cn(...)` utility from `src/lib/utils.ts` for dynamic class merging with `clsx` and `tailwind-merge`.
- Maintain consistent color tokens defined in the design system (e.g., `#6D2E5B` primary accent, warm background `#FFF9F6`).

---

## Testing & Quality Control

Before submitting code changes or opening pull requests:

```bash
# 1. Check for linting violations
npm run lint

# 2. Verify code formatting
npm run format

# 3. Perform a clean production build
npm run build
```

---

## Cross References

- [Installation Guide](installation.md)
- [Troubleshooting Guide](troubleshooting.md)
- [Web Architecture](../architecture/web-architecture.md)
- [Contributing Guidelines](../contributing.md)

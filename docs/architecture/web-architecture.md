# Web Application Architecture

This document outlines the architecture, layout system, component hierarchy, and client-server integration of the **SHEield AI** web application.

---

## Technical Stack & Frameworks

- **Core Runtime**: React 19.2
- **Framework & SSR**: TanStack Start `v1.168`
- **Routing**: TanStack Router `v1.170` (File-based routing with automatic tree generation in `src/routeTree.gen.ts`)
- **Data Layer**: TanStack Query `v5.101`
- **Component Primitives**: Radix UI (Dialog, DropdownMenu, Tabs, Accordion, Avatar, Tooltip, Select, Sheet, Separator)
- **Styling**: Tailwind CSS 4.x
- **Animation Runtime**: Motion 12.x (Framer Motion)
- **Forms & Validation**: React Hook Form 7.x with Zod resolvers
- **Charting**: Recharts 2.x

---

## Directory Structure

```text
src/
├── components/
│   ├── landing/          # Public landing sections (Hero, Navbar, Features, Footer)
│   └── ui/               # Radix-backed UI primitives (Buttons, Modals, Inputs, Cards)
├── hooks/                # Custom utility hooks (useCounter, etc.)
├── lib/                  # Server functions, DB clients, and utilities
│   ├── auth-schemas.ts   # Zod validation schemas
│   ├── auth.server.ts    # Authentication server functions
│   ├── dashboard.server.ts # Dashboard server functions
│   ├── profile.server.ts # Profile management server functions
│   └── utils.ts          # Styling utilities
├── routes/               # File-based routes
│   ├── __root.tsx        # Global layout, HTML shell, meta tags
│   ├── index.tsx         # Landing page
│   ├── dashboard.tsx     # Authenticated safety hub dashboard
│   ├── profile.tsx       # Comprehensive user profile & safety settings
│   ├── mobile.tsx        # Interactive mobile simulator
│   ├── login.tsx         # Sign-in page
│   ├── signup.tsx        # Registration page
│   └── forgot-password.tsx # Password recovery flow
├── server.ts             # Nitro SSR server entry point
├── start.ts              # TanStack Start client runtime configuration
└── styles.css            # Global CSS, Tailwind utilities, color variables
```

---

## Route Lifecycle & Authentication Guard

TanStack Router utilizes `beforeLoad` guards on authenticated routes such as `/dashboard` and `/profile`:

```text
User navigates to /dashboard
            │
            ▼
beforeLoad Hook in dashboard.tsx
            │
            ▼
Execute getCurrentUser() Server Function
            │
            ├──── Valid JWT Cookie ────► Render Dashboard with SSR Data
            │
            └──── Missing / Invalid ───► throw redirect({ to: "/login" })
```

---

## State Management & Server Synchronization

1. **Server Functions as RPCs**: Data interactions use `createServerFn` defined in `src/lib/*.server.ts`. These functions execute directly on the server during SSR and over HTTP JSON RPCs during client navigation.
2. **Local Component State**: UI modals, interactive tabs, form states, and transient alerts use standard React `useState` and `useReducer` hooks.
3. **Form Management**: `react-hook-form` coupled with `@hookform/resolvers/zod` handles validation without unnecessary component re-renders.

---

## UI/UX Design System

The visual design system utilizes tailored color palettes and frosted glassmorphism:

- **Primary Burgundy**: `#6D2E5B` (Brand identity, main CTAs, active indicators)
- **Primary Deep**: `#5C274D` (Hover states and dark accents)
- **Warm Background**: `#FFF9F6` (Base canvas color for reduced eye fatigue)
- **Glassmorphism**: Translucent panels with `backdrop-blur` and subtle borders (`rgba(255,255,255,0.45)`)
- **Micro-Animations**: Framer Motion entrance transitions and shimmer effects on interactive triggers.

---

## Cross References

- [System Architecture Overview](overview.md)
- [Backend Architecture](backend-architecture.md)
- [Server Functions Documentation](../backend/server-functions.md)

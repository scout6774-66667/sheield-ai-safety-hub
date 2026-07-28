# SHEield AI — Premium Landing Page

Build a single, production-quality landing page at `/` that visually matches the uploaded reference: soft warm pastel palette, glassmorphism, floating cards, DM Serif Display + Inter typography, generous whitespace, and premium illustration.

## Stack note

The project is on **TanStack Start + React 19 + Tailwind v4 + shadcn/ui**, not Next.js. All requested behavior (App Router aside) maps 1:1: Tailwind, Framer Motion, Lucide, shadcn. I will use Motion (framer-motion) for animations. No framework swap.

## Design tokens (src/styles.css)

Add semantic tokens in `@theme inline` + `:root` using oklch equivalents of the palette:

- `--primary` #6F2C5A, `--primary-hover` #7B3763, `--primary-deep` #5C214A
- `--secondary` #C97A72, `--accent` #D9A4C8
- `--background` #FFF9F6, gradient stops #FFF7F2 → #FFF3F7 → #FDF8FF
- `--card` rgba(255,255,255,.82), `--danger` #F56B6B
- Radius scale bumped (24–32px), custom shadow tokens (soft plum shadow), glass utility (`@utility glass-card` with backdrop-blur + border + shadow)
- Fonts loaded via `<link>` in `__root.tsx` head: DM Serif Display, Playfair Display, Inter. Registered as `--font-display`, `--font-serif`, `--font-sans`.

## Head metadata

Update `__root.tsx` title/description to real SHEield AI copy; leaf route `/` gets its own title, description, og:title, og:description, canonical, og:url.

## Page structure (`src/routes/index.tsx`)

Replace the placeholder. Compose from focused components under `src/components/landing/`:

1. **Navbar** — transparent, 90px, logo (shield mark + wordmark + tagline), 6 center links, outlined Login + filled Sign Up.
2. **Hero** — two-column. Left: badge pill "AI-Powered Women Safety Companion", 72–80px DM Serif heading with gradient on "Safer Tomorrow.", supporting paragraph, "Get Started" (plum) + "Watch Video" (outlined with play icon). Right: generated illustration + 5 floating glass cards (Live Safety Alerts, AI Safe Route, You are in Safe Zone, Emergency SOS, AI Safety Score 92/100) animated with gentle 6s float.
3. **Stats strip** — floating white glass card, 4 columns (10K+/25K+/15K+/500+) with pastel circular icons.
4. **Features** — large glass container, 5 cards (AI Safe Route, Silent SOS, Journey Guardian, Safe Zone Finder, Report & Alert). Hover lift + scale 1.03 + glow.
5. **How It Works** — "Your Safety in 3 Simple Steps", 3 numbered premium cards (Profile → AI Protection → Emergency Assistance) linked by an SVG dotted curved path.
6. **AI Intelligence** — split. Left: heading + 5-item checklist (Risk Prediction, Threat Detection, Safe Route, Behavior Monitoring, Real-time Alerts) + CTA. Right: generated phone mockup illustration with dashboard/map/score.
7. **Testimonials** — "Trusted by Thousands of Women", 3 glass cards (avatar, 5 stars, quote, name, role).
8. **Trust strip** — full-width gradient card with 5 animated counters (25K+, 15K+, 10K+, 500+, 99.8%).
9. **Download App CTA** — split, heading + App Store/Google Play badges + floating phone.
10. **Emergency CTA** — split, glowing SOS button + 4 sub-features + primary "Emergency SOS" button.
11. **Newsletter** — dark plum gradient rounded container, "Stay Updated, Stay Safe", email input + Subscribe (non-wired; visual only).
12. **Footer** — 6 columns (Brand, Product, Company, Resources, Emergency Numbers, Download App) + bottom row (legal links + copyright + "Made with ❤️ for Women's Safety").

## Illustrations (generated via imagegen)

- `hero-woman.jpg` — young woman with pink backpack, lavender clothing, facing warm-lit pastel city skyline, glowing shield behind her, lavender flowers foreground. Style matches reference exactly.
- `phone-mockup.png` — floating iPhone with pastel safety dashboard (map, safety score, widgets), transparent bg.
- Small avatar placeholders for testimonials (3 fast generations).

All saved under `src/assets/` and imported.

## Animations (Motion)

Install `motion` package. Utilities:

- Fade-up on scroll (IntersectionObserver via `whileInView`).
- Floating cards: infinite y ±8px, 6s ease-in-out.
- Hover glow/scale on feature + testimonial cards.
- Animated counters (custom hook using `useMotionValue` + `animate`).
- Gradient button shimmer via animated background-position.
- Cursor spotlight: fixed radial-gradient div following mouse (subtle, hero only).
- Smooth scroll (`scroll-behavior: smooth`).

## Responsive

Mobile: single column, nav collapses to sheet menu (shadcn Sheet), hero image below text, stats become 2×2, features stack, footer collapses to accordion-style columns.

## Technical details

- New files:
  - `src/components/landing/Navbar.tsx`, `Hero.tsx`, `FloatingCards.tsx`, `Stats.tsx`, `Features.tsx`, `HowItWorks.tsx`, `AIIntelligence.tsx`, `Testimonials.tsx`, `TrustStrip.tsx`, `DownloadCTA.tsx`, `EmergencyCTA.tsx`, `Newsletter.tsx`, `Footer.tsx`
  - `src/components/landing/GlassCard.tsx` (shared)
  - `src/hooks/use-counter.ts`
  - `src/assets/hero-woman.jpg`, `src/assets/phone-mockup.png`, `src/assets/avatar-{1,2,3}.jpg`
- Modified: `src/routes/__root.tsx` (fonts + meta), `src/routes/index.tsx` (replace placeholder), `src/styles.css` (tokens, glass utility, keyframes).
- Deps: `bun add motion`.
- No backend, no forms wired — visual-only page as specified.

## Out of scope (this pass)

Actual auth, working newsletter subscribe, working SOS logic, blog/legal subpages linked in footer (links point to `#`). Can be added later.

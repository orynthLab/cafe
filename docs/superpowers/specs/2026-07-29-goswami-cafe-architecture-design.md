# Goswami Cafe — Project Architecture Design

Date: 2026-07-29
Status: Approved

## Purpose

Initialize a production-ready Next.js project for "Goswami Cafe," a premium 3D
restaurant experience. This spec covers **architecture only** — folder
structure, tooling, database, auth, and provider wiring. No application pages
or UI are created as part of this work.

## Tech stack

- Next.js 15 (App Router), TypeScript
- Tailwind CSS v4 (CSS-first config)
- shadcn/ui (config only, no components generated)
- React Three Fiber, Drei, Three.js (installed, no scenes built)
- GSAP, Framer Motion (installed, unused until UI work begins)
- Zustand (one example store to establish the pattern)
- Prisma ORM + Neon Postgres, via `@prisma/adapter-neon`
- Better Auth (email/password + Google OAuth)

## Decisions

| Decision | Choice | Why |
|---|---|---|
| Package manager | npm | Ships with Node, zero extra install |
| DB driver | `@prisma/adapter-neon` (serverless/WebSocket) | Neon's recommended production setup; edge/serverless-compatible |
| Auth methods | Email/password + Google OAuth | Standard for a customer-facing restaurant site |
| Lint/format | ESLint flat config + Prettier + lint-staged/Husky | Next.js 15 default, conflict-free formatting |
| Source layout | `src/` directory | Separates app code from root config |
| Git | Initialized with an initial commit | Version control from project start |

## Folder structure

```
goswami-cafe/
├── prisma/
│   └── schema.prisma          # datasource, generator, Better Auth models
├── public/
│   ├── models/  textures/  fonts/  images/   # empty, for future R3F assets
├── src/
│   ├── app/
│   │   ├── layout.tsx          # root layout only — no page.tsx, no UI
│   │   ├── globals.css         # Tailwind v4 import + CSS variable tokens
│   │   └── api/auth/[...all]/route.ts   # Better Auth handler
│   ├── components/
│   │   ├── ui/                 # empty — shadcn components land here later
│   │   ├── providers/
│   │   │   ├── theme-provider.tsx
│   │   │   └── index.tsx       # composed <Providers> wrapper
│   │   └── 3d/                 # empty scaffold for future R3F scene components
│   ├── lib/
│   │   ├── auth/
│   │   │   ├── auth.ts         # Better Auth server instance (prismaAdapter)
│   │   │   └── auth-client.ts  # Better Auth React client + hooks
│   │   ├── db/
│   │   │   └── prisma.ts       # Prisma singleton w/ Neon adapter
│   │   ├── env.ts              # zod-validated env schema
│   │   └── utils.ts            # cn() helper (shadcn convention)
│   ├── hooks/                  # empty scaffold
│   ├── store/
│   │   └── use-ui-store.ts     # minimal example Zustand store
│   ├── types/
│   │   └── index.ts            # shared type placeholders
│   └── config/
│       └── site.ts             # site metadata consumed by layout
├── .env.example
├── components.json             # shadcn/ui config
├── eslint.config.mjs
├── .prettierrc
├── postcss.config.mjs
├── tsconfig.json
├── next.config.ts
└── package.json
```

## Aliases & Tailwind

- `tsconfig.json`: `@/*` → `src/*`.
- Tailwind v4: `@tailwindcss/postcss` in `postcss.config.mjs`; single
  `@import "tailwindcss";` + `@theme { ... }` block in `globals.css` for
  design tokens (colors, radius, fonts as CSS variables). No
  `tailwind.config.ts`.
- `components.json`: New York style, CSS variables enabled, aliases pointed
  at `@/components`, `@/lib/utils`, `@/hooks` — ready for `shadcn add` later.

## Prisma + Neon

- Packages: `@prisma/adapter-neon`, `@neondatabase/serverless`, `ws`.
- `schema.prisma`: `driverAdapters` preview feature, `postgresql` provider.
- Two connection strings: `DATABASE_URL` (pooled, runtime) and `DIRECT_URL`
  (unpooled, CLI migrations) — Neon's documented split to avoid exhausting
  the pooler during migrations.
- Schema models: `User`, `Session`, `Account`, `Verification` — the shape
  Better Auth's Prisma adapter requires for email/password + OAuth. No
  business/domain models (menu, orders, etc.) — out of scope for this spec.
- `src/lib/db/prisma.ts`: singleton with `globalThis` dev-mode guard against
  hot-reload connection leaks.

## Better Auth

- `src/lib/auth/auth.ts`: `betterAuth({ database: prismaAdapter(prisma, {
  provider: "postgresql" }), emailAndPassword: { enabled: true },
  socialProviders: { google: {...} } })`.
- `src/lib/auth/auth-client.ts`: `createAuthClient()` from
  `better-auth/react`.
- `src/app/api/auth/[...all]/route.ts`: `toNextJsHandler(auth)` wired to
  `GET`/`POST`.

## Env vars

- `.env.example` documents: `DATABASE_URL`, `DIRECT_URL`,
  `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`,
  `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_APP_URL`.
- `src/lib/env.ts`: zod schema validating `process.env` at boot (server vars
  vs `NEXT_PUBLIC_*` split) so a missing var fails fast at startup.

## Providers & layout

- `src/components/providers/index.tsx`: composes `ThemeProvider`
  (next-themes, dark/light for shadcn) — structured so GSAP/R3F-level global
  context can be added later without touching `layout.tsx`.
- `src/app/layout.tsx`: `<html>/<body>`, font loading via `next/font`,
  imports `globals.css`, wraps `{children}` in `<Providers>`, exports
  `metadata` from `src/config/site.ts`. No visual markup beyond this shell,
  and no `page.tsx` — the route tree intentionally renders nothing yet.

## Lint/format/git

- `eslint.config.mjs`: `next/core-web-vitals` + `next/typescript`, flat
  config.
- `.prettierrc` + `eslint-config-prettier`; `lint-staged` + Husky
  `pre-commit` hook.
- `git init` + initial commit once scaffolding is complete.

## Explicitly out of scope

- No application pages (`page.tsx` beyond the required root layout).
- No UI components, no 3D scenes, no styled visual content.
- No business/domain data models beyond what Better Auth requires.

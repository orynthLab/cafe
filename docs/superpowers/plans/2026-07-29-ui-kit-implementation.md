# UI Kit Implementation Plan (Phase 2, Sub-project 1 of 3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the reusable UI component library for Goswami Cafe with the "Spice & Ember" visual identity — design tokens, shadcn primitives, and custom components (GlassPanel, SiteHeader, SiteFooter, LoadingScreen). No `/design-system` route and no 3D work in this plan.

**Architecture:** Re-theme via CSS variable values, not by renaming shadcn's semantic variable names — this means CLI-generated shadcn components (`bg-primary`, `text-secondary-foreground`, etc.) pick up the new palette automatically with zero edits to generated files. Named brand tokens (`--charcoal-ember`, `--tandoor-clay`, etc.) are the source of truth; shadcn's semantic variables (`--background`, `--primary`, etc.) reference them via `var()`.

**Tech Stack:** Next.js 15.5.22, TypeScript 6.0.3, Tailwind CSS v4, shadcn/ui (New York style, already configured), Zustand (existing `useUiStore`), Vitest.

## Global Constraints

- No `/design-system` route, no 3D/R3F code — those are separate plans.
- Re-theme by changing CSS variable _values_, never by renaming the shadcn semantic variable names shadcn-generated component code depends on (`--background`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, plus their `-foreground` pairs).
- All six named brand tokens (`--charcoal-ember`, `--tandoor-clay`, `--turmeric-gold`, `--ghee-cream`, `--betel-green`, `--smoke-grey`) must exist as CSS variables in `globals.css`, referenced by the semantic variables — not inlined as raw hex in multiple places.
- Fraunces (display), Work Sans (body), IBM Plex Mono (utility/mono) replace Geist Sans/Geist Mono everywhere.
- shadcn primitives are installed via `npx shadcn@latest add <name>` — never hand-authored — so upstream accessibility/behavior is preserved.
- Every task ends with a commit. Never `git reset`/`git rebase`/amend — fix forward with new commits.
- Package manager: npm only.

---

### Task 1: Design tokens & fonts

**Files:**

- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`

**Interfaces:**

- Produces: CSS variables `--charcoal-ember`, `--tandoor-clay`, `--turmeric-gold`, `--ghee-cream`, `--betel-green`, `--smoke-grey` (raw brand colors) and remapped `--background`/`--foreground`/`--primary`/`--secondary`/`--muted`/`--accent`/`--destructive`/`--border`/`--input`/`--ring`/`--success` (semantic, referencing the brand colors) in both `:root` and `.dark`. Produces Tailwind utilities `font-display`, `font-sans` (body), `font-mono` via `@theme inline`. Produces `.ember-glow` utility class and `ember-pulse`/`steam-rise` keyframes, consumed by Task 7's `LoadingScreen`.
- Consumed by: every later task in this plan (all shadcn primitives and custom components read these variables).

- [ ] **Step 1: Replace the `:root` and `.dark` blocks in `src/app/globals.css`**

Replace lines 6-39 (the `:root { ... }` and `.dark { ... }` blocks) with:

```css
:root {
  --radius: 0.625rem;

  /* Spice & Ember brand tokens */
  --charcoal-ember: #1c1410;
  --tandoor-clay: #c1502e;
  --turmeric-gold: #d9a441;
  --ghee-cream: #f3e9da;
  --betel-green: #4a6741;
  --smoke-grey: #8a7f73;

  /* Light mode semantic mapping */
  --background: var(--ghee-cream);
  --foreground: var(--charcoal-ember);
  --card: #fbf6ee;
  --card-foreground: var(--charcoal-ember);
  --popover: #fbf6ee;
  --popover-foreground: var(--charcoal-ember);
  --primary: var(--tandoor-clay);
  --primary-foreground: var(--ghee-cream);
  --secondary: #eadfc8;
  --secondary-foreground: var(--charcoal-ember);
  --muted: #eadfc8;
  --muted-foreground: #6b6055;
  --accent: var(--turmeric-gold);
  --accent-foreground: var(--charcoal-ember);
  --destructive: #a6341c;
  --destructive-foreground: var(--ghee-cream);
  --success: var(--betel-green);
  --success-foreground: var(--ghee-cream);
  --border: #dccdb0;
  --input: #dccdb0;
  --ring: var(--tandoor-clay);
}

.dark {
  --background: var(--charcoal-ember);
  --foreground: var(--ghee-cream);
  --card: #251c16;
  --card-foreground: var(--ghee-cream);
  --popover: #251c16;
  --popover-foreground: var(--ghee-cream);
  --primary: var(--tandoor-clay);
  --primary-foreground: var(--ghee-cream);
  --secondary: #332720;
  --secondary-foreground: var(--ghee-cream);
  --muted: #332720;
  --muted-foreground: #a99a8c;
  --accent: var(--turmeric-gold);
  --accent-foreground: var(--charcoal-ember);
  --destructive: #e5654a;
  --destructive-foreground: var(--charcoal-ember);
  --success: #6b8f5e;
  --success-foreground: var(--charcoal-ember);
  --border: #8a7f734d;
  --input: #8a7f734d;
  --ring: var(--tandoor-clay);
}
```

- [ ] **Step 2: Update the `@theme inline` block**

Replace the existing `@theme inline { ... }` block (original lines 41-60) with:

```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --font-display: var(--font-display);
  --font-sans: var(--font-body);
  --font-mono: var(--font-mono);
}
```

- [ ] **Step 3: Update the base layer and add signature-element utilities**

Replace the existing `@layer base { ... }` block (original lines 62-69) with:

```css
@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground font-sans;
  }
}

@keyframes ember-pulse {
  0%,
  100% {
    opacity: 0.4;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.15);
  }
}

@keyframes steam-rise {
  0% {
    transform: translateY(0) scale(1);
    opacity: 0.6;
  }
  100% {
    transform: translateY(-40px) scale(1.6);
    opacity: 0;
  }
}

.ember-glow {
  animation: ember-pulse 3s ease-in-out infinite;
}

.steam-particle {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: var(--ghee-cream);
  opacity: 0.5;
  animation: steam-rise 2.2s ease-in infinite;
}

.steam-particle-2 {
  animation-delay: 0.6s;
}

.steam-particle-3 {
  animation-delay: 1.2s;
}
```

- [ ] **Step 4: Replace fonts in `src/app/layout.tsx`**

Replace the full file content with:

```tsx
import type { Metadata } from "next";
import { Fraunces, Work_Sans, IBM_Plex_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { siteConfig } from "@/config/site";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const workSans = Work_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fraunces.variable} ${workSans.variable} ${plexMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.
Run: `npm run build` — expect the same result category as Phase 1's final state (either exits 0, or fails with the already-documented `@vercel/nft`/EPERM sandbox issue unrelated to this change — if it fails, confirm the error is that exact same signature, not a new one).

- [ ] **Step 6: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx
git commit -m "feat: apply Spice & Ember design tokens and brand fonts"
```

---

### Task 2: shadcn primitives — content & form

**Files:**

- Create (via CLI): `src/components/ui/button.tsx`, `src/components/ui/card.tsx`, `src/components/ui/input.tsx`, `src/components/ui/label.tsx`, `src/components/ui/textarea.tsx`, `src/components/ui/badge.tsx`, `src/components/ui/skeleton.tsx`
- Modify: `src/components/ui/badge.tsx` (add `spicy`/`fresh` variants)

**Interfaces:**

- Consumes: CSS variables from Task 1 (`bg-primary`, `bg-secondary`, `bg-success`, etc.) — no changes needed to CLI-generated files' color classes.
- Produces: `Button`, `Card`/`CardHeader`/`CardTitle`/`CardDescription`/`CardContent`/`CardFooter`, `Input`, `Label`, `Textarea`, `Badge` (with `variant: "default" | "secondary" | "destructive" | "outline" | "spicy" | "fresh"`), `Skeleton` — all exported from `src/components/ui/*`, consumed by Task 4 (Card gets a `glass` variant added on top) and Tasks 5-7.

- [ ] **Step 1: Install primitives via the shadcn CLI**

Run: `npx shadcn@latest add button card input label textarea badge skeleton`

This generates each file under `src/components/ui/` using the existing `components.json` config (New York style, CSS variables). Do not hand-edit the generated color classes — they already reference `bg-primary`, `text-secondary-foreground`, etc., which now resolve to the Spice & Ember palette via Task 1.

- [ ] **Step 2: Add `spicy` and `fresh` badge variants**

Open the generated `src/components/ui/badge.tsx`. It defines a `badgeVariants` object via `cva(...)` with a `variants.variant` map containing `default`, `secondary`, `destructive`, `outline`. Add two more entries to that same `variant` map (keep all four existing ones unchanged):

```ts
spicy:
  "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
fresh:
  "border-transparent bg-success text-success-foreground [a&]:hover:bg-success/90",
```

Then, on the base `cva(...)` classes shared by every variant (the first string argument to `cva`, applied to all badges), add the "ticket stamp" treatment by appending these utility classes to the existing base class string (don't remove any existing base classes — append):

```
font-mono uppercase tracking-wide
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/ui/button.tsx src/components/ui/card.tsx src/components/ui/input.tsx src/components/ui/label.tsx src/components/ui/textarea.tsx src/components/ui/badge.tsx src/components/ui/skeleton.tsx package.json package-lock.json
git commit -m "feat: install shadcn content/form primitives, add badge spicy/fresh variants"
```

---

### Task 3: shadcn primitives — overlays (Modal, Drawer, Toast)

**Files:**

- Create (via CLI): `src/components/ui/dialog.tsx`, `src/components/ui/drawer.tsx`, `src/components/ui/sonner.tsx`
- Modify: `src/components/providers/index.tsx`

**Interfaces:**

- Consumes: `ThemeProvider` composition from `src/components/providers/index.tsx` (Phase 1) — `sonner.tsx`'s `Toaster` needs the theme context to pick light/dark toast styling.
- Produces: `Dialog`/`DialogContent`/`DialogHeader`/`DialogTitle`/`DialogDescription`/`DialogFooter`/`DialogTrigger` (fulfills "Modal"), `Drawer`/`DrawerContent`/`DrawerTrigger`/`DrawerClose` (used here and by Task 5's `SiteHeader`), `Toaster` component + `toast()` function from `sonner` (fulfills "Toast") — mounted globally via `Providers` so any component can call `toast()`.

- [ ] **Step 1: Install primitives via the shadcn CLI**

Run: `npx shadcn@latest add dialog drawer sonner`

This installs `lucide-react` (icons, used by `dialog.tsx`'s close button) and `vaul` (used by `drawer.tsx`) as dependencies automatically.

- [ ] **Step 2: Mount `<Toaster />` globally**

Replace `src/components/providers/index.tsx` with:

```tsx
import type { WithChildren } from "@/types";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: WithChildren) {
  return (
    <ThemeProvider>
      {children}
      <Toaster />
    </ThemeProvider>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/ui/dialog.tsx src/components/ui/drawer.tsx src/components/ui/sonner.tsx src/components/providers/index.tsx package.json package-lock.json
git commit -m "feat: install shadcn overlay primitives (Modal, Drawer, Toast), mount Toaster globally"
```

---

### Task 4: GlassPanel + Card glass variant

**Files:**

- Create: `src/components/glass/glass-panel.tsx`
- Modify: `src/components/ui/card.tsx`

**Interfaces:**

- Consumes: `cn()` from `src/lib/utils.ts` (Phase 1).
- Produces: `<GlassPanel>` (`className?: string`, `children: React.ReactNode` — a styled `<div>`), and `<Card variant="glass">` — both consumed by the `/design-system` showcase page (Sub-project 3, not this plan) and any future page needing a translucent surface over the 3D scene.

- [ ] **Step 1: Write `src/components/glass/glass-panel.tsx`**

```tsx
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function GlassPanel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-xl border border-accent/20 bg-background/40 backdrop-blur-md",
        className,
      )}
      {...props}
    />
  );
}
```

- [ ] **Step 2: Add a `glass` variant to `Card`**

Open `src/components/ui/card.tsx`. The generated `Card` component is a plain function (no `cva` variants by default in shadcn's card). Change its signature to accept an optional `variant` prop and apply the glass treatment conditionally, keeping every existing class and prop untouched otherwise:

```tsx
function Card({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & { variant?: "default" | "glass" }) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        variant === "glass" &&
          "border-accent/20 bg-background/40 backdrop-blur-md shadow-none",
        className,
      )}
      {...props}
    />
  );
}
```

(Keep the file's existing `cn` import and every other exported sub-component — `CardHeader`, `CardTitle`, etc. — unchanged.)

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/glass/glass-panel.tsx src/components/ui/card.tsx
git commit -m "feat: add GlassPanel component and Card glass variant"
```

---

### Task 5: SiteHeader (with mobile nav + real test coverage)

**Files:**

- Create: `src/components/layout/site-header.tsx`
- Create: `src/components/layout/site-header.test.tsx`
- Create: `vitest.setup.ts`
- Modify: `vitest.config.ts`

**Interfaces:**

- Consumes: `useUiStore` (`isMobileNavOpen`, `setMobileNavOpen`) from `src/store/use-ui-store.ts` (Phase 1); `Drawer`/`DrawerContent`/`DrawerTrigger` from Task 3; `Button` from Task 2; `siteConfig` from `src/config/site.ts` (Phase 1).
- Produces: `<SiteHeader>` (no props — self-contained), consumed by the `/design-system` page (Sub-project 3) and any future page layout.

This is the first task needing React component rendering in tests, so it adds the testing-library toolchain.

- [ ] **Step 1: Install React Testing Library toolchain**

Run: `npm install -D @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom`

- [ ] **Step 2: Write `vitest.setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
```

- [ ] **Step 3: Update `vitest.config.ts`**

Replace the full file content with:

```ts
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
  },
});
```

- [ ] **Step 4: Write the failing test**

```tsx
// src/components/layout/site-header.test.tsx
import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SiteHeader } from "./site-header";
import { useUiStore } from "@/store/use-ui-store";

describe("SiteHeader", () => {
  beforeEach(() => {
    useUiStore.setState({ isMobileNavOpen: false });
  });

  it("renders the desktop nav links", () => {
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Menu" })).toHaveAttribute(
      "href",
      "/menu",
    );
    expect(screen.getByRole("link", { name: "Reservations" })).toHaveAttribute(
      "href",
      "/reservations",
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("opens the mobile nav in the store when the menu button is clicked", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    expect(useUiStore.getState().isMobileNavOpen).toBe(false);
    await user.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    expect(useUiStore.getState().isMobileNavOpen).toBe(true);
  });
});
```

- [ ] **Step 5: Run test to verify it fails**

Run: `npx vitest run src/components/layout/site-header.test.tsx`
Expected: FAIL — `Cannot find module './site-header'`

- [ ] **Step 6: Write `src/components/layout/site-header.tsx`**

```tsx
"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/use-ui-store";
import { siteConfig } from "@/config/site";

const NAV_ITEMS = [
  { label: "Menu", href: "/menu" },
  { label: "Reservations", href: "/reservations" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const isMobileNavOpen = useUiStore((state) => state.isMobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  return (
    <header className="border-border bg-background/80 sticky top-0 z-40 w-full border-b backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="font-display text-foreground text-xl font-semibold"
        >
          {siteConfig.name}
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-foreground font-sans text-sm font-medium transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Drawer
          open={isMobileNavOpen}
          onOpenChange={setMobileNavOpen}
          direction="right"
        >
          <DrawerTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="size-5" />
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <nav className="flex flex-col gap-6 p-6">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="font-display text-foreground text-lg"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </DrawerContent>
        </Drawer>
      </div>
    </header>
  );
}
```

- [ ] **Step 7: Run test to verify it passes**

Run: `npx vitest run src/components/layout/site-header.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 8: Run the full suite to confirm no regressions from the new jsdom environment**

Run: `npx vitest run`
Expected: all existing tests (Phase 1's `utils.test.ts`, `env.test.ts`, `use-ui-store.test.ts`) still PASS under the new global `jsdom` environment.

- [ ] **Step 9: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 10: Commit**

```bash
git add src/components/layout/site-header.tsx src/components/layout/site-header.test.tsx vitest.config.ts vitest.setup.ts package.json package-lock.json
git commit -m "feat: add SiteHeader with mobile nav, add React Testing Library toolchain"
```

---

### Task 6: SiteFooter

**Files:**

- Create: `src/components/layout/site-footer.tsx`

**Interfaces:**

- Consumes: `siteConfig` from `src/config/site.ts` (Phase 1).
- Produces: `<SiteFooter>` (no props), consumed by the `/design-system` page (Sub-project 3) and any future page layout.

- [ ] **Step 1: Write `src/components/layout/site-footer.tsx`**

```tsx
import Link from "next/link";
import { siteConfig } from "@/config/site";

const FOOTER_NAV = [
  { label: "Menu", href: "/menu" },
  { label: "Reservations", href: "/reservations" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Facebook", href: "https://facebook.com" },
];

export function SiteFooter() {
  return (
    <footer className="border-border bg-background border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-2">
          <span className="font-display text-foreground text-lg font-semibold">
            {siteConfig.name}
          </span>
          <p className="text-muted-foreground max-w-xs font-sans text-sm">
            {siteConfig.description}
          </p>
        </div>

        <nav className="flex flex-col gap-2">
          {FOOTER_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-foreground font-sans text-sm transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex gap-4">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground font-mono text-xs tracking-wide uppercase transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>

      <div className="border-border text-muted-foreground border-t px-4 py-4 text-center font-mono text-xs">
        © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/layout/site-footer.tsx
git commit -m "feat: add SiteFooter"
```

---

### Task 7: LoadingScreen

**Files:**

- Create: `src/components/loading/loading-screen.tsx`
- Modify: `src/lib/utils.ts`
- Modify: `src/lib/utils.test.ts`

**Interfaces:**

- Consumes: `.ember-glow`/`.steam-particle*` utility classes and `bg-primary`/`bg-muted` tokens from Task 1.
- Produces: `clampProgress(progress?: number): number | undefined` from `src/lib/utils.ts` (pure function, unit tested); `<LoadingScreen progress?: number, message?: string>` from `src/components/loading/loading-screen.tsx`, consumed by the `/design-system` page (Sub-project 3) and, later, real 3D-asset-loading states.

- [ ] **Step 1: Write the failing test for `clampProgress`**

Add to the end of `src/lib/utils.test.ts` (keep the existing `cn` describe block untouched, add a new one):

```ts
import { clampProgress } from "./utils";

describe("clampProgress", () => {
  it("returns undefined when given undefined", () => {
    expect(clampProgress(undefined)).toBeUndefined();
  });

  it("clamps values above 100 down to 100", () => {
    expect(clampProgress(150)).toBe(100);
  });

  it("clamps values below 0 up to 0", () => {
    expect(clampProgress(-20)).toBe(0);
  });

  it("passes through values already in range", () => {
    expect(clampProgress(42)).toBe(42);
  });
});
```

Also add `clampProgress` to the existing `import { cn } from "./utils";` line at the top of the file so it reads `import { cn, clampProgress } from "./utils";` (remove the separate import added above — consolidate into one import statement).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/utils.test.ts`
Expected: FAIL — `clampProgress` is not exported from `./utils`

- [ ] **Step 3: Add `clampProgress` to `src/lib/utils.ts`**

Append to the existing file (keep `cn` unchanged):

```ts
export function clampProgress(progress?: number): number | undefined {
  if (typeof progress !== "number") return undefined;
  return Math.min(100, Math.max(0, progress));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/utils.test.ts`
Expected: PASS (6 tests — 2 existing `cn` tests + 4 new `clampProgress` tests)

- [ ] **Step 5: Write `src/components/loading/loading-screen.tsx`**

```tsx
import { clampProgress } from "@/lib/utils";

interface LoadingScreenProps {
  progress?: number;
  message?: string;
}

export function LoadingScreen({
  progress,
  message = "Preparing your table...",
}: LoadingScreenProps) {
  const clampedProgress = clampProgress(progress);

  return (
    <div className="bg-background fixed inset-0 z-50 flex flex-col items-center justify-center gap-6">
      <div className="relative flex items-center justify-center">
        <div
          className="ember-glow bg-primary/40 absolute size-32 rounded-full blur-3xl"
          aria-hidden
        />
        <div className="absolute -top-8 flex gap-2" aria-hidden>
          <span className="steam-particle" />
          <span className="steam-particle steam-particle-2" />
          <span className="steam-particle steam-particle-3" />
        </div>
        <span className="font-display text-foreground relative text-3xl font-semibold">
          Goswami Cafe
        </span>
      </div>

      <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase">
        {message}
      </p>

      {clampedProgress !== undefined && (
        <div
          role="progressbar"
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="bg-muted h-1 w-48 overflow-hidden rounded-full"
        >
          <div
            className="bg-primary h-full transition-all duration-300"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 6: Verify**

Run: `npx vitest run` — expect all tests pass (existing suite + 4 new `clampProgress` tests).
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/loading/loading-screen.tsx src/lib/utils.ts src/lib/utils.test.ts
git commit -m "feat: add LoadingScreen with ember-glow/steam motif and clampProgress utility"
```

---

## Self-Review Notes

- **Spec coverage:** design tokens/fonts (Task 1), Buttons/Cards/Inputs/Badges/Skeleton (Task 2), Modal/Drawer/Toast (Task 3), Glass Components (Task 4), Navigation (Task 5), Footer (Task 6), Loading Screen (Task 7) — all UI Kit spec items covered. Typography Showcase and Color Palette are explicitly out of scope per the spec (belong to Sub-project 3).
- **Placeholder scan:** no TBD/TODO; every step has literal code or an exact command.
- **Type consistency:** `useUiStore`'s `isMobileNavOpen`/`setMobileNavOpen` (Phase 1) used identically in Task 5. `cn()` (Phase 1) used identically in Task 4 and Task 7. `siteConfig.name`/`siteConfig.description` (Phase 1) used identically in Task 5 and Task 6. `clampProgress` defined in Task 7 Step 3, consumed in the same task's Step 5 — no cross-task signature drift.
- **Known risk carried from Phase 1:** `npm run build` may still fail in this specific sandbox due to the already-documented `@vercel/nft`/EPERM issue, unrelated to any change in this plan. Task 1's Step 5 verification accounts for this explicitly.

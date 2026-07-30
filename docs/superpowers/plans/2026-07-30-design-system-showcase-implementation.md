# /design-system Showcase Page Implementation Plan (Phase 2, Final Sub-project)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `/design-system` route — a living-documentation page assembling every reusable component built across Phase 2 Sub-projects 1–3. No new reusable components; this is an assembly + documentation layer.

**Architecture:** A Server Component page (`src/app/design-system/page.tsx`) renders 11 section components. Each section stays a Server Component UNLESS it directly uses a client-only API (`useState`, `framer-motion`'s `motion` namespace, event handlers on a bare element) — in every such case, only the smallest possible piece is split into its own `"use client"` file and composed as a child, never the whole section. This is deliberate: most of Sub-projects 1–3's components already carry their own `"use client"` boundary internally (`Button`, `Chip`, `MotionReveal`, etc.), so a Server Component parent can render them directly per the RSC composition model — no parent-level `"use client"` needed just because a child has one. The 3D Showcase is `next/dynamic`-imported with `ssr: false` (R3F cannot SSR), using the existing `LoadingScreen`/`useSceneLoadingProgress` pairing as its fallback.

**Tech Stack:** Next.js 15 App Router (Server + Client Components), all Phase 2 Sub-project 1–3 components, Framer Motion, React Three Fiber (via existing `Scene3D`).

## Global Constraints

- No new reusable components — every component this page displays already exists in `src/components/`.
- No business/menu pages, no real menu data — every card/notification/alert renders sample data only.
- Client boundaries are minimal and precise: a section file gets `"use client"` only if it directly calls a client-only hook/API itself; if it merely renders already-client components as children, it stays a Server Component. Where a demo genuinely needs local state (`QuantitySelector`, `ConfirmDialog`, the removable `Chip` example, the `LoadingScreen` preview, the `Toast` trigger, the `GlassReflection` hover wrapper), that ONE piece is split into its own small client file in the same section's directory — never the whole section.
- The 3D Showcase is lazy-loaded via `next/dynamic({ ssr: false })`, with `LoadingScreen` (wired to `useSceneLoadingProgress`) as both the dynamic-import loading fallback and the internal `Scene3D` Suspense fallback.
- "Floating" in the Animation Showcase is a short note + `#3d-showcase` anchor link — not a second, DOM-specific floating implementation (`useFloatingAnimation` is GSAP+Three.js-specific).
- The 3D Showcase's dish selector drives `CameraController`'s `targetPosition`/`lookAt` props — this is what demonstrates the camera controller's actual purpose.
- `PropsTable`/`ShowcaseSection`/`ComponentDemo`/`TokenSwatch` are the ONLY markup for their respective concerns — no section hand-rolls its own heading structure, prop table, or token swatch.
- **Dependency drift risk:** this project has repeatedly hit real API drift on first/heavy use of a library surface. Verify against actually-installed package types before treating a compile error as your own mistake — fix forward with a minimal, disclosed adaptation.
- Testing: `useActiveBreakpoint` (the one new piece of logic) gets real Vitest coverage. Everything else in this plan — the page, all sections, all showcase-infrastructure components — gets `tsc`/`eslint` only, consistent with established precedent for presentational/assembly code.
- Every task ends with a commit. Never `git reset`/`git rebase`/amend — fix forward with new commits.
- Package manager: npm only.

---

### Task 1: Showcase infrastructure — ShowcaseSection, ComponentDemo, PropsTable, TokenSwatch

**Files:**

- Create: `src/components/design-system/showcase-section.tsx`
- Create: `src/components/design-system/props-table.tsx`
- Create: `src/components/design-system/component-demo.tsx`
- Create: `src/components/design-system/token-swatch.tsx`

**Interfaces:**

- Produces: `<ShowcaseSection id title description?>`, `<PropsTable rows: PropRow[]>` (+ exported `PropRow` type), `<ComponentDemo name description? props?: PropRow[]>`, `<TokenSwatch name value swatchClassName? swatchStyle?>` — all Server Components, consumed by every section built in Tasks 4–12.

- [ ] **Step 1: Write `src/components/design-system/props-table.tsx`**

```tsx
export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface PropsTableProps {
  rows: PropRow[];
}

export function PropsTable({ rows }: PropsTableProps) {
  return (
    <div className="border-border overflow-x-auto rounded-lg border">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/50 text-muted-foreground font-mono text-xs tracking-wide uppercase">
          <tr>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Type</th>
            <th className="px-4 py-2">Default</th>
            <th className="px-4 py-2">Description</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-border border-t">
              <td className="px-4 py-2 font-mono text-xs">{row.name}</td>
              <td className="text-muted-foreground px-4 py-2 font-mono text-xs">
                {row.type}
              </td>
              <td className="text-muted-foreground px-4 py-2 font-mono text-xs">
                {row.default ?? "—"}
              </td>
              <td className="text-muted-foreground px-4 py-2">
                {row.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 2: Write `src/components/design-system/component-demo.tsx`**

```tsx
import type { ReactNode } from "react";
import { PropsTable, type PropRow } from "./props-table";

export interface ComponentDemoProps {
  name: string;
  description?: string;
  props?: PropRow[];
  children: ReactNode;
}

export function ComponentDemo({
  name,
  description,
  props,
  children,
}: ComponentDemoProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-muted-foreground font-mono text-sm font-semibold tracking-wide uppercase">
          {name}
        </h3>
        {description && (
          <p className="text-muted-foreground mt-1 text-sm">{description}</p>
        )}
      </div>
      <div className="border-border bg-card flex flex-wrap items-center gap-4 rounded-lg border p-6">
        {children}
      </div>
      {props && props.length > 0 && <PropsTable rows={props} />}
    </div>
  );
}
```

- [ ] **Step 3: Write `src/components/design-system/showcase-section.tsx`**

```tsx
import type { ReactNode } from "react";

export interface ShowcaseSectionProps {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}

export function ShowcaseSection({
  id,
  title,
  description,
  children,
}: ShowcaseSectionProps) {
  return (
    <section id={id} className="border-border scroll-mt-24 border-b py-12">
      <div className="mb-8">
        <h2 className="font-display text-foreground text-2xl font-semibold">
          {title}
        </h2>
        {description && (
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            {description}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-10">{children}</div>
    </section>
  );
}
```

- [ ] **Step 4: Write `src/components/design-system/token-swatch.tsx`**

```tsx
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface TokenSwatchProps {
  name: string;
  value: string;
  swatchClassName?: string;
  swatchStyle?: CSSProperties;
}

export function TokenSwatch({
  name,
  value,
  swatchClassName,
  swatchStyle,
}: TokenSwatchProps) {
  return (
    <div className="border-border flex flex-col gap-2 rounded-lg border p-3">
      <div
        className={cn(
          "border-border h-16 w-full rounded-md border",
          swatchClassName,
        )}
        style={swatchStyle}
      />
      <div>
        <p className="text-sm font-semibold">{name}</p>
        <p className="text-muted-foreground font-mono text-xs">{value}</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/components/design-system/showcase-section.tsx src/components/design-system/props-table.tsx src/components/design-system/component-demo.tsx src/components/design-system/token-swatch.tsx
git commit -m "feat: add design-system showcase infrastructure (ShowcaseSection, PropsTable, ComponentDemo, TokenSwatch)"
```

---

### Task 2: Design token & component variant data modules

**Files:**

- Create: `src/components/design-system/design-tokens-data.ts`
- Create: `src/components/design-system/component-variants-data.ts`

**Interfaces:**

- Produces: `COLOR_TOKENS`, `SEMANTIC_COLOR_TOKENS`, `SPACING_SCALE`, `RADIUS_SCALE`, `SHADOW_SCALE`, `MOTION_TOKENS`, and `BUTTON_VARIANTS`/`BADGE_VARIANTS`/`ALERT_VARIANTS`/`CARD_VARIANTS` — consumed by the Design Tokens, Buttons, Feedback, and Developer Panel sections (Tasks 4, 5, 7, 12).

- [ ] **Step 1: Write `src/components/design-system/design-tokens-data.ts`**

```ts
export interface ColorToken {
  name: string;
  hex: string;
  cssVar: string;
}

export const COLOR_TOKENS: ColorToken[] = [
  { name: "Charcoal Ember", hex: "#1c1410", cssVar: "--charcoal-ember" },
  { name: "Tandoor Clay", hex: "#a8421f", cssVar: "--tandoor-clay" },
  { name: "Turmeric Gold", hex: "#d9a441", cssVar: "--turmeric-gold" },
  { name: "Ghee Cream", hex: "#f3e9da", cssVar: "--ghee-cream" },
  { name: "Betel Green", hex: "#4a6741", cssVar: "--betel-green" },
  { name: "Smoke Grey", hex: "#8a7f73", cssVar: "--smoke-grey" },
];

export interface SemanticColorToken {
  name: string;
  cssVar: string;
  swatchClass: string;
}

export const SEMANTIC_COLOR_TOKENS: SemanticColorToken[] = [
  { name: "Background", cssVar: "--background", swatchClass: "bg-background" },
  { name: "Primary", cssVar: "--primary", swatchClass: "bg-primary" },
  { name: "Secondary", cssVar: "--secondary", swatchClass: "bg-secondary" },
  { name: "Accent", cssVar: "--accent", swatchClass: "bg-accent" },
  { name: "Highlight", cssVar: "--highlight", swatchClass: "bg-highlight" },
  { name: "Success", cssVar: "--success", swatchClass: "bg-success" },
  {
    name: "Destructive",
    cssVar: "--destructive",
    swatchClass: "bg-destructive",
  },
  { name: "Muted", cssVar: "--muted", swatchClass: "bg-muted" },
  { name: "Border", cssVar: "--border", swatchClass: "bg-border" },
];

export const SPACING_SCALE = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "8",
  "10",
  "12",
  "16",
  "20",
  "24",
];

export const RADIUS_SCALE = [
  { name: "sm", className: "rounded-sm" },
  { name: "md", className: "rounded-md" },
  { name: "lg", className: "rounded-lg" },
  { name: "xl", className: "rounded-xl" },
  { name: "full", className: "rounded-full" },
];

export const SHADOW_SCALE = [
  { name: "sm", className: "shadow-sm" },
  { name: "md", className: "shadow-md" },
  { name: "lg", className: "shadow-lg" },
  { name: "xl", className: "shadow-xl" },
];

export interface MotionToken {
  name: string;
  duration: string;
  easing: string;
}

export const MOTION_TOKENS: MotionToken[] = [
  { name: "MotionReveal (default)", duration: "0.5s", easing: "easeOut" },
  { name: "GlassReflection sweep", duration: "0.8s", easing: "easeInOut" },
  {
    name: "useFloatingAnimation (default)",
    duration: "2s",
    easing: "sine.inOut",
  },
  {
    name: "CameraController (default)",
    duration: "2.5s",
    easing: "power2.out",
  },
];
```

- [ ] **Step 2: Write `src/components/design-system/component-variants-data.ts`**

```ts
export const BUTTON_VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
  "glass",
] as const;

export const BADGE_VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
  "spicy",
  "gold",
  "fresh",
] as const;

export const ALERT_VARIANTS = [
  "default",
  "destructive",
  "info",
  "success",
  "warning",
] as const;

export const CARD_VARIANTS = ["default", "glass"] as const;
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/design-system/design-tokens-data.ts src/components/design-system/component-variants-data.ts
git commit -m "feat: add design-system token and component-variant reference data"
```

---

### Task 3: useActiveBreakpoint hook + SidebarNav

**Files:**

- Create: `src/hooks/use-active-breakpoint.ts`
- Create: `src/hooks/use-active-breakpoint.test.ts`
- Create: `src/components/design-system/sections-data.ts`
- Create: `src/components/design-system/sidebar-nav.tsx`

**Interfaces:**

- Consumes: `Button` and `Drawer`/`DrawerContent`/`DrawerHeader`/`DrawerTitle`/`DrawerTrigger` (existing).
- Produces: `useActiveBreakpoint(): "base" | "sm" | "md" | "lg" | "xl" | "2xl"` (tested), `DESIGN_SYSTEM_SECTIONS: {id, label}[]`, `<SidebarNav sections>` — consumed by `page.tsx` (Task 4) and the Developer Panel (Task 12).

- [ ] **Step 1: Write the failing test for `useActiveBreakpoint`**

```ts
// src/hooks/use-active-breakpoint.test.ts
import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useActiveBreakpoint } from "./use-active-breakpoint";

function mockMatchMedia(activeWidths: number[]) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => {
    const match = /min-width: (\d+)px/.exec(query);
    const width = match ? Number(match[1]) : 0;
    return {
      matches: activeWidths.includes(width),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
  });
}

describe("useActiveBreakpoint", () => {
  it("returns 'base' when no breakpoint query matches", () => {
    mockMatchMedia([]);
    const { result } = renderHook(() => useActiveBreakpoint());
    expect(result.current).toBe("base");
  });

  it("returns the largest matching breakpoint", () => {
    mockMatchMedia([640, 768, 1024]);
    const { result } = renderHook(() => useActiveBreakpoint());
    expect(result.current).toBe("lg");
  });

  it("returns 'sm' when only the smallest breakpoint matches", () => {
    mockMatchMedia([640]);
    const { result } = renderHook(() => useActiveBreakpoint());
    expect(result.current).toBe("sm");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/hooks/use-active-breakpoint.test.ts`
Expected: FAIL — `Cannot find module './use-active-breakpoint'`

- [ ] **Step 3: Write `src/hooks/use-active-breakpoint.ts`**

```ts
"use client";

import { useEffect, useState } from "react";

const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS | "base";

export function useActiveBreakpoint(): Breakpoint {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("base");

  useEffect(() => {
    const queries = (
      Object.entries(BREAKPOINTS) as [Exclude<Breakpoint, "base">, number][]
    ).map(([name, width]) => ({
      name,
      mql: window.matchMedia(`(min-width: ${width}px)`),
    }));

    function update() {
      const active = queries.filter((q) => q.mql.matches).map((q) => q.name);
      setBreakpoint(active.length > 0 ? active[active.length - 1] : "base");
    }

    update();
    queries.forEach(({ mql }) => mql.addEventListener("change", update));
    return () => {
      queries.forEach(({ mql }) => mql.removeEventListener("change", update));
    };
  }, []);

  return breakpoint;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/hooks/use-active-breakpoint.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Write `src/components/design-system/sections-data.ts`**

```ts
export interface DesignSystemSection {
  id: string;
  label: string;
}

export const DESIGN_SYSTEM_SECTIONS: DesignSystemSection[] = [
  { id: "design-tokens", label: "Design Tokens" },
  { id: "buttons", label: "Buttons" },
  { id: "forms", label: "Forms" },
  { id: "cards", label: "Cards" },
  { id: "feedback", label: "Feedback" },
  { id: "navigation", label: "Navigation" },
  { id: "dialogs", label: "Dialogs" },
  { id: "loading", label: "Loading" },
  { id: "animation", label: "Animation Showcase" },
  { id: "3d-showcase", label: "3D Showcase" },
  { id: "developer-panel", label: "Developer Panel" },
];
```

- [ ] **Step 6: Write `src/components/design-system/sidebar-nav.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import type { DesignSystemSection } from "./sections-data";

export interface SidebarNavProps {
  sections: DesignSystemSection[];
}

function useActiveSection(sections: DesignSystemSection[]) {
  const [activeId, setActiveId] = useState(sections[0]?.id);

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -70% 0px" },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [sections]);

  return activeId;
}

function NavLinks({
  sections,
  activeId,
  onNavigate,
}: {
  sections: DesignSystemSection[];
  activeId: string | undefined;
  onNavigate?: () => void;
}) {
  return (
    <>
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          onClick={onNavigate}
          className={cn(
            "rounded-md px-2 py-1.5 font-mono text-xs tracking-wide uppercase transition-colors",
            activeId === section.id
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {section.label}
        </a>
      ))}
    </>
  );
}

export function SidebarNav({ sections }: SidebarNavProps) {
  const activeId = useActiveSection(sections);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <nav
        aria-label="Design system sections"
        className="border-border sticky top-24 hidden max-h-[calc(100vh-6rem)] w-48 shrink-0 flex-col gap-1 overflow-y-auto border-l pl-4 lg:flex"
      >
        <NavLinks sections={sections} activeId={activeId} />
      </nav>

      <div className="sticky top-4 z-30 mb-4 lg:hidden">
        <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
          <DrawerTrigger asChild>
            <Button variant="outline" size="sm">
              <Menu className="size-4" />
              Sections
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Sections</DrawerTitle>
            </DrawerHeader>
            <nav
              className="flex flex-col gap-1 p-4"
              aria-label="Design system sections"
            >
              <NavLinks
                sections={sections}
                activeId={activeId}
                onNavigate={() => setDrawerOpen(false)}
              />
            </nav>
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
}
```

- [ ] **Step 7: Verify**

Run: `npx vitest run` — expect all tests pass.
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 8: Commit**

```bash
git add src/hooks/use-active-breakpoint.ts src/hooks/use-active-breakpoint.test.ts src/components/design-system/sections-data.ts src/components/design-system/sidebar-nav.tsx
git commit -m "feat: add useActiveBreakpoint hook and SidebarNav"
```

---

### Task 4: Page shell + Design Tokens section

**Files:**

- Create: `src/app/design-system/page.tsx`
- Create: `src/app/design-system/_sections/design-tokens-section.tsx`

**Interfaces:**

- Consumes: `ShowcaseSection`, `TokenSwatch`, `PropsTable` (Task 1), token data (Task 2), `SidebarNav`/`DESIGN_SYSTEM_SECTIONS` (Task 3).
- Produces: the `/design-system` route itself, and the pattern every later task's section follows (import + render in `page.tsx`).

- [ ] **Step 1: Write `src/app/design-system/_sections/design-tokens-section.tsx`**

```tsx
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { TokenSwatch } from "@/components/design-system/token-swatch";
import { PropsTable } from "@/components/design-system/props-table";
import {
  COLOR_TOKENS,
  SEMANTIC_COLOR_TOKENS,
  RADIUS_SCALE,
  SHADOW_SCALE,
  MOTION_TOKENS,
} from "@/components/design-system/design-tokens-data";

export function DesignTokensSection() {
  return (
    <ShowcaseSection
      id="design-tokens"
      title="Design Tokens"
      description="The Spice & Ember palette, type scale, spacing, radius, shadow, and motion tokens every component in this system is built from."
    >
      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Brand Colors
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {COLOR_TOKENS.map((token) => (
            <TokenSwatch
              key={token.cssVar}
              name={token.name}
              value={token.hex}
              swatchStyle={{ backgroundColor: token.hex }}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Semantic Colors
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {SEMANTIC_COLOR_TOKENS.map((token) => (
            <TokenSwatch
              key={token.cssVar}
              name={token.name}
              value={`var(${token.cssVar})`}
              swatchClassName={token.swatchClass}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Typography
        </h3>
        <div className="flex flex-col gap-4">
          <p className="font-display text-4xl font-semibold">
            Display XL — Fraunces
          </p>
          <p className="font-display text-2xl font-semibold">
            Display LG — Fraunces
          </p>
          <p className="font-display text-xl font-medium">H1 / H2 — Fraunces</p>
          <p className="font-sans text-base">Body — Work Sans</p>
          <p className="text-muted-foreground font-sans text-sm">
            Caption — Work Sans
          </p>
          <p className="font-mono text-sm">Mono Text — IBM Plex Mono</p>
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Radius
        </h3>
        <div className="flex flex-wrap gap-4">
          {RADIUS_SCALE.map((radius) => (
            <div key={radius.name} className="flex flex-col items-center gap-2">
              <div className={`bg-primary size-16 ${radius.className}`} />
              <span className="text-muted-foreground font-mono text-xs">
                {radius.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Shadows
        </h3>
        <div className="flex flex-wrap gap-6">
          {SHADOW_SCALE.map((shadow) => (
            <div key={shadow.name} className="flex flex-col items-center gap-2">
              <div
                className={`bg-card size-16 rounded-lg ${shadow.className}`}
              />
              <span className="text-muted-foreground font-mono text-xs">
                {shadow.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Motion Tokens
        </h3>
        <PropsTable
          rows={MOTION_TOKENS.map((token) => ({
            name: token.name,
            type: token.duration,
            default: token.easing,
            description: "duration / easing",
          }))}
        />
      </div>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 2: Write `src/app/design-system/page.tsx`**

```tsx
import type { Metadata } from "next";
import { SidebarNav } from "@/components/design-system/sidebar-nav";
import { DESIGN_SYSTEM_SECTIONS } from "@/components/design-system/sections-data";
import { DesignTokensSection } from "./_sections/design-tokens-section";

export const metadata: Metadata = {
  title: "Design System — Goswami Cafe",
  description:
    "Internal living documentation for every reusable component in the Goswami Cafe design system.",
};

export default function DesignSystemPage() {
  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="min-w-0 flex-1">
        <header className="mb-12">
          <h1 className="font-display text-4xl font-bold">Design System</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            The internal, living documentation for every reusable component
            built for Goswami Cafe. Not part of the customer-facing site.
          </p>
        </header>

        <DesignTokensSection />
      </div>

      <SidebarNav sections={DESIGN_SYSTEM_SECTIONS} />
    </div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/app/design-system/page.tsx src/app/design-system/_sections/design-tokens-section.tsx
git commit -m "feat: add /design-system page shell with Design Tokens section"
```

---

### Task 5: Buttons + Forms sections

**Files:**

- Create: `src/app/design-system/_sections/buttons-section.tsx`
- Create: `src/app/design-system/_sections/forms-section.tsx`
- Create: `src/app/design-system/_sections/quantity-selector-demo.tsx`
- Modify: `src/app/design-system/page.tsx`

**Interfaces:**

- Consumes: `Button`, `MagneticButton`, `Input`, `SearchInput`, `Select`/`SelectContent`/`SelectItem`/`SelectTrigger`/`SelectValue`, `Checkbox`, `Label`, `RadioGroup`/`RadioGroupItem`, `QuantitySelector` (all existing).
- Produces: `ButtonsSection`, `FormsSection`, `<QuantitySelectorDemo>` (the one client island this task needs, since `QuantitySelector` requires controlled `value`/`onChange`).

- [ ] **Step 1: Write `src/app/design-system/_sections/buttons-section.tsx`**

```tsx
import { UtensilsCrossed } from "lucide-react";
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Button } from "@/components/ui/button";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { BUTTON_VARIANTS } from "@/components/design-system/component-variants-data";

export function ButtonsSection() {
  return (
    <ShowcaseSection
      id="buttons"
      title="Buttons"
      description="Every Button variant, size, and state, plus the MagneticButton hover effect."
    >
      <ComponentDemo
        name="Button — variants"
        props={[
          {
            name: "variant",
            type: BUTTON_VARIANTS.join(" | "),
            default: "default",
            description: "Visual style",
          },
          {
            name: "size",
            type: '"default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"',
            default: "default",
            description: "Button size",
          },
          {
            name: "loading",
            type: "boolean",
            default: "false",
            description: "Shows a spinner and aria-busy, disables the button",
          },
          {
            name: "asChild",
            type: "boolean",
            default: "false",
            description: "Render as the child element via Radix Slot",
          },
        ]}
      >
        {BUTTON_VARIANTS.map((variant) => (
          <Button key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </ComponentDemo>

      <ComponentDemo name="Button — sizes">
        <Button size="sm">Small</Button>
        <Button size="default">Medium</Button>
        <Button size="lg">Large</Button>
      </ComponentDemo>

      <ComponentDemo name="Button — states">
        <Button loading>Loading</Button>
        <Button disabled>Disabled</Button>
        <Button size="icon" aria-label="Add to order">
          <UtensilsCrossed className="size-4" />
        </Button>
      </ComponentDemo>

      <ComponentDemo
        name="MagneticButton"
        description="Wraps a Button and follows the cursor within its bounds."
        props={[
          {
            name: "strength",
            type: "number",
            default: "0.4",
            description: "How strongly the child follows the cursor",
          },
        ]}
      >
        <MagneticButton>
          <Button variant="glass">Hover me</Button>
        </MagneticButton>
      </ComponentDemo>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 2: Write `src/app/design-system/_sections/quantity-selector-demo.tsx`**

```tsx
"use client";

import { useState } from "react";
import { QuantitySelector } from "@/components/ui/quantity-selector";

export function QuantitySelectorDemo() {
  const [value, setValue] = useState(1);
  return <QuantitySelector value={value} onChange={setValue} />;
}
```

- [ ] **Step 3: Write `src/app/design-system/_sections/forms-section.tsx`**

```tsx
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { QuantitySelectorDemo } from "./quantity-selector-demo";

export function FormsSection() {
  return (
    <ShowcaseSection
      id="forms"
      title="Forms"
      description="Text input, search, select, checkbox, radio, and the quantity stepper."
    >
      <ComponentDemo name="Input">
        <Input placeholder="Your name" className="max-w-xs" />
      </ComponentDemo>

      <ComponentDemo name="SearchInput">
        <SearchInput placeholder="Search the menu..." className="max-w-xs" />
      </ComponentDemo>

      <ComponentDemo name="Select">
        <Select defaultValue="dine-in">
          <SelectTrigger className="max-w-xs">
            <SelectValue placeholder="Order type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dine-in">Dine in</SelectItem>
            <SelectItem value="takeaway">Takeaway</SelectItem>
            <SelectItem value="delivery">Delivery</SelectItem>
          </SelectContent>
        </Select>
      </ComponentDemo>

      <ComponentDemo name="Checkbox">
        <div className="flex items-center gap-2">
          <Checkbox id="extra-spicy" defaultChecked />
          <Label htmlFor="extra-spicy">Extra spicy</Label>
        </div>
      </ComponentDemo>

      <ComponentDemo name="Radio">
        <RadioGroup defaultValue="medium" className="flex gap-4">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="mild" id="spice-mild" />
            <Label htmlFor="spice-mild">Mild</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="medium" id="spice-medium" />
            <Label htmlFor="spice-medium">Medium</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="hot" id="spice-hot" />
            <Label htmlFor="spice-hot">Hot</Label>
          </div>
        </RadioGroup>
      </ComponentDemo>

      <ComponentDemo
        name="QuantitySelector"
        props={[
          { name: "value", type: "number", description: "Current quantity" },
          {
            name: "onChange",
            type: "(value: number) => void",
            description: "Called with the clamped next value",
          },
          {
            name: "min",
            type: "number",
            default: "1",
            description: "Minimum quantity",
          },
          {
            name: "max",
            type: "number",
            default: "99",
            description: "Maximum quantity",
          },
        ]}
      >
        <QuantitySelectorDemo />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 4: Update `src/app/design-system/page.tsx`**

Add these imports after the `DesignTokensSection` import:

```ts
import { ButtonsSection } from "./_sections/buttons-section";
import { FormsSection } from "./_sections/forms-section";
```

Add these two lines immediately after `<DesignTokensSection />`:

```tsx
        <ButtonsSection />
        <FormsSection />
```

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/app/design-system/_sections/buttons-section.tsx src/app/design-system/_sections/forms-section.tsx src/app/design-system/_sections/quantity-selector-demo.tsx src/app/design-system/page.tsx
git commit -m "feat: add Buttons and Forms sections to /design-system"
```

---

### Task 6: Cards section

**Files:**

- Create: `src/app/design-system/_sections/cards-section.tsx`
- Modify: `src/app/design-system/page.tsx`

**Interfaces:**

- Consumes: `FoodCard`, `CategoryCard`, `OfferCard`, `ReviewCard`, `GalleryCard`, `LoadingCard` (all existing; `OfferCard` already carries its own `"use client"` boundary internally, so this section stays a Server Component).
- Produces: `CardsSection`.

- [ ] **Step 1: Write `src/app/design-system/_sections/cards-section.tsx`**

```tsx
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { FoodCard } from "@/components/cards/food-card";
import { CategoryCard } from "@/components/cards/category-card";
import { OfferCard } from "@/components/cards/offer-card";
import { ReviewCard } from "@/components/cards/review-card";
import { GalleryCard } from "@/components/cards/gallery-card";
import { LoadingCard } from "@/components/cards/loading-card";

export function CardsSection() {
  return (
    <ShowcaseSection
      id="cards"
      title="Cards"
      description="Six specialized card layouts, all sharing one CardImagePlaceholder."
    >
      <ComponentDemo name="FoodCard">
        <FoodCard
          name="Butter Chicken"
          price="₹320"
          description="Slow-simmered tomato and butter gravy."
          badgeLabel="Popular"
          badgeVariant="spicy"
          className="max-w-xs"
        />
      </ComponentDemo>

      <ComponentDemo name="CategoryCard">
        <CategoryCard name="Starters" itemCount={12} className="max-w-xs" />
      </ComponentDemo>

      <ComponentDemo name="OfferCard">
        <OfferCard
          title="Weekday Lunch Deal"
          description="Any main + a chai, Monday to Friday."
          discountLabel="20% off"
          className="max-w-xs"
        />
      </ComponentDemo>

      <ComponentDemo name="ReviewCard">
        <ReviewCard
          reviewerName="Priya S."
          rating={5}
          text="Best butter chicken in the city, hands down."
          date="2 days ago"
          className="max-w-xs"
        />
      </ComponentDemo>

      <ComponentDemo name="GalleryCard">
        <GalleryCard caption="The dining room" className="max-w-xs" />
      </ComponentDemo>

      <ComponentDemo name="LoadingCard">
        <LoadingCard className="max-w-xs" />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 2: Update `src/app/design-system/page.tsx`**

Add the import after `FormsSection`'s import:

```ts
import { CardsSection } from "./_sections/cards-section";
```

Add the line after `<FormsSection />`:

```tsx
<CardsSection />
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/app/design-system/_sections/cards-section.tsx src/app/design-system/page.tsx
git commit -m "feat: add Cards section to /design-system"
```

---

### Task 7: Feedback section

**Files:**

- Create: `src/app/design-system/_sections/feedback-section.tsx`
- Create: `src/app/design-system/_sections/chip-demo.tsx`
- Create: `src/app/design-system/_sections/toast-trigger.tsx`
- Modify: `src/app/design-system/page.tsx`

**Interfaces:**

- Consumes: `Badge`, `Alert`/`AlertTitle`/`AlertDescription`, `Notification`, `Chip`, `Button`, `toast` from `sonner` (all existing), `BADGE_VARIANTS`/`ALERT_VARIANTS` (Task 2).
- Produces: `FeedbackSection`, `<ChipDemo>` (stateful, removable chip example), `<ToastTrigger>` (client, calls `toast()`).

- [ ] **Step 1: Write `src/app/design-system/_sections/chip-demo.tsx`**

```tsx
"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/chip";

const INITIAL_CHIPS = ["Spicy", "Vegetarian", "Gluten-free"];

export function ChipDemo() {
  const [chips, setChips] = useState<string[]>(INITIAL_CHIPS);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Chip
          key={chip}
          selected={selected === chip}
          onClick={() =>
            setSelected((current) => (current === chip ? null : chip))
          }
          onRemove={() =>
            setChips((current) => current.filter((c) => c !== chip))
          }
        >
          {chip}
        </Chip>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Write `src/app/design-system/_sections/toast-trigger.tsx`**

```tsx
"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ToastTrigger() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast("Reservation confirmed", {
          description: "Table for two at 7:30 PM.",
        })
      }
    >
      Show toast
    </Button>
  );
}
```

- [ ] **Step 3: Write `src/app/design-system/_sections/feedback-section.tsx`**

```tsx
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Notification } from "@/components/feedback/notification";
import {
  BADGE_VARIANTS,
  ALERT_VARIANTS,
} from "@/components/design-system/component-variants-data";
import { ChipDemo } from "./chip-demo";
import { ToastTrigger } from "./toast-trigger";

export function FeedbackSection() {
  return (
    <ShowcaseSection
      id="feedback"
      title="Feedback"
      description="Badges, alerts, toasts, notifications, and chips."
    >
      <ComponentDemo
        name="Badge"
        props={[
          {
            name: "variant",
            type: BADGE_VARIANTS.join(" | "),
            default: "default",
            description: "Visual style",
          },
        ]}
      >
        {BADGE_VARIANTS.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </ComponentDemo>

      <ComponentDemo
        name="Alert"
        props={[
          {
            name: "variant",
            type: ALERT_VARIANTS.join(" | "),
            default: "default",
            description: "Visual style",
          },
        ]}
      >
        <div className="flex w-full flex-col gap-3">
          {ALERT_VARIANTS.map((variant) => (
            <Alert key={variant} variant={variant}>
              <AlertTitle className="capitalize">{variant}</AlertTitle>
              <AlertDescription>This is a {variant} alert.</AlertDescription>
            </Alert>
          ))}
        </div>
      </ComponentDemo>

      <ComponentDemo
        name="Toast"
        description="Toasts are transient — click to trigger one."
      >
        <ToastTrigger />
      </ComponentDemo>

      <ComponentDemo name="Notification">
        <Notification
          title="New reservation"
          message="Table for 4 at 8:00 PM tonight."
          timestamp="2m ago"
        />
      </ComponentDemo>

      <ComponentDemo name="Chip" description="Selectable and removable.">
        <ChipDemo />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 4: Update `src/app/design-system/page.tsx`**

Add the import after `CardsSection`'s import:

```ts
import { FeedbackSection } from "./_sections/feedback-section";
```

Add the line after `<CardsSection />`:

```tsx
<FeedbackSection />
```

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/app/design-system/_sections/feedback-section.tsx src/app/design-system/_sections/chip-demo.tsx src/app/design-system/_sections/toast-trigger.tsx src/app/design-system/page.tsx
git commit -m "feat: add Feedback section to /design-system"
```

---

### Task 8: Navigation + Dialogs sections

**Files:**

- Create: `src/app/design-system/_sections/navigation-section.tsx`
- Create: `src/app/design-system/_sections/dialogs-section.tsx`
- Create: `src/app/design-system/_sections/confirm-dialog-demo.tsx`
- Modify: `src/app/design-system/page.tsx`

**Interfaces:**

- Consumes: `SiteHeader`, `SiteFooter`, `Dialog`/`DialogClose`/`DialogContent`/`DialogDescription`/`DialogFooter`/`DialogHeader`/`DialogTitle`/`DialogTrigger`, `Drawer`/`DrawerClose`/`DrawerContent`/`DrawerDescription`/`DrawerHeader`/`DrawerTitle`/`DrawerTrigger`, `Button`, `ConfirmDialog` (all existing).
- Produces: `NavigationSection`, `DialogsSection`, `<ConfirmDialogDemo>` (the one client island Dialogs needs — `ConfirmDialog` requires controlled `open`/`onOpenChange`, unlike `Dialog`/`Drawer` which support fully-uncontrolled `Trigger`-based usage).

- [ ] **Step 1: Write `src/app/design-system/_sections/navigation-section.tsx`**

```tsx
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export function NavigationSection() {
  return (
    <ShowcaseSection
      id="navigation"
      title="Navigation"
      description="The real SiteHeader (desktop nav + mobile drawer) and SiteFooter, shown as exhibits — this page doesn't wear them as its own chrome."
    >
      <ComponentDemo
        name="Header"
        description="Resize the window or use the menu icon to see the mobile drawer."
      >
        <div className="border-border w-full overflow-hidden rounded-lg border">
          <SiteHeader />
        </div>
      </ComponentDemo>

      <ComponentDemo name="Footer">
        <div className="border-border w-full overflow-hidden rounded-lg border">
          <SiteFooter />
        </div>
      </ComponentDemo>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 2: Write `src/app/design-system/_sections/confirm-dialog-demo.tsx`**

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";

export function ConfirmDialogDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete item
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this item?"
        description="This action cannot be undone."
        variant="destructive"
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}
```

- [ ] **Step 3: Write `src/app/design-system/_sections/dialogs-section.tsx`**

```tsx
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { ConfirmDialogDemo } from "./confirm-dialog-demo";

export function DialogsSection() {
  return (
    <ShowcaseSection
      id="dialogs"
      title="Dialogs"
      description="Modal, Drawer, and the ConfirmDialog composition — each behind a trigger."
    >
      <ComponentDemo name="Modal">
        <Dialog>
          <DialogTrigger asChild>
            <Button>Open modal</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reserve a table</DialogTitle>
              <DialogDescription>
                This is a modal dialog example.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Close</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ComponentDemo>

      <ComponentDemo name="Drawer">
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline">Open drawer</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
              <DrawerDescription>This is a drawer example.</DrawerDescription>
            </DrawerHeader>
            <div className="flex justify-end p-4">
              <DrawerClose asChild>
                <Button variant="outline">Close</Button>
              </DrawerClose>
            </div>
          </DrawerContent>
        </Drawer>
      </ComponentDemo>

      <ComponentDemo
        name="ConfirmDialog"
        description="A controlled composition on top of Dialog."
      >
        <ConfirmDialogDemo />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 4: Update `src/app/design-system/page.tsx`**

Add the imports after `FeedbackSection`'s import:

```ts
import { NavigationSection } from "./_sections/navigation-section";
import { DialogsSection } from "./_sections/dialogs-section";
```

Add the lines after `<FeedbackSection />`:

```tsx
        <NavigationSection />
        <DialogsSection />
```

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/app/design-system/_sections/navigation-section.tsx src/app/design-system/_sections/dialogs-section.tsx src/app/design-system/_sections/confirm-dialog-demo.tsx src/app/design-system/page.tsx
git commit -m "feat: add Navigation and Dialogs sections to /design-system"
```

---

### Task 9: Loading section

**Files:**

- Create: `src/app/design-system/_sections/loading-section.tsx`
- Create: `src/app/design-system/_sections/loading-screen-preview.tsx`
- Modify: `src/app/design-system/page.tsx`

**Interfaces:**

- Consumes: `Spinner`, `Skeleton`, `Progress`, `LoadingScreen`, `Button` (all existing).
- Produces: `LoadingSection`, `<LoadingScreenPreview>` (client — `LoadingScreen` is a `fixed inset-0` overlay, previewed on demand for a few seconds then auto-dismissed).

- [ ] **Step 1: Write `src/app/design-system/_sections/loading-screen-preview.tsx`**

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LoadingScreen } from "@/components/loading/loading-screen";

export function LoadingScreenPreview() {
  const [visible, setVisible] = useState(false);

  function handlePreview() {
    setVisible(true);
    window.setTimeout(() => setVisible(false), 2500);
  }

  return (
    <>
      <Button onClick={handlePreview}>Preview loading screen</Button>
      {visible && (
        <LoadingScreen progress={70} message="Preparing your table..." />
      )}
    </>
  );
}
```

- [ ] **Step 2: Write `src/app/design-system/_sections/loading-section.tsx`**

```tsx
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Spinner } from "@/components/ui/spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { LoadingScreenPreview } from "./loading-screen-preview";

export function LoadingSection() {
  return (
    <ShowcaseSection
      id="loading"
      title="Loading"
      description="Spinner, skeleton, progress, and the full-page loading screen."
    >
      <ComponentDemo name="Spinner">
        <Spinner size="sm" />
        <Spinner size="md" />
        <Spinner size="lg" />
      </ComponentDemo>

      <ComponentDemo name="Skeleton">
        <div className="flex w-48 flex-col gap-2">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      </ComponentDemo>

      <ComponentDemo name="Progress">
        <div className="flex w-48 flex-col gap-3">
          <Progress value={25} />
          <Progress value={60} />
          <Progress value={90} />
        </div>
      </ComponentDemo>

      <ComponentDemo
        name="LoadingScreen"
        description="A fixed full-page overlay — previewed for a few seconds."
      >
        <LoadingScreenPreview />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 3: Update `src/app/design-system/page.tsx`**

Add the import after `DialogsSection`'s import:

```ts
import { LoadingSection } from "./_sections/loading-section";
```

Add the line after `<DialogsSection />`:

```tsx
<LoadingSection />
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/app/design-system/_sections/loading-section.tsx src/app/design-system/_sections/loading-screen-preview.tsx src/app/design-system/page.tsx
git commit -m "feat: add Loading section to /design-system"
```

---

### Task 10: Animation Showcase section

**Files:**

- Create: `src/app/design-system/_sections/animation-section.tsx`
- Create: `src/app/design-system/_sections/glass-reflection-demo.tsx`
- Modify: `src/app/design-system/page.tsx`

**Interfaces:**

- Consumes: `MotionReveal`, `MagneticButton`, `GlassReflection`, `GlassPanel`, `Button` (all existing).
- Produces: `AnimationSection`, `<GlassReflectionDemo>` (client — `GlassReflection`'s documented contract requires an ancestor `motion` component declaring `initial="rest" whileHover="sweep"`; using Framer Motion's `motion` namespace directly requires that one file to be a Client Component, so it's split out rather than making the whole section client).

- [ ] **Step 1: Write `src/app/design-system/_sections/glass-reflection-demo.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { GlassPanel } from "@/components/glass/glass-panel";
import { GlassReflection } from "@/components/motion/glass-reflection";

export function GlassReflectionDemo() {
  return (
    <motion.div
      className="relative w-64 overflow-hidden rounded-lg"
      initial="rest"
      whileHover="sweep"
    >
      <GlassPanel className="p-6">
        <p className="font-display text-lg font-semibold">Hover me</p>
      </GlassPanel>
      <GlassReflection />
    </motion.div>
  );
}
```

- [ ] **Step 2: Write `src/app/design-system/_sections/animation-section.tsx`**

```tsx
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import {
  MotionReveal,
  type MotionRevealVariant,
} from "@/components/motion/motion-reveal";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { Button } from "@/components/ui/button";
import { GlassReflectionDemo } from "./glass-reflection-demo";

const REVEAL_VARIANTS: MotionRevealVariant[] = [
  "fade",
  "slide-up",
  "slide-down",
  "slide-left",
  "slide-right",
  "scale",
];

export function AnimationSection() {
  return (
    <ShowcaseSection
      id="animation"
      title="Animation Showcase"
      description="MotionReveal, GlassReflection, and MagneticButton — plus a pointer to the 3D Showcase for Floating, which is built for meshes, not DOM elements."
    >
      <ComponentDemo
        name="MotionReveal"
        description="Scroll this section into view to see each variant trigger."
        props={[
          {
            name: "variant",
            type: REVEAL_VARIANTS.join(" | "),
            default: "fade",
            description: "Reveal style",
          },
          {
            name: "duration",
            type: "number",
            default: "0.5",
            description: "Seconds",
          },
          {
            name: "delay",
            type: "number",
            default: "0",
            description: "Seconds",
          },
        ]}
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {REVEAL_VARIANTS.map((variant) => (
            <MotionReveal key={variant} variant={variant}>
              <div className="border-border bg-card flex h-20 items-center justify-center rounded-lg border font-mono text-xs">
                {variant}
              </div>
            </MotionReveal>
          ))}
        </div>
      </ComponentDemo>

      <ComponentDemo
        name="GlassReflection"
        description="Hover the panel to see the sheen sweep."
      >
        <GlassReflectionDemo />
      </ComponentDemo>

      <ComponentDemo name="MagneticButton">
        <MagneticButton>
          <Button variant="glass">Move your cursor here</Button>
        </MagneticButton>
      </ComponentDemo>

      <ComponentDemo name="Floating">
        <p className="text-muted-foreground text-sm">
          Floating is GSAP-driven and built for 3D meshes (via{" "}
          <code className="font-mono">useFloatingAnimation</code>), not DOM
          elements — see it on every dish in the{" "}
          <a href="#3d-showcase" className="text-primary underline">
            3D Showcase
          </a>{" "}
          below.
        </p>
      </ComponentDemo>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 3: Update `src/app/design-system/page.tsx`**

Add the import after `LoadingSection`'s import:

```ts
import { AnimationSection } from "./_sections/animation-section";
```

Add the line after `<LoadingSection />`:

```tsx
<AnimationSection />
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/app/design-system/_sections/animation-section.tsx src/app/design-system/_sections/glass-reflection-demo.tsx src/app/design-system/page.tsx
git commit -m "feat: add Animation Showcase section to /design-system"
```

---

### Task 11: 3D Showcase section

**Files:**

- Create: `src/app/design-system/_sections/three-d-showcase.tsx`
- Create: `src/app/design-system/_sections/three-d-showcase-section.tsx`
- Modify: `src/app/design-system/page.tsx`

**Interfaces:**

- Consumes: `Scene3D`, `FoodModel`, `SteamParticles`, `DevStats`, `useSceneLoadingProgress`, `LoadingScreen`, `Chip`, `FoodModelType` (all existing).
- Produces: `ThreeDShowcaseSection` — `next/dynamic`-imported, `ssr: false`, so this is the one section that genuinely needs both `"use client"` (it uses `dynamic()` with `ssr:false`, which App Router requires be called from a Client Component) and its own loading fallback.

- [ ] **Step 1: Write `src/app/design-system/_sections/three-d-showcase.tsx`**

```tsx
"use client";

import { Suspense, useState } from "react";
import { Scene3D } from "@/components/3d/scene-canvas";
import { FoodModel } from "@/components/3d/food-model";
import { SteamParticles } from "@/components/3d/steam-particles";
import { DevStats } from "@/components/3d/dev-stats";
import { Chip } from "@/components/ui/chip";
import { LoadingScreen } from "@/components/loading/loading-screen";
import { useSceneLoadingProgress } from "@/hooks/use-scene-loading-progress";
import type { FoodModelType } from "@/lib/3d/food-model-registry";

interface Dish {
  type: FoodModelType;
  label: string;
  x: number;
  steam?: boolean;
}

const DISHES: Dish[] = [
  { type: "burger", label: "Burger", x: -4 },
  { type: "pizza", label: "Pizza", x: -2 },
  { type: "coffee", label: "Coffee", x: 0, steam: true },
  { type: "momos", label: "Momos", x: 2, steam: true },
  { type: "noodles", label: "Noodles", x: 4 },
];

function SceneLoadingFallback() {
  const progress = useSceneLoadingProgress();
  return <LoadingScreen progress={progress} message="Loading dishes..." />;
}

export function ThreeDShowcase() {
  const [selected, setSelected] = useState<FoodModelType>("coffee");
  const selectedDish =
    DISHES.find((dish) => dish.type === selected) ?? DISHES[2];

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex-1">
        <Suspense fallback={<SceneLoadingFallback />}>
          <Scene3D
            camera={{
              targetPosition: [selectedDish.x, 1.5, 4],
              lookAt: [selectedDish.x, 0, 0],
            }}
          >
            {DISHES.map((dish) => (
              <group key={dish.type}>
                <FoodModel
                  modelType={dish.type}
                  position={[dish.x, 0, 0]}
                  scale={0.6}
                />
                {dish.steam && <SteamParticles position={[dish.x, 0.6, 0]} />}
              </group>
            ))}
            <DevStats />
          </Scene3D>
        </Suspense>
      </div>
      <div className="border-border bg-card flex flex-wrap gap-2 border-t p-4">
        {DISHES.map((dish) => (
          <Chip
            key={dish.type}
            selected={selected === dish.type}
            onClick={() => setSelected(dish.type)}
          >
            {dish.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Write `src/app/design-system/_sections/three-d-showcase-section.tsx`**

```tsx
"use client";

import dynamic from "next/dynamic";
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { LoadingScreen } from "@/components/loading/loading-screen";

const ThreeDShowcase = dynamic(
  () => import("./three-d-showcase").then((mod) => mod.ThreeDShowcase),
  {
    ssr: false,
    loading: () => <LoadingScreen message="Loading 3D scene..." />,
  },
);

export function ThreeDShowcaseSection() {
  return (
    <ShowcaseSection
      id="3d-showcase"
      title="3D Showcase"
      description="Every FoodModel placeholder in one Scene3D — pick a dish to see the CameraController focus it, with steam, reflection floor, and HDRI lighting all active. DevStats (dev-only) and the dev-only orbit controls are already built into Scene3D."
    >
      <div className="border-border h-[520px] w-full overflow-hidden rounded-lg border">
        <ThreeDShowcase />
      </div>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 3: Update `src/app/design-system/page.tsx`**

Add the import after `AnimationSection`'s import:

```ts
import { ThreeDShowcaseSection } from "./_sections/three-d-showcase-section";
```

Add the line after `<AnimationSection />`:

```tsx
<ThreeDShowcaseSection />
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/app/design-system/_sections/three-d-showcase.tsx src/app/design-system/_sections/three-d-showcase-section.tsx src/app/design-system/page.tsx
git commit -m "feat: add lazy-loaded 3D Showcase section to /design-system"
```

---

### Task 12: Developer Panel section + final verification

**Files:**

- Create: `src/components/design-system/dev-panel-live.tsx`
- Create: `src/app/design-system/_sections/developer-panel-section.tsx`
- Modify: `src/app/design-system/page.tsx`

**Interfaces:**

- Consumes: `useTheme` from `next-themes`, `useActiveBreakpoint` (Task 3), `PropsTable` (Task 1), `SPACING_SCALE`/`SEMANTIC_COLOR_TOKENS` (Task 2), `BUTTON_VARIANTS`/`BADGE_VARIANTS`/`ALERT_VARIANTS`/`CARD_VARIANTS` (Task 2).
- Produces: `<DevPanelLive>` (the only client component in this section — theme + active breakpoint are genuinely live; FPS and Performance Stats point at the 3D Showcase's existing `DevStats`/`PerformanceGuard` rather than duplicating a meter), `DeveloperPanelSection`. This is the last task — `page.tsx` reaches its final, complete state.

- [ ] **Step 1: Write `src/components/design-system/dev-panel-live.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useActiveBreakpoint } from "@/hooks/use-active-breakpoint";

export function DevPanelLive() {
  const { resolvedTheme } = useTheme();
  const breakpoint = useActiveBreakpoint();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <dl className="border-border bg-card grid grid-cols-2 gap-4 rounded-lg border p-4 font-mono text-sm sm:grid-cols-4">
      <div>
        <dt className="text-muted-foreground text-xs uppercase">Theme</dt>
        <dd className="font-semibold">{mounted ? resolvedTheme : "—"}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs uppercase">Breakpoint</dt>
        <dd className="font-semibold">{breakpoint}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs uppercase">FPS</dt>
        <dd className="font-semibold">
          <a href="#3d-showcase" className="text-primary underline">
            See 3D Showcase
          </a>
        </dd>
      </div>
      <div>
        <dt className="text-muted-foreground text-xs uppercase">Perf Stats</dt>
        <dd className="font-semibold">
          <a href="#3d-showcase" className="text-primary underline">
            See 3D Showcase
          </a>
        </dd>
      </div>
    </dl>
  );
}
```

- [ ] **Step 2: Write `src/app/design-system/_sections/developer-panel-section.tsx`**

```tsx
import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { PropsTable } from "@/components/design-system/props-table";
import { DevPanelLive } from "@/components/design-system/dev-panel-live";
import {
  SPACING_SCALE,
  SEMANTIC_COLOR_TOKENS,
} from "@/components/design-system/design-tokens-data";
import {
  BUTTON_VARIANTS,
  BADGE_VARIANTS,
  ALERT_VARIANTS,
  CARD_VARIANTS,
} from "@/components/design-system/component-variants-data";

export function DeveloperPanelSection() {
  return (
    <ShowcaseSection
      id="developer-panel"
      title="Developer Panel"
      description="Live environment state plus static reference data for building against this design system."
    >
      <DevPanelLive />

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Breakpoints
        </h3>
        <PropsTable
          rows={[
            { name: "sm", type: "640px", description: "Small tablets and up" },
            { name: "md", type: "768px", description: "Tablets and up" },
            { name: "lg", type: "1024px", description: "Laptops and up" },
            { name: "xl", type: "1280px", description: "Desktops and up" },
            {
              name: "2xl",
              type: "1536px",
              description: "Large desktops and up",
            },
          ]}
        />
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Spacing Scale
        </h3>
        <div className="flex flex-wrap items-end gap-3">
          {SPACING_SCALE.map((step) => (
            <div key={step} className="flex flex-col items-center gap-1">
              <div
                className="bg-primary w-4"
                style={{ height: `calc(var(--spacing) * ${step})` }}
              />
              <span className="text-muted-foreground font-mono text-xs">
                {step}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          CSS Variables
        </h3>
        <PropsTable
          rows={SEMANTIC_COLOR_TOKENS.map((token) => ({
            name: token.cssVar,
            type: "color",
            description: token.name,
          }))}
        />
      </div>

      <div>
        <h3 className="text-muted-foreground mb-4 font-mono text-sm font-semibold tracking-wide uppercase">
          Component Variants
        </h3>
        <PropsTable
          rows={[
            {
              name: "Button",
              type: BUTTON_VARIANTS.join(" | "),
              description: "variant prop",
            },
            {
              name: "Badge",
              type: BADGE_VARIANTS.join(" | "),
              description: "variant prop",
            },
            {
              name: "Alert",
              type: ALERT_VARIANTS.join(" | "),
              description: "variant prop",
            },
            {
              name: "Card",
              type: CARD_VARIANTS.join(" | "),
              description: "variant prop",
            },
          ]}
        />
      </div>
    </ShowcaseSection>
  );
}
```

- [ ] **Step 3: Update `src/app/design-system/page.tsx`**

Add the import after `ThreeDShowcaseSection`'s import:

```ts
import { DeveloperPanelSection } from "./_sections/developer-panel-section";
```

Add the line after `<ThreeDShowcaseSection />`:

```tsx
<DeveloperPanelSection />
```

- [ ] **Step 4: Verify**

Run: `npx vitest run` — expect all tests pass (full suite, no regressions).
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.
Run: `npm run build` — expect the established baseline result (either exits 0, or fails with the already-documented sandbox `@vercel/nft`/EPERM issue, unrelated to this change — if it fails, confirm the error signature matches that known issue). Unlike prior phases, this is the FIRST task in the whole project where `src/app/` actually has a route with content beyond the auth API handler — if the build succeeds, confirm the build output lists a `/design-system` route.

- [ ] **Step 5: Commit**

```bash
git add src/components/design-system/dev-panel-live.tsx src/app/design-system/_sections/developer-panel-section.tsx src/app/design-system/page.tsx
git commit -m "feat: add Developer Panel section to /design-system, completing the page"
```

---

## Self-Review Notes

- **Spec coverage:** all 11 sections (Design Tokens, Buttons, Forms, Cards, Feedback, Navigation, Dialogs, Loading, Animation Showcase, 3D Showcase, Developer Panel) covered across Tasks 4–12; showcase infrastructure (Task 1), reference data (Task 2), and navigation/breakpoint tooling (Task 3) covered first since every section depends on them.
- **Placeholder scan:** no TBD/TODO; every step has literal code or an exact command.
- **Type consistency:** `PropRow` (Task 1) used identically by every section's `props` array (Tasks 4, 5, 7, 10, 12). `DesignSystemSection`/`DESIGN_SYSTEM_SECTIONS` (Task 3) consumed by `SidebarNav` (Task 3) and never redefined elsewhere. `FoodModelType` (existing, Sub-project 2) used identically in `three-d-showcase.tsx`'s `Dish` interface (Task 11). `BUTTON_VARIANTS`/`BADGE_VARIANTS`/`ALERT_VARIANTS`/`CARD_VARIANTS` (Task 2) consumed identically in Buttons (Task 5), Feedback (Task 7), and Developer Panel (Task 12) — one source of truth, no redefinition.
- **`page.tsx` incremental assembly verified:** each task from 4–12 adds exactly one import + one JSX line to `page.tsx`, in the same order as `DESIGN_SYSTEM_SECTIONS` (Task 3), so the sidebar nav's anchors always match the page's actual section order once Task 12 completes.
- **Server/Client boundary discipline:** of the 11 sections, only `ThreeDShowcaseSection` (Task 11) needs `"use client"` at the section level (required by `next/dynamic({ ssr: false })`). Every other section stays a Server Component; the 8 places genuine client state is needed (`QuantitySelectorDemo`, `ChipDemo`, `ToastTrigger`, `ConfirmDialogDemo`, `LoadingScreenPreview`, `GlassReflectionDemo`, `SidebarNav`, `DevPanelLive`) are each isolated to their own small file per the Global Constraints.

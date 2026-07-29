# Goswami Cafe — /design-system Showcase Page (Phase 2, Final Sub-project) — Design

Date: 2026-07-30
Status: Approved

## Purpose

Build the internal `/design-system` route — a living-documentation page
assembling every reusable component built across Phase 2 (UI Kit, 3D Scene
Engine, Design System Extensions). Not part of the customer-facing site.
This is the **final piece** of Phase 2:

1. UI Kit (complete)
2. 3D Scene Engine (complete)
3. Design System Extensions (complete)
4. **`/design-system` showcase page** (this spec)

No new reusable components are built here — everything requested already
exists from Sub-projects 1–3. This is genuinely an assembly + documentation
layer.

## Page structure

Single scrollable page at `src/app/design-system/page.tsx` (Server
Component), with a sticky sidebar nav that scroll-spies the 11 sections and
jumps to them via anchors. Sidebar collapses to a dropdown/drawer on mobile.

Sections, in order: Design Tokens, Buttons, Forms, Cards, Feedback,
Navigation, Dialogs, Loading, Animation Showcase, 3D Showcase, Developer
Panel.

## Showcase infrastructure (`src/components/design-system/`)

Kept separate from the real component library (`src/components/ui/`,
`cards/`, etc.) since these are documentation-only building blocks, not
reusable app UI:

- `<ShowcaseSection id title description>` — Server Component. Consistent
  `<section id>` + heading + description wrapper every one of the 11
  sections uses — the single place that markup exists, so no section
  hand-rolls its own heading structure.
- `<PropsTable rows: {name, type, default?, description}[]>` — Server
  Component rendering a component's documented prop surface as a table.
  Fed static data per component (hand-authored, matching each component's
  actual exported prop types — not runtime-introspected; introspection
  would need a build-time tool like react-docgen, out of scope for this
  page).
- `<SidebarNav sections: {id, label}[]>` — Client Component (scroll-spy
  needs `IntersectionObserver`/scroll listeners). The only navigation
  chrome on the page.
- `<TokenSwatch>` — small reusable color/spacing/radius/shadow swatch
  renderer, used by the Design Tokens section instead of each token type
  hand-rolling its own swatch markup.
- Static data modules (`design-tokens-data.ts`, `component-variants-data.ts`,
  etc.) — hand-authored reference data (token hex values, Tailwind spacing/
  radius/shadow scale, motion durations used across the codebase, each
  component's variant list). CSS custom properties aren't readable at
  module-eval time without DOM access, so token hex values are an
  intentional, documented duplication of the six brand hex values already
  in `globals.css` — the same tradeoff already accepted in the 3D Scene
  Engine's `materials.ts`.

## Section-by-section notes

**Design Tokens** — Colors (all 6 brand tokens + semantic mappings, each
showing token name/hex/CSS variable per the original Phase 2 brief),
Typography (Fraunces/Work Sans/IBM Plex Mono at their actual sizes),
Spacing (Tailwind's default scale), Radius (the project's `--radius`
scale), Shadows (Tailwind's default shadow scale — this project hasn't
defined a custom one), Motion Tokens (a reference table of durations/eases
actually used: `MotionReveal`'s 0.5s/`easeOut` default, `GlassReflection`'s
0.8s sweep, `useFloatingAnimation`'s 2s/`sine.inOut` default,
`CameraController`'s 2.5s/`power2.out` default).

**Buttons** — Primary/Secondary/Glass/Ghost/Outline/Loading/Disabled all
render the real `Button` with its actual variant/prop values.
`MagneticButton` wraps a `Button` to demonstrate the hover effect.

**Forms** — `Input`, `SearchInput`, `Select`, `Checkbox`, `RadioGroup` (as
`Radio`), `QuantitySelector` — all rendered live with real, minimal
client-side state where needed (e.g., `QuantitySelector` needs a
`useState` to be interactive — the smallest possible client island per
control, not one giant client wrapper for the whole Forms section).

**Cards** — all 6 (`FoodCard`, `CategoryCard`, `OfferCard`, `ReviewCard`,
`GalleryCard`, `LoadingCard`) rendered with representative sample data
(dish names, prices, review text) — sample data only, no real menu
content, consistent with Sub-project 3's precedent.

**Feedback** — `Badge` (all variants), `Alert` (all 5 variants including
the new info/success/warning), `Toast` (a button that calls `toast()` from
`sonner` on click — this is the one place in the whole page a Toast can be
meaningfully demonstrated, since toasts are inherently transient),
`Notification`, `Chip` (including a removable, stateful example).

**Navigation** — the real `SiteHeader` (desktop nav + mobile Drawer) and
`SiteFooter` rendered inline in an isolated preview frame (not the actual
page chrome — this route doesn't wear the site's real header/footer, it
shows them as exhibits).

**Dialogs** — `Dialog` (as "Modal"), `Drawer`, `ConfirmDialog` — each
behind a trigger button, since dialogs only make sense open-on-demand.

**Loading** — `Spinner` (all sizes), `Skeleton`, `Progress` (at a few
sample values), `LoadingScreen` (behind a "Preview" trigger — it's a
`fixed inset-0` overlay, so it can't just sit inline in the page flow;
clicking a button shows it for a few seconds then auto-dismisses).

**Animation Showcase** — `MotionReveal` (all 6 variants triggered via
`whileInView` as the user scrolls to them — this section IS the demo),
`GlassReflection` (wrapped in the required ancestor `motion` hover
wrapper per its documented contract), `MagneticButton`, "Floating" as a
short note + anchor link down to the 3D Showcase (not a second
implementation).

**3D Showcase** — `next/dynamic`-imported with `ssr: false` (R3F can't
SSR), showing `LoadingScreen` wired to `useSceneLoadingProgress` as the
loading fallback. One `Scene3D` Canvas containing all 5 `FoodModel`s
(burger/pizza/coffee/momos/noodles) positioned in a row, `SteamParticles`
over the coffee and momos models, `ReflectionFloor`/`SceneEnvironment`/
`SceneLighting` all active (they're already composed into `Scene3D`).
`Chip` selectors below the canvas let a user pick a dish; the selection
drives `CameraController`'s `targetPosition` prop to focus that dish —
this is what actually demonstrates the camera controller doing its job.
`DevOrbitControls`/`DevStats` are already dev-only gated inside `Scene3D`
and `PerformanceGuard` respectively — nothing extra needed for
"Performance" beyond what's already built in.

**Developer Panel** — `<DevPanelLive>` (client island, the ONLY client
component in this section): current theme via `useTheme()` (same pattern
as `ThemeToggle`), current active breakpoint via a small new
`useActiveBreakpoint()` hook (matches Tailwind's default breakpoints via
`matchMedia`). Everything else in this section — FPS (a note pointing at
the 3D section's `DevStats` overlay, not a duplicate meter), Performance
Stats (same pointer), Spacing Scale, CSS Variables, Component Variants —
are static Server-rendered reference tables using the same data modules
the Design Tokens section uses.

## Testing approach

Extends the established project pattern:

- **Real Vitest coverage**: `useActiveBreakpoint` (the one new piece of
  logic this sub-project introduces — mockable via `window.matchMedia`,
  which already has a jsdom shim in `vitest.setup.ts` from Phase 2
  Sub-project 1).
- **`tsc`/`eslint` only, no bespoke test**: the page itself and all
  showcase-infrastructure components (`ShowcaseSection`, `PropsTable`,
  `SidebarNav`, `TokenSwatch`, `DevPanelLive`'s theme-display half) — these
  are presentational assembly code with no logic branching beyond what's
  already tested in the real components they display. The 3D Showcase
  wrapper gets no test (WebGL, per established precedent).

## Explicitly out of scope

- No new reusable components — every component this page displays already
  exists.
- No real menu/business content — sample data only throughout.
- No runtime prop introspection tooling (react-docgen or similar) — prop
  tables are hand-authored static data.
- No changes to the real `SiteHeader`/`SiteFooter`/any Sub-project 1–3
  component beyond what's already shipped (this page only _displays_ them).

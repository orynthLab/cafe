# Goswami Cafe — Design System Extensions (Phase 2, Sub-project 3a of 4) — Design

Date: 2026-07-29
Status: Approved

## Purpose

Build the ~20 components/utilities the `/design-system` showcase page needs
that don't exist yet. Phase 2 is now four sub-projects:

1. UI Kit (complete) — Button, Card, Input, Label, Textarea, Badge, Skeleton,
   Dialog, Drawer, Toast, GlassPanel, SiteHeader, SiteFooter, LoadingScreen
2. 3D Scene Engine (complete) — Scene3D, FoodModel, and the full 3D pipeline
3. **Design System Extensions** (this spec) — the missing components
4. `/design-system` showcase page — separate spec, assembles 1, 2, and 3

This spec covers only Sub-project 3. **No showcase page, no business/menu
pages.** Every deliverable is a reusable component or utility.

## Architecture

### Form controls

- **Select, Checkbox, RadioGroup** — shadcn CLI (`npx shadcn add select
checkbox radio-group`), re-themed automatically via existing CSS
  variables, same pattern as UI Kit's primitives.
- **SearchInput** (`src/components/ui/search-input.tsx`) — wraps the
  existing `Input` with a leading Lucide `Search` icon; not a new
  primitive, a composition.
- **QuantitySelector** (`src/components/ui/quantity-selector.tsx`) —
  `value`/`onChange`/`min`/`max`/`step`/`disabled` stepper built from the
  existing `Button` (icon size, outline variant). Clamping logic
  (`clampQuantity`) is a pure, exported, unit-tested function — the one
  piece of real logic in this component.

### Specialized cards (`src/components/cards/`)

FoodCard, CategoryCard, ReviewCard, OfferCard, GalleryCard, LoadingCard —
all built on the existing `Card`/`CardHeader`/`CardContent`/`CardFooter`
primitives. They share one new sub-component, `CardImagePlaceholder`
(icon + gradient block), instead of six copies of the same placeholder
markup — this is the concrete mechanism satisfying "no duplicate code"
for this group. `LoadingCard` reuses the existing `Skeleton` component in
the same layout shape as `FoodCard`, so a list can show real cards and
loading cards interchangeably without a layout shift.

Image placeholders are icon-on-gradient blocks (Tandoor Clay → Turmeric
Gold), not real images — no photography exists yet, and building actual
menu content is explicitly out of scope. Every card accepts an
`imageSrc?: string` prop for a future real `<Image>` to slot in without
an API change; when absent, `CardImagePlaceholder` renders.

### Navigation

- **Breadcrumb** — shadcn CLI (`npx shadcn add breadcrumb`).

### Feedback

- **Alert** — shadcn CLI (`npx shadcn add alert`), variants for
  info/success/warning/danger mapped onto existing tokens
  (`--accent`/`--success`/new inline warning tone/`--destructive`).
- **Chip** (`src/components/ui/chip.tsx`) — custom. Distinct from `Badge`:
  interactive (`onClick`), optionally removable (`onRemove` renders a
  close icon), optional `selected` state (`aria-pressed`). Badge stays a
  static label; Chip is for filters/tags a user can act on.
- **Notification** (`src/components/feedback/notification.tsx`) — custom.
  Distinct from the existing ephemeral `Toast`: a persistent, card-shaped
  list item (icon, title, message, timestamp in `font-mono`, optional
  dismiss) for a notification center/list, not a popup.

### Dialogs

- **ConfirmDialog** (`src/components/dialogs/confirm-dialog.tsx`) — a
  composition on top of the existing `Dialog` primitives:
  `open`/`onOpenChange`/`title`/`description`/`confirmLabel`/
  `cancelLabel`/`onConfirm`/`variant` (`"default" | "destructive"`). Not a
  new primitive — reuses `Dialog`, `DialogContent`, etc. entirely.

### Loading

- **Spinner** (`src/components/ui/spinner.tsx`) — `Loader2` from
  `lucide-react` with `animate-spin`, `size` variants (`sm`/`md`/`lg`).
- **Progress** — shadcn CLI (`npx shadcn add progress`). `LoadingScreen`
  (UI Kit, Sub-project 1) currently hand-rolls its own progress bar
  `<div>` — this sub-project refactors `LoadingScreen` to render the new
  `Progress` component instead, so there's exactly one progress-bar
  implementation in the codebase, not two.

### Animation (`src/components/motion/`, Framer Motion)

Framer Motion was installed in Phase 1 but has been unused until now;
GSAP stays scoped to the 3D/canvas world as established in Sub-project 2.

- **MotionReveal** — ONE component covering fade, slide (4 directions),
  and scale via a `variant` prop (`"fade" | "slide-up" | "slide-down" |
"slide-left" | "slide-right" | "scale"`), not five separate components.
  Uses `whileInView` so it triggers as content scrolls into place —
  directly usable by the showcase page to reveal each section.
- **MagneticButton** — wraps its children (typically a `Button`), tracks
  cursor position within its bounds via `useMotionValue`/`useSpring`,
  translates the child toward the cursor. A genuinely distinct
  interaction, not a `MotionReveal` variant.
- **GlassReflection** — an absolutely-positioned decorative sheen overlay
  (gradient sweep) meant to sit inside a `relative`-positioned glass
  surface (`GlassPanel` or `Card variant="glass"`) and animate on hover.
  Also a distinct effect, not a reveal variant.

### Theme

- **ThemeToggle** (`src/components/theme-toggle.tsx`) — sun/moon icon
  button using `next-themes`' `useTheme()`, with the standard
  mount-guard pattern to avoid a hydration mismatch (resolved theme is
  `undefined` until the client mounts).

### 3D dev tool

- **DevStats** (`src/components/3d/dev-stats.tsx`) — thin wrapper around
  Drei's `<Stats>`, gated behind `process.env.NODE_ENV === "development"`,
  matching `DevOrbitControls`' existing pattern exactly (same file
  location, same gating idiom).

## Testing approach

Extends the established project pattern:

- **Real Vitest coverage**: `clampQuantity` (pure function extracted from
  `QuantitySelector`); `Chip`'s selected/remove/click callback wiring
  (React Testing Library, real DOM events, no mocks); `ConfirmDialog`'s
  confirm/cancel callback wiring; `ThemeToggle`'s toggle behavior (mocking
  only `next-themes`' `useTheme`, same `vi.hoisted` pattern used
  throughout this project).
- **`tsc`/`eslint` only, no bespoke test**: all six card components,
  `CardImagePlaceholder`, `Notification`, `Spinner`, `SearchInput`,
  `MotionReveal`, `MagneticButton`, `GlassReflection`, `DevStats` — these
  are primarily presentational/visual/animation-timing concerns where a
  DOM-structure test would have low value (consistent with how
  Sub-project 1 treated purely presentational shadcn primitives).

## Explicitly out of scope (this spec)

- No `/design-system` route, no showcase page — that's Sub-project 3's
  final piece (Sub-project 4 in the renumbered sequence).
- No real menu/business data — every card, notification, and alert in
  this sub-project renders with sample/placeholder content only.
- No real photography — icon-on-gradient placeholders only.
- No new 3D work beyond `DevStats` (a thin dev-only wrapper).

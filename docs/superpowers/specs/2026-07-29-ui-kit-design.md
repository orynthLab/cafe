# Goswami Cafe — UI Kit (Phase 2, Sub-project 1 of 3) — Design

Date: 2026-07-29
Status: Approved

## Purpose

Build a reusable, production-ready UI component library for Goswami Cafe,
themed with a distinctive "Spice & Ember" visual identity. This is
**Sub-project 1 of 3** in Phase 2:

1. **UI Kit** (this spec) — reusable components + design tokens
2. 3D placeholder scene system (`<FoodModel>`, floating/steam/reflection/
   HDRI/orbit-camera) — separate spec, built next
3. `/design-system` showcase page — separate spec, assembles 1 and 2

This spec covers only Sub-project 1. No 3D work and no `/design-system`
route are part of this spec.

## Visual identity: "Spice & Ember"

Grounded in Goswami Cafe's Indian-cafe identity (tandoor fire, roasted
spice, brass servingware, street-cart steam) rather than generic
"restaurant" cues.

### Color tokens

| Token name               | Hex       | Role                                             |
| ------------------------ | --------- | ------------------------------------------------ |
| `--color-charcoal-ember` | `#1C1410` | Primary background (dark, warm-toned near-black) |
| `--color-tandoor-clay`   | `#C1502E` | Primary accent / CTA                             |
| `--color-turmeric-gold`  | `#D9A441` | Secondary accent, highlights, badges             |
| `--color-ghee-cream`     | `#F3E9DA` | Text-on-dark, light surfaces                     |
| `--color-betel-green`    | `#4A6741` | Rare use — success / "fresh" indicators          |
| `--color-smoke-grey`     | `#8A7F73` | Muted text, borders                              |

These replace the generic shadcn neutral palette Phase 1 installed.
`next-themes` light/dark switching (already wired in Phase 1's
`ThemeProvider`) maps: dark mode uses Charcoal Ember as background/Ghee
Cream as foreground; light mode inverts (Ghee Cream background / Charcoal
Ember foreground), with Tandoor Clay and Turmeric Gold as accents in both.

### Typography

- **Display** — Fraunces (variable, soft-optical axis), large sizes only
  (headings, hero-scale text). Loaded via `next/font/google`.
- **Body** — Work Sans. Loaded via `next/font/google`.
- **Utility/mono** — IBM Plex Mono, for prices, labels, badge text,
  captions — a "ticket/receipt" motif. Loaded via `next/font/google`.

These replace Phase 1's placeholder Geist Sans/Geist Mono in
`src/app/layout.tsx`.

### Signature element

"Ember glow" — a soft warm radial blur (Tandoor Clay → transparent),
applied behind headings, button hover/focus states, and (in Sub-project 2)
behind the floating 3D models. Implemented as a reusable Tailwind utility
class / CSS variable, not duplicated per-component.

## Architecture

### Token & font changes (Phase 1 files)

- `src/app/globals.css` — replace the `:root`/`.dark` color blocks with the
  six named tokens above (both light and dark mappings), add font-family
  CSS variables, add an `--ember-glow` gradient token.
- `src/app/layout.tsx` — replace `Geist`/`Geist_Mono` font loading with
  Fraunces/Work Sans/IBM Plex Mono; expose all three as CSS variables on
  `<body>`.

### shadcn primitives (installed via CLI, then re-themed)

`button`, `card`, `input`, `label`, `textarea`, `badge`, `dialog` (Modal),
`drawer`, `skeleton`, `sonner` (Toast) — installed to
`src/components/ui/`, matching the `components.json` aliases Phase 1
already configured. Re-themed via the token changes above (no
component-level hardcoded colors — everything reads CSS variables).

### Custom components

- `src/components/glass/glass-panel.tsx` — `<GlassPanel>`: backdrop-blur
  translucent surface (Charcoal Ember at low opacity + blur + thin
  Turmeric-Gold-tinted border). `src/components/ui/card.tsx` gets a
  `variant="glass"` prop built on the same visual treatment, so glass
  styling isn't duplicated.
- `src/components/layout/site-header.tsx` — `<SiteHeader>`: logo/wordmark,
  nav items (Menu, Reservations, About, Contact), mobile menu that opens
  via the `Drawer` primitive, driven by Phase 1's existing
  `useUiStore.isMobileNavOpen`/`toggleMobileNav`.
- `src/components/layout/site-footer.tsx` — `<SiteFooter>`: branding, nav
  links (mirrors header items), social links (placeholder hrefs), copyright
  line.
- `src/components/loading/loading-screen.tsx` — `<LoadingScreen>`:
  full-page branded ember/steam motif (CSS/SVG-based rising steam,
  pulsing ember glow behind the Goswami Cafe wordmark), accepts an
  optional `progress?: number` prop (0–100) for later 3D-asset-loading use.
  No 3D dependency in this component — pure CSS/SVG animation.

### Badge variants

`default` (Turmeric Gold), `spicy` (Tandoor Clay), `fresh` (Betel Green),
`outline` — all rendered in IBM Plex Mono, small-caps, stamp-like
(slight rotation + dashed border option) per the ticket motif.

## Testing approach

Per Phase 1's established pattern: component logic that has real behavior
(e.g., `SiteHeader`'s mobile-menu toggle wiring to `useUiStore`, a
`LoadingScreen` progress-clamping utility if one is added) gets a Vitest
unit test. Purely presentational shadcn primitives (Button, Card, Input,
Badge, Skeleton) do not get bespoke tests beyond what `tsc`/`eslint`
already catch — they're Radix-backed and battle-tested upstream; testing
here would just re-test Radix. `GlassPanel`, `SiteFooter`, and
`LoadingScreen`'s pure rendering get no unit tests (no branching logic to
verify) but must typecheck and lint clean.

## Explicitly out of scope (this spec)

- No 3D components, no `<FoodModel>`, no R3F/Drei usage.
- No `/design-system` route.
- No real menu/reservation data — nav items are static links to
  not-yet-built routes (fine; those routes don't need to exist yet for a
  component library).
- No Typography Showcase / Color Palette "components" — those are
  documentation sections that belong to the `/design-system` page spec
  (Sub-project 3), which will render these same tokens live.

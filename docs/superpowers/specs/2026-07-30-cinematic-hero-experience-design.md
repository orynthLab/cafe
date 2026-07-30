# Goswami Cafe — Cinematic Hero Experience (Phase 3, Sub-project 1) — Design

Date: 2026-07-30
Status: Approved

## Purpose

Phase 3 builds the complete Home page for Goswami Cafe — a cinematic,
Apple-launch-style experience across 11 sections. Given the size and the
real technical risk concentrated in the opening sequence, Phase 3 is split
into three sub-projects:

1. **Cinematic Loading + Hero + 3D Food Stage** (this spec)
2. Featured Dishes, Categories, Kitchen Philosophy, Interactive Kitchen
   Preview, Gallery Preview
3. Customer Reviews, Location, Footer

This sub-project builds `src/app/page.tsx` (a new route — no homepage
exists yet) containing only the first 3 of the 11 homepage sections. It is
the highest-risk sub-project: it introduces the project's first persistent,
scroll-linked 3D canvas, its first GSAP master timeline, and its first
session-gated cinematic sequence. Sections 4–11 are out of scope here and
will be appended to `page.tsx` by later sub-projects, the same incremental
way the `/design-system` page grew task-by-task in Phase 2.

## Constraints from the existing project

- All 5 dish types (`burger`, `pizza`, `coffee`, `momos`, `noodles`) are
  still placeholder primitives (`food-model-registry.ts`) — no GLB assets
  exist yet. The cinematic sequence renders with these placeholders.
- No logo image/SVG asset exists — branding is the "Goswami Cafe" Fraunces
  wordmark, same as `LoadingScreen` uses today.
- The 3D engine (`Scene3D`, `FoodModel`, `SteamParticles`, `ReflectionFloor`,
  `SceneLighting`, `SceneEnvironment`, `CameraController`,
  `useFloatingAnimation`) and motion kit (`MotionReveal`, `MagneticButton`,
  `GlassReflection`) are reused exactly as built in Phase 2 — **no changes
  to any of them, no duplicated 3D logic.** New behavior (entrance
  animations, camera transitions) is achieved purely by orchestrating these
  components from the outside (wrapping `<group>` refs, changing the
  `camera` prop `Scene3D` already reacts to).
- `SiteHeader`/`SiteFooter` (Phase 2) are reused as-is. `/menu` and
  `/reservations` don't exist yet — Hero CTAs link there anyway (same
  accepted forward-link pattern as `/design-system`'s Navigation section).

## Component architecture

```
src/app/page.tsx                        Server Component. Exports metadata.
                                         Renders <SiteHeader/>, <HeroExperience/>,
                                         <SiteFooter/> (footer is a placeholder
                                         call until sub-project 3 builds the
                                         real Footer section).

src/components/home/
  hero-experience.tsx                   "use client". Orchestrator — owns the
                                         GSAP master timeline + the Hero→Food
                                         Stage scroll trigger. Mounts everything
                                         below. The one necessarily-large client
                                         boundary (shared canvas + shared timeline
                                         + shared scroll state can't be split
                                         across Server Component boundaries
                                         without prop-drilling refs).
  intro-overlay.tsx                     "use client". Black screen + wordmark
                                         reveal + CSS steam accent. Self-removes
                                         after the intro beat or on Skip.
                                         aria-hidden.
  hero-canvas.tsx                       "use client". next/dynamic(ssr:false).
                                         The persistent Scene3D: 4 dishes for
                                         Act 1 (noodles, coffee, burger, pizza),
                                         a 5th (momos) joins for Act 2. Sticky-
                                         positioned wrapper. Mobile/low-power
                                         fallback (static CSS hero) lives here.
  hero-content.tsx                      "use client" (needs GSAP refs). Act 1
                                         overlay: real h1, subcopy, CTA buttons
                                         (MagneticButton-wrapped), scroll
                                         indicator. Always in the DOM at full
                                         opacity by default (see Accessibility).
  food-stage-content.tsx                "use client". Act 2 overlay: heading,
                                         copy, dish-selector Chips (same pattern
                                         as /design-system's 3D Showcase).
  use-hero-timeline.ts                  Hook. Builds/plays the GSAP master
                                         timeline; short-circuits to the settled
                                         state for prefers-reduced-motion or a
                                         same-session replay. No bespoke test
                                         (GSAP orchestration, tsc/eslint only).
  use-intro-played.ts                   Hook. sessionStorage-backed "has the
                                         intro played this session" flag — pure,
                                         mockable, gets real Vitest coverage
                                         (same pattern as useActiveBreakpoint).
```

Reused unchanged: `SiteHeader`, `SiteFooter`, `Scene3D`, `FoodModel`,
`SteamParticles`, `CameraController`, `useFloatingAnimation`, `Chip`,
`MagneticButton`, `GlassReflection`, `LoadingScreen`'s visual language
(ember-glow, `.steam-particle` CSS).

## Cinematic timeline choreography

One GSAP timeline, gated up front in `use-hero-timeline.ts`:

```
if (prefersReducedMotion || introAlreadyPlayedThisSession) {
  → skip straight to the settled state; gsap.set() never runs, so no-JS
    and reduced-motion users see the fully-rendered page at natural opacity
} else {
  → build and play the full timeline; mark the sessionStorage flag on
    natural completion OR on Skip
}
```

Hidden states are applied **imperatively** via `gsap.set()` inside this
effect — never via server-rendered CSS classes — so JS-disabled users
always see the final, fully-visible page.

| #   | Beat                            | Mechanism                                                                                                                                                                                                                                                                                                                                                       |
| --- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Black screen                    | `IntroOverlay` (`fixed inset-0 z-50 bg-background`) covers everything; `gsap.set` fades `SiteHeader` and `HeroContent` to `opacity: 0`                                                                                                                                                                                                                          |
| 2   | Logo reveal                     | Wordmark fades/scales in on the overlay, reusing `LoadingScreen`'s ember-glow treatment                                                                                                                                                                                                                                                                         |
| 3   | Steam                           | CSS `.steam-particle` accent on the overlay (DOM/CSS effect, independent of 3D steam)                                                                                                                                                                                                                                                                           |
| 4   | Overlay lifts + dishes float in | `IntroOverlay` fades/wipes out and unmounts; the 4 Act-1 dishes' wrapping `<group>` refs scale in from 0, staggered, in the order noodles → coffee → burger → pizza. Each dish's own `useFloatingAnimation` idle loop runs continuously once mounted. Coffee's `SteamParticles` fades in on its own (`computeSteamOpacity` already ramps 0→1) — no extra wiring |
| 5   | Nav fade                        | `SiteHeader` tweens `opacity 0 → 1`                                                                                                                                                                                                                                                                                                                             |
| 6   | CTA buttons                     | `HeroContent`'s headline/subcopy/CTAs tween in, staggered slide-up + fade                                                                                                                                                                                                                                                                                       |
| 7   | Scroll indicator                | Bouncing chevron/label fades in last                                                                                                                                                                                                                                                                                                                            |

This is both the loading experience and the hero opening — one timeline,
not a separate loading gate followed by a second hero timeline.

## Hero → 3D Food Stage transition

`hero-canvas.tsx`'s `Scene3D` sits in a `position: sticky; top: 0; h-screen`
layer inside a wrapper tall enough to host both Acts (~180vh) — a standard
scroll-pin layout. `HeroContent` and `FoodStageContent` are absolutely-
positioned overlays inside that same sticky viewport, cross-fading via
Framer Motion `useScroll`/`useTransform` (a progress-driven cross-fade, not
a scroll-hijack).

An `IntersectionObserver` on a sentinel `div` at the wrapper's midpoint
fires the Act 1 → Act 2 transition **once**, on enter (no scroll-scrubbing):

1. `Scene3D`'s `camera` prop changes from the Hero framing to the wide
   5-dish framing — `CameraController` already re-tweens automatically on
   `targetPosition` change (confirmed from its current implementation), no
   new camera logic needed.
2. Momos (the 5th dish) scales in from 0 to join the row.
3. `HeroContent` fades out, `FoodStageContent` fades in.

**Mobile/low-power fallback:** below a small-mobile breakpoint, or when
`PerformanceGuard` reports a weak GPU, `hero-canvas.tsx`'s entire 3D layer
is skipped and replaced with a static CSS gradient/steam hero background —
3D is a progressive enhancement, never a requirement to see the page. This
avoids mounting a second, lighter `Scene3D` (keeps bundle weight down) and
is a one-time decision made on mount, not a live degrade-in-place.

## Accessibility (AA)

- A visible, keyboard-reachable "Skip intro" button is present the instant
  `IntroOverlay` mounts (not after a delay). Activating it kills the GSAP
  timeline, jumps to the settled end state, and sets the session flag —
  the same completion path natural finish uses.
- `prefers-reduced-motion: reduce` is checked once on mount (`matchMedia`,
  same pattern as `useActiveBreakpoint`); when true, the timeline never
  builds and the page renders settled immediately.
- `IntroOverlay` is `aria-hidden="true"` — it's decorative. Real headings
  live only in `HeroContent`/`FoodStageContent`.
- Focus is never trapped in the overlay; its only focusable element is the
  Skip button.
- Dish-selector chips reuse `Chip` as-is, including its existing keyboard
  and `aria-pressed` handling.

## SEO

`page.tsx` stays a Server Component exporting real `metadata` (title/
description sourced from `siteConfig`). The real `<h1>`, CTA link text, and
dish names are server-rendered and present at first paint — the cinematic
timeline is a pure client-side visual layer on top, never a gate on content
existing in the DOM.

## Performance

- `PerformanceGuard` (already built into `Scene3D`) handles adaptive DPR,
  same as `/design-system`.
- `hero-canvas.tsx` and everything under it is `next/dynamic({ ssr: false })`
  — same lazy-loading pattern as the existing 3D Showcase.
- No new GLB assets; dishes stay on the placeholder geometries already in
  `food-model-registry.ts`.
- Target 60fps: entrance animations are one-shot scale/opacity tweens on
  `<group>` refs (cheap), not per-frame scroll-scrubbed camera math.

## Testing approach

- **Real Vitest coverage:** `use-intro-played.ts` (sessionStorage flag
  logic) and any pure reduced-motion-check helper extracted from
  `use-hero-timeline.ts`.
- **`tsc`/`eslint` only, no bespoke test:** `hero-experience.tsx`,
  `intro-overlay.tsx`, `hero-canvas.tsx`, `hero-content.tsx`,
  `food-stage-content.tsx`, `use-hero-timeline.ts`'s GSAP orchestration —
  consistent with this project's established precedent that GSAP/WebGL
  DOM-orchestration code isn't unit-tested.
- **Manual verification:** a live dev-server smoke test (pattern already
  used by several Phase 2 implementers) confirming the timeline plays, Skip
  works, reduced-motion short-circuits correctly, and the Food Stage
  transition fires on scroll.

## Explicitly out of scope

- Sections 4–11 of the homepage (Featured Dishes through Footer) — later
  sub-projects.
- Real GLB food models / a real logo asset — the project has neither today;
  this sub-project ships with the existing placeholders and wordmark.
- Scroll-scrubbed camera movement — the Food Stage camera transition is a
  one-shot tween on section-enter, not continuously tied to scroll position.
- A second, lighter mobile 3D scene — the mobile fallback is static CSS,
  not a reduced 3D scene.
- Any change to the Phase 2 3D engine or motion/UI kit components — all are
  consumed exactly as they exist today.

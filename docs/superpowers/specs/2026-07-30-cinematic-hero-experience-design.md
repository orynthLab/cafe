# Goswami Cafe — Cinematic Hero Experience (Phase 3, Sub-project 1) — Design

Date: 2026-07-30
Status: Approved (architecture refined 2026-07-30 — see Revision note)

## Revision note

The implementation strategy below (component list, timeline beats, transition
mechanics, accessibility/SEO/performance/testing approach) is unchanged from
the originally approved spec. What changed is _ownership_: orchestration
logic that was going to live directly inside `hero-experience.tsx` and
`use-hero-timeline.ts` is now split into a small `src/experience/` layer
(state machine, timeline manager, camera presets, config, scene
definitions) so that sub-projects 2–3 and later phases (Menu, Gallery,
Kitchen Tour) can plug new scenes into the same engine without touching
Hero's code. Scope discipline still applies: only the `HERO`/`FOOD_STAGE`
(and `INTRO`) states, camera presets, and config this sub-project actually
needs are built — nothing is stubbed out for pages that don't exist yet.
See the "Experience Engine architecture" and "Audio foundation" sections
below, and the chat response accompanying this revision for the full
rationale on each change, including where a literal reading of the request
would have over-engineered for two scenes and what was scoped down instead.
A second, smaller revision (same day) adds the Experience Event system
described below — a lightweight pub/sub layer inside the engine, not a
message bus or new dependency.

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
  `camera` prop `Scene3D` already reacts to — now resolved from a named
  preset instead of inlined, see Experience Engine architecture below, but
  the prop shape `Scene3D` receives is identical to what it accepts today).
- `src/lib/3d/food-model-registry.ts` (Phase 2) is **extended in place**,
  not moved or duplicated — new optional fields (`category`, `steamEnabled`,
  `floatingAnimation`, `lightingProfile`) are added to the existing
  `FOOD_MODEL_REGISTRY` entries. `FoodModel` and its existing Phase 2 tests
  are untouched; this sub-project only reads the new fields.
- `SiteHeader`/`SiteFooter` (Phase 2) are reused as-is. `/menu` and
  `/reservations` don't exist yet — Hero CTAs link there anyway (same
  accepted forward-link pattern as `/design-system`'s Navigation section).

## Experience Engine architecture

Components render; `src/experience/` orchestrates. This is a genuine
architectural layer (not a UI component) sitting between `page.tsx` and the
rendering components, so that later Phase 3 sub-projects and later phases
(Menu, Gallery, Kitchen Tour) can register new scenes with the same engine
instead of copying Hero's orchestration logic. It's scoped tightly: only
the `INTRO`/`HERO`/`FOOD_STAGE` states, the `HERO`/`FOOD_STAGE` camera
presets, and the Hero/Food-Stage config this sub-project actually needs are
built. Nothing is stubbed out for scenes, presets, or pages that don't
exist yet — the _shape_ of each module (a generic state machine, a preset
lookup, a scene-definition list the engine consumes) is what makes adding
the next scene later a matter of adding a file, not modifying this one.

```
src/experience/
  engine/
    use-experience-engine.ts          Hook. Takes an ordered list of Scene
                                       definitions (see scenes/ below), drives
                                       the active scene through the state
                                       machine, and exposes {activeSceneId,
                                       isIntroPlaying, skip(), events} to
                                       consumers. This is the orchestration
                                       algorithm that would otherwise live
                                       inline in hero-experience.tsx —
                                       relocated and named, not new
                                       complexity. Creates one
                                       experience-events bus per mount
                                       (useRef) and emits the named events
                                       (see "Experience Event system" below)
                                       at each state-machine transition.
    experience-events.ts              Factory: createExperienceEventBus() —
                                       a ~20-line typed on/emit pub/sub, zero
                                       dependencies, no React Context. Pure,
                                       real Vitest coverage.
  state/
    scene-state-machine.ts            createSceneStateMachine(states,
                                       transitions) — generic, content-
                                       agnostic, no Hero-specific knowledge.
                                       Pure functions (current state + event
                                       → next state), real Vitest coverage.
                                       This sub-project instantiates it with
                                       exactly 3 states: INTRO, HERO,
                                       FOOD_STAGE. Later sub-projects add
                                       their own states without editing this
                                       file.
  timeline/
    use-timeline-manager.ts           Replaces the originally-specified
                                       use-hero-timeline.ts 1:1 — same
                                       responsibility (build/play the GSAP
                                       timeline, short-circuit for
                                       prefers-reduced-motion / same-session
                                       replay), but built from the beat list
                                       in hero.config.ts and emitting scene-
                                       transition events the engine listens
                                       for, instead of the Hero component
                                       owning gsap calls directly.
  camera/
    use-camera-preset.ts              Resolves a named preset from
                                       registry/camera-presets.ts into the
                                       exact props Scene3D's `camera` already
                                       accepts. CameraController itself is
                                       untouched.
  config/
    hero.config.ts                    Hero + Food Stage content: title,
                                       subtitle, CTA buttons (label + href),
                                       featured foods (which of the 5 dish
                                       types appear in each act), camera
                                       preset names, intro-enabled flag,
                                       beat timings. Distinct from the
                                       existing app-wide src/config/site.ts
                                       (name/description/url) — this is
                                       per-experience content, not site
                                       metadata.
  registry/
    camera-presets.ts                 HERO and FOOD_STAGE presets only
                                       ({initialPosition, targetPosition,
                                       lookAt, duration, ease} — the same
                                       shape CameraControllerProps already
                                       takes). No Menu/Gallery/Kitchen/
                                       Checkout presets until those pages
                                       exist and their actual camera needs
                                       are known.
  scenes/
    hero-scene.ts                     Wires hero.config.ts + the HERO camera
                                       preset + the state machine's HERO
                                       state into one Scene definition.
    food-stage-scene.ts               Same, for FOOD_STAGE.

src/app/page.tsx                        Server Component. Exports metadata.
                                         Renders <SiteHeader/>, <HeroExperience/>,
                                         <SiteFooter/> (footer is a placeholder
                                         call until sub-project 3 builds the
                                         real Footer section).

src/components/home/
  hero-experience.tsx                   "use client". Thin now: calls
                                         useExperienceEngine([heroScene,
                                         foodStageScene]) and renders
                                         <IntroOverlay/>, <HeroCanvas/>,
                                         <HeroContent/>, <FoodStageContent/>
                                         based on the engine's active scene.
                                         Still the one necessarily-client
                                         boundary (shared canvas + shared
                                         engine state can't be split across
                                         Server Component boundaries without
                                         prop-drilling refs) — it just no
                                         longer *owns* the orchestration
                                         logic itself.
  intro-overlay.tsx                     "use client". Unchanged from the
                                         original spec: black screen +
                                         wordmark reveal + CSS steam accent,
                                         self-removes after the intro beat
                                         or on Skip, aria-hidden.
  hero-canvas.tsx                       "use client". next/dynamic(ssr:false).
                                         Unchanged except it reads camera
                                         props via use-camera-preset.ts
                                         instead of inlining coordinates.
                                         The persistent Scene3D: 4 dishes for
                                         Act 1 (noodles, coffee, burger, pizza),
                                         a 5th (momos) joins for Act 2. Sticky-
                                         positioned wrapper. Mobile/low-power
                                         fallback (static CSS hero) lives here.
  hero-content.tsx                      "use client" (needs GSAP refs).
                                         Unchanged except copy comes from
                                         hero.config.ts instead of hardcoded
                                         JSX text. Act 1 overlay: real h1,
                                         subcopy, CTA buttons (MagneticButton-
                                         wrapped), scroll indicator. Always in
                                         the DOM at full opacity by default
                                         (see Accessibility).
  food-stage-content.tsx                "use client". Same treatment as
                                         hero-content.tsx. Act 2 overlay:
                                         heading, copy, dish-selector Chips
                                         (same pattern as /design-system's 3D
                                         Showcase).

src/hooks/
  use-intro-played.ts                    Unchanged, stays here — a generic
                                          sessionStorage-flag hook, not
                                          experience-specific. Pure,
                                          mockable, real Vitest coverage
                                          (same pattern as useActiveBreakpoint).
```

Reused unchanged: `SiteHeader`, `SiteFooter`, `Scene3D`, `FoodModel`,
`SteamParticles`, `CameraController`, `useFloatingAnimation`, `Chip`,
`MagneticButton`, `GlassReflection`, `LoadingScreen`'s visual language
(ember-glow, `.steam-particle` CSS).

## Experience Event system

A small internal pub/sub inside the engine — not a message bus, not a new
dependency, not React Context. `createExperienceEventBus()` is a plain
factory (`Map<EventType, Set<Handler>>` under the hood) returning
`{ on(type, handler) => unsubscribe, emit(type, payload) }`, typed against
a fixed event map so every `emit`/`on` call is checked at compile time.
`use-experience-engine.ts` creates exactly one instance per
`HeroExperience` mount and passes it down as the `events` value returned
alongside `activeSceneId`.

**This does not replace React state as the rendering mechanism.**
`hero-canvas.tsx`, `hero-content.tsx`, and `food-stage-content.tsx` still
render off `activeSceneId` (plain reactive state, passed as props) exactly
as described above — that's simpler and already type-safe. The event bus
is a side-channel broadcast for consumers that shouldn't need to depend on
Hero's component tree or React state shape at all: today that's nothing
(this sub-project has no analytics or audio yet), but the seam exists from
the start so those systems can be added later without touching the engine,
Hero, or Food Stage code.

Event vocabulary (fixed, typed — not an open-ended string channel):

| Event                | Payload                          | Emitted when                                                                                                                                                                                                 |
| -------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `INTRO_STARTED`      | —                                | The timeline manager begins playing the full intro timeline (never fires if reduced-motion/session-replay short-circuits it)                                                                                 |
| `INTRO_FINISHED`     | —                                | The intro's single completion path runs — natural end of beat 4, or Skip. Always fires exactly once, whichever path reaches it                                                                               |
| `HERO_ENTERED`       | —                                | State machine transitions `INTRO → HERO` (immediately after `INTRO_FINISHED`)                                                                                                                                |
| `HERO_EXITED`        | —                                | State machine transitions `HERO → FOOD_STAGE` (the sentinel `IntersectionObserver` firing)                                                                                                                   |
| `FOOD_STAGE_ENTERED` | —                                | Same transition as above, emitted immediately after `HERO_EXITED`                                                                                                                                            |
| `FOOD_SELECTED`      | `{ foodType: FoodModelType }`    | A dish chip is clicked in `food-stage-content.tsx` — emitted alongside the existing state update that drives the camera focus, not instead of it                                                             |
| `SCENE_CHANGED`      | `{ from: SceneId, to: SceneId }` | Emitted on every state-machine transition, in addition to whichever specific event(s) above also fire — the generic catch-all for a consumer that only cares "something changed," not the specific semantics |

The `INTRO_STARTED`/`HERO_ENTERED`/etc. → specific-event mapping is owned
by `use-experience-engine.ts`, not `scene-state-machine.ts` — the state
machine stays fully generic (it has no idea what "HERO" means), while the
engine (which already knows it's wiring up Hero + Food Stage scenes) maps
each generic transition to the Hero-specific event name(s).

**Note on "Camera Controller" reacting to events:** the Phase 2
`CameraController` component itself is not modified or made event-aware —
that would violate the "no changes to the 3D engine" constraint. What
reacts to `SCENE_CHANGED`/`FOOD_STAGE_ENTERED` is `use-camera-preset.ts`,
the experience-layer hook that resolves a scene into the props
`CameraController` already accepts. `CameraController` keeps doing exactly
what it does today — re-tweening when its `targetPosition` prop changes —
with no knowledge that an event system exists upstream of it.

## Audio foundation (architecture seam, not implemented)

No audio module, no `src/experience/audio/` folder, and no abstraction
interfaces are created in this sub-project. An abstraction with zero
consumers has nothing to implement against and nothing to verify — it would
be exactly the kind of speculative scaffolding this project avoids
elsewhere. Instead, the Experience Event system above already provides the
seam a real implementation would need — `INTRO_STARTED` (start ambient
sound), `FOOD_SELECTED` (a UI blip), `HERO_EXITED`/`FOOD_STAGE_ENTERED`
(a transition cue), etc. When audio is built, a future `useExperienceAudio`
subscribes to `engine.events.on(...)` — no change to the engine, timeline
manager, or state machine will be required to add it. This satisfies
"prepare the architecture" without shipping unused code.

## Cinematic timeline choreography

One GSAP timeline, built by `use-timeline-manager.ts` from the beat list in
`hero.config.ts`, gated up front:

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
dispatches a single `HERO → FOOD_STAGE` event to `use-experience-engine.ts`
(no scroll-scrubbing) — the state machine transition, not a component-local
`useState`, is what drives everything downstream:

1. `use-camera-preset.ts` resolves the `FOOD_STAGE` preset and `Scene3D`'s
   `camera` prop changes from the Hero framing to the wide 5-dish framing —
   `CameraController` already re-tweens automatically on `targetPosition`
   change (confirmed from its current implementation), no new camera logic
   needed.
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
  logic), `scene-state-machine.ts` (pure state-transition function — this is
  new testable surface area the original spec didn't have), `experience-
events.ts` (pub/sub on/emit/unsubscribe — pure, no DOM dependency),
  `camera-presets.ts` + `use-camera-preset.ts` (pure lookup, trivial but
  cheap to cover), and any pure reduced-motion-check helper extracted from
  `use-timeline-manager.ts`.
- **`tsc`/`eslint` only, no bespoke test:** `hero-experience.tsx`,
  `intro-overlay.tsx`, `hero-canvas.tsx`, `hero-content.tsx`,
  `food-stage-content.tsx`, `use-experience-engine.ts`, `use-timeline-
manager.ts`'s GSAP orchestration, `hero-scene.ts`/`food-stage-scene.ts`
  (declarative wiring, no branching logic) — consistent with this project's
  established precedent that GSAP/WebGL DOM-orchestration code isn't unit-
  tested.
- **Manual verification:** a live dev-server smoke test (pattern already
  used by several Phase 2 implementers) confirming the timeline plays, Skip
  works, reduced-motion short-circuits correctly, and the Food Stage
  transition fires on scroll.

## Explicitly out of scope

- Sections 4–11 of the homepage (Featured Dishes through Footer) — later
  sub-projects (they will add their own scenes to `src/experience/scenes/`
  and their own states to the scene-state-machine instantiation, without
  modifying Hero's files).
- Real GLB food models / a real logo asset — the project has neither today;
  this sub-project ships with the existing placeholders and wordmark.
- Scroll-scrubbed camera movement — the Food Stage camera transition is a
  one-shot tween on section-enter, not continuously tied to scroll position.
- A second, lighter mobile 3D scene — the mobile fallback is static CSS,
  not a reduced 3D scene.
- Any change to the Phase 2 3D engine or motion/UI kit components — all are
  consumed exactly as they exist today.
- Audio implementation of any kind — only the event seam (`onSceneEnter`,
  `onBeat`) is provided; see "Audio foundation" above.
- Camera presets, config entries, or state-machine states for Menu,
  Gallery, Kitchen, Checkout, or any other future page — added by whichever
  sub-project/phase actually builds that page, once its real needs are
  known.
- Moving or duplicating `food-model-registry.ts` — it's extended in place.

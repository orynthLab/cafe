# Goswami Cafe — 3D Scene Engine (Phase 2, Sub-project 2 of 3) — Design

Date: 2026-07-29
Status: Approved

## Purpose

Build a reusable Three.js/React Three Fiber scene engine for Goswami Cafe —
placeholder food models, motion, environment, camera, loading, and
performance infrastructure that will be reused across the entire
application once real GLB assets and pages exist. This is **Sub-project 2
of 3** in Phase 2:

1. UI Kit (complete) — reusable 2D components + design tokens
2. **3D Scene Engine** (this spec) — reusable 3D components/hooks
3. `/design-system` showcase page — separate spec, assembles 1 and 2

This spec covers only Sub-project 2. **No pages are built.** Every
deliverable is a reusable component, hook, or utility module intended to
be composed into a page later (by Sub-project 3 or beyond).

## Tech stack

React Three Fiber, Three.js, `@react-three/drei`, GSAP — all already
installed (Phase 1, Task 9).

## Placeholder mesh mapping

| Dish    | Placeholder geometry                     |
| ------- | ---------------------------------------- |
| Burger  | Sphere                                   |
| Pizza   | Cylinder (flattened)                     |
| Coffee  | "Glass" Cylinder (transmissive material) |
| Momos   | Capsule                                  |
| Noodles | Torus Knot                               |

## Architecture

### Folder structure

```
src/lib/3d/
  food-model-registry.ts    — modelType → placeholder spec | future glbPath
  geometries.ts             — shared, module-level THREE geometries
  materials.ts              — shared, module-level THREE materials

src/components/3d/
  food-model.tsx            — <FoodModel>
  steam-particles.tsx       — <SteamParticles>
  reflection-floor.tsx      — <ReflectionFloor>
  scene-environment.tsx     — <SceneEnvironment> (HDRI)
  scene-lighting.tsx        — <SceneLighting> (spot lights)
  camera-controller.tsx     — <CameraController> (production, GSAP-driven)
  dev-orbit-controls.tsx    — <DevOrbitControls> (development only)
  performance-guard.tsx     — <PerformanceGuard> (adaptive perf wrapper)
  scene-canvas.tsx          — <Scene3D> (composed reusable Canvas)

src/hooks/
  use-floating-animation.ts     — GSAP-driven floating/bobbing hook
  use-scene-loading-progress.ts — Drei useProgress → 0–100 for <LoadingScreen>
```

### FoodModel — the central reusable primitive

Props: `modelType` (one of `"burger" | "pizza" | "coffee" | "momos" |
"noodles"`), `scale?`, `position?`, `rotation?`, `animation?` (`"float" |
"none"`, default `"float"`).

`FoodModel` looks up `modelType` in `FOOD_MODEL_REGISTRY` — a config
object, not a switch statement scattered across the component — and
renders accordingly. Today every registry entry is a placeholder spec
(`{ type: "placeholder", geometry, material }`) pointing at the shared
geometries/materials modules. **Future GLB replacement**: change one
registry entry to `{ type: "glb", path: "/models/burger.glb" }` —
`FoodModel`'s internal renderer branches on `type` and uses Drei's
`useGLTF` + `Suspense` for the GLB path. No prop, no consuming page,
and no other registry entry changes.

When `animation === "float"`, `FoodModel` calls `useFloatingAnimation`
internally on its own mesh ref — this is the single place floating logic
runs; nothing duplicates it.

### Shared geometries & materials (performance foundation)

`src/lib/3d/geometries.ts` and `materials.ts` export **module-level
singletons** — each `THREE.BufferGeometry`/`THREE.Material` is constructed
once when the module loads, not once per `FoodModel` instance. Multiple
dishes rendered simultaneously share the same GPU buffers. This is the
concrete mechanism behind both "no duplicated logic" and the performance
requirement.

Material colors are hardcoded hex constants chosen to echo the UI Kit's
"Spice & Ember" palette (Tandoor Clay for burger/pizza tones, Turmeric Gold
for noodles, Ghee Cream for momos, dark charcoal-tinted glass for coffee).
CSS custom properties aren't readable at Three.js module-eval time without
DOM access, so this is an intentional, documented duplication of a handful
of hex values — not a data-driven link to `globals.css`.

**Coffee's glass material** uses `MeshPhysicalMaterial` (`transmission`,
low `roughness`) rather than Drei's `MeshTransmissionMaterial`. The latter
is multi-pass (renders the scene an extra time per transmissive surface)
and risks the 60 FPS target once several dishes are on screen at once;
`MeshPhysicalMaterial`'s transmission is single-pass and still reads as
glass for a placeholder.

### SteamParticles

A custom lightweight particle system — **not** Drei's `<Sparkles>`,
which reads as glitter rather than rising steam. Implementation: a small
fixed count (~20) of individual always-face-camera billboard meshes
(small circles, additive-blended, low opacity), each with independent
rise/drift/fade state advanced in `useFrame` and recycled (reset to the
bottom, fresh random drift) once fully faded. Cheap enough at this count
to stay well within the 60 FPS budget without instancing complexity.

### ReflectionFloor

Drei's `MeshReflectorMaterial` on a large flat plane beneath the scene —
gives dishes a subtle mirror-like reflection consistent with a premium
presentation surface.

### SceneEnvironment (HDRI) + SceneLighting

`<SceneEnvironment>` wraps Drei's `<Environment preset="night">` — a dark
ambient environment chosen so the custom warm spot lighting (not the HDRI)
carries the "Spice & Ember" mood, matching the UI Kit's dark Charcoal Ember
base. `<SceneLighting>` places 1–2 warm-toned `SpotLight`s (color tied to
Tandoor Clay) aimed at the model area, with shadows enabled.

### CameraController + DevOrbitControls

`<CameraController>` is a **production** component: on mount (or when its
target props change), it GSAP-tweens `camera.position` from an
`initialPosition` to a `targetPosition` while looking at a `lookAt` point,
with configurable `duration`/`ease` — a reusable "cinematic focus" move a
future page can trigger by changing props (e.g., focusing on a selected
dish). It does not depend on user input.

`<DevOrbitControls>` is a **separate**, unrelated component: a thin wrapper
around Drei's `OrbitControls`, rendered only when
`process.env.NODE_ENV === "development"` — satisfies the original "orbit
camera (development only)" requirement literally, without conflating it
with the production camera rig.

### Loading manager + asset loader

`useSceneLoadingProgress()` wraps Drei's `useProgress()` (which tracks all
in-flight `THREE.LoadingManager` activity, including future GLB loads) and
returns a plain `number` (0–100, rounded) — the exact shape the UI Kit's
`<LoadingScreen progress?: number>` already accepts. A future page can do
`const progress = useSceneLoadingProgress(); return <LoadingScreen
progress={progress} />` with no glue code. The "asset loader" requirement
is satisfied by `FoodModel`'s registry-driven `useGLTF`/`Suspense` branch
(above) — there is no separate loader module, since Drei's `useGLTF`
already IS the production-grade GLTF/GLB loader with caching and preload
support (`useGLTF.preload(path)`), and duplicating that would violate "no
duplicated logic."

### PerformanceGuard + Scene3D

`<PerformanceGuard>` wraps Drei's `<PerformanceMonitor>` +
`<AdaptiveDpr>` + `<AdaptiveEvents>` — automatically lowers device pixel
ratio under sustained frame-time pressure and restores it when the budget
recovers, which is how the 60 FPS target degrades gracefully on weaker
hardware instead of hard-failing.

`<Scene3D>` is the top-level reusable `<Canvas>` wrapper: composes
`PerformanceGuard`, `SceneEnvironment`, `SceneLighting`, `ReflectionFloor`,
`CameraController`, `DevOrbitControls`, and renders `{children}` (where a
future page places one or more `<FoodModel>`s and optionally
`<SteamParticles>`). This is the reusable engine's entry point — still not
a page itself, since it renders nothing outside a `<Canvas>` and expects a
parent page to place it and provide layout/sizing.

## Testing approach

- **Real Vitest coverage**: `food-model-registry.ts`'s lookup function,
  `useFloatingAnimation`'s GSAP timeline creation/cleanup (GSAP mocked),
  `useSceneLoadingProgress`'s percentage rounding/shaping logic.
- **No bespoke tests, `tsc`/`eslint` only**: all WebGL-rendering components
  (`FoodModel`'s mesh output, `SteamParticles`, `ReflectionFloor`,
  `SceneEnvironment`, `SceneLighting`, `CameraController`,
  `DevOrbitControls`, `PerformanceGuard`, `Scene3D`) — jsdom has no real
  WebGL context, and asserting against Three.js scene graphs would require
  `@react-three/test-renderer`, an additional dependency out of scope for
  this sub-project.

## Explicitly out of scope (this spec)

- No pages, no `/design-system` route.
- No real GLB assets — placeholders only; the registry is structured so
  swapping is trivial later, but no actual model files are added now.
- No physics engine, no collision, no interactivity (click/hover) beyond
  what's needed for the camera controller's scripted moves.
- No custom HDRI file — Drei's built-in `"night"` preset only.

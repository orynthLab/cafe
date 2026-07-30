# Cinematic Hero Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `src/app/page.tsx` — Goswami Cafe's Home page, covering the Cinematic Loading Experience, Hero Section, and 3D Food Stage (Phase 3, Sub-project 1 of 3).

**Architecture:** A small `src/experience/` orchestration layer (state machine, event bus, timeline manager, camera presets, config, scene definitions) drives a `src/components/home/` rendering layer. One persistent `Scene3D` canvas spans both the Hero and Food Stage acts; a single GSAP timeline plays the intro once per session (or is skipped for `prefers-reduced-motion` / repeat visits); a one-shot `IntersectionObserver` transition (not scroll-scrubbed) moves from Hero to Food Stage.

**Tech Stack:** Next.js 15 (App Router, Server Components), TypeScript, Tailwind CSS v4, React Three Fiber / Drei / Three.js (existing Phase 2 engine, reused unchanged), GSAP (timeline/3D orchestration), Framer Motion (DOM micro-interactions), Vitest.

**Source documents:** `docs/superpowers/specs/2026-07-30-cinematic-hero-experience-design.md` (both revisions — Experience Engine architecture and Experience Event system).

## Global Constraints

- No changes to the Phase 2 3D engine (`Scene3D`, `FoodModel`, `SteamParticles`, `ReflectionFloor`, `SceneLighting`, `SceneEnvironment`, `CameraController`, `useFloatingAnimation`) or motion/UI kit (`MotionReveal`, `MagneticButton`, `GlassReflection`, `Button`, `Chip`, `GlassPanel`, `SiteHeader`, `SiteFooter`) — consumed exactly as they exist today. New behavior is achieved only by composing them from the outside.
- `src/lib/3d/food-model-registry.ts` and its test are **not modified** — a companion file (`src/experience/registry/food-asset-metadata.ts`) carries the new per-dish metadata instead, keyed by the same `FoodModelType`. (Editing the existing registry in place would break `food-model-registry.test.ts`'s exact-shape `toEqual` assertions — this is a correction to the spec's "extended in place" wording, made while turning it into real code.)
- No new npm dependencies. GSAP core only (no ScrollTrigger plugin — the Hero→Food Stage transition is a one-shot `IntersectionObserver`, not scroll-scrubbed, and the canvas uses plain CSS `position: sticky`, not GSAP pinning).
- Hidden/animated-from states (`opacity`, dish `scale`) are applied **imperatively via `gsap.set()`** inside a client-only effect — never via a server-rendered CSS class — so no-JS and `prefers-reduced-motion` users always see the fully-settled page (real `<h1>`, real nav, real CTAs, natural opacity) with zero flash-of-hidden-content risk from SSR.
- Every browser-only read (`sessionStorage`, `matchMedia`) follows the established mount-guard pattern already used by `useActiveBreakpoint`: state initializes to an SSR-safe default and is corrected in a `useEffect`, never in a lazy `useState` initializer.
- Package manager: npm only. Every task ends with a commit. Never `git reset`/`git rebase`/amend — fix forward with new commits.
- Testing split (matches established project precedent): real Vitest coverage for pure logic (state machine, event bus, `use-intro-played`, camera/food-asset registries); `tsc`/`eslint` only for GSAP/WebGL/DOM-orchestration code — no bespoke test for that category.

---

### Task 1: Experience primitives — scene state machine, event bus, intro-played hook

**Files:**

- Create: `src/experience/state/scene-state-machine.ts`
- Create: `src/experience/state/scene-state-machine.test.ts`
- Create: `src/experience/engine/experience-events.ts`
- Create: `src/experience/engine/experience-events.test.ts`
- Create: `src/hooks/use-intro-played.ts`
- Create: `src/hooks/use-intro-played.test.ts`

**Interfaces:**

- Produces: `createSceneStateMachine<TState>({initial, transitions})` returning `{initial, canTransition, transition}`; `createExperienceEventBus()` returning `{on, emit}` typed against a fixed `ExperienceEvent` union (`INTRO_STARTED`, `INTRO_FINISHED`, `HERO_ENTERED`, `HERO_EXITED`, `FOOD_STAGE_ENTERED`, `FOOD_SELECTED`, `SCENE_CHANGED`); `useIntroPlayed()` returning `{introPlayed: boolean, markIntroPlayed: () => void}`.

- [ ] **Step 1: Write the failing tests**

`src/experience/state/scene-state-machine.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createSceneStateMachine } from "./scene-state-machine";

describe("createSceneStateMachine", () => {
  const machine = createSceneStateMachine({
    initial: "INTRO",
    transitions: {
      INTRO: ["HERO"],
      HERO: ["FOOD_STAGE"],
      FOOD_STAGE: [],
    },
  });

  it("exposes the configured initial state", () => {
    expect(machine.initial).toBe("INTRO");
  });

  it("allows a configured transition", () => {
    expect(machine.canTransition("INTRO", "HERO")).toBe(true);
    expect(machine.transition("INTRO", "HERO")).toBe("HERO");
  });

  it("rejects an unconfigured transition", () => {
    expect(machine.canTransition("INTRO", "FOOD_STAGE")).toBe(false);
  });

  it("throws when transition() is called with an invalid target", () => {
    expect(() => machine.transition("FOOD_STAGE", "HERO")).toThrow(
      /Invalid scene transition/,
    );
  });

  it("rejects transitioning from an unknown state", () => {
    expect(machine.canTransition("UNKNOWN", "HERO")).toBe(false);
  });
});
```

`src/experience/engine/experience-events.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { createExperienceEventBus } from "./experience-events";

describe("createExperienceEventBus", () => {
  it("calls a subscribed handler with the emitted payload", () => {
    const bus = createExperienceEventBus();
    const handler = vi.fn();
    bus.on("FOOD_SELECTED", handler);
    bus.emit("FOOD_SELECTED", { foodType: "coffee" });
    expect(handler).toHaveBeenCalledWith({ foodType: "coffee" });
  });

  it("supports multiple handlers on the same event", () => {
    const bus = createExperienceEventBus();
    const a = vi.fn();
    const b = vi.fn();
    bus.on("SCENE_CHANGED", a);
    bus.on("SCENE_CHANGED", b);
    bus.emit("SCENE_CHANGED", { from: "INTRO", to: "HERO" });
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
  });

  it("stops calling a handler after it unsubscribes", () => {
    const bus = createExperienceEventBus();
    const handler = vi.fn();
    const unsubscribe = bus.on("HERO_ENTERED", handler);
    unsubscribe();
    bus.emit("HERO_ENTERED", undefined);
    expect(handler).not.toHaveBeenCalled();
  });

  it("does nothing when emitting an event with no subscribers", () => {
    const bus = createExperienceEventBus();
    expect(() => bus.emit("INTRO_STARTED", undefined)).not.toThrow();
  });
});
```

`src/hooks/use-intro-played.test.ts`:

```ts
import { describe, expect, it, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useIntroPlayed } from "./use-intro-played";

describe("useIntroPlayed", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("starts as not-played when sessionStorage has no flag", () => {
    const { result } = renderHook(() => useIntroPlayed());
    expect(result.current.introPlayed).toBe(false);
  });

  it("reflects an existing session flag after mount", () => {
    window.sessionStorage.setItem("goswami-cafe:intro-played", "true");
    const { result } = renderHook(() => useIntroPlayed());
    expect(result.current.introPlayed).toBe(true);
  });

  it("marking played updates state and persists to sessionStorage", () => {
    const { result } = renderHook(() => useIntroPlayed());
    act(() => {
      result.current.markIntroPlayed();
    });
    expect(result.current.introPlayed).toBe(true);
    expect(window.sessionStorage.getItem("goswami-cafe:intro-played")).toBe(
      "true",
    );
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/experience/state/scene-state-machine.test.ts src/experience/engine/experience-events.test.ts src/hooks/use-intro-played.test.ts`
Expected: FAIL — none of the three source modules exist yet.

- [ ] **Step 3: Implement `src/experience/state/scene-state-machine.ts`**

```ts
export interface SceneStateMachine<TState extends string> {
  initial: TState;
  canTransition(from: TState, to: TState): boolean;
  transition(from: TState, to: TState): TState;
}

export interface SceneStateMachineConfig<TState extends string> {
  initial: TState;
  transitions: Record<TState, readonly TState[]>;
}

export function createSceneStateMachine<TState extends string>(
  config: SceneStateMachineConfig<TState>,
): SceneStateMachine<TState> {
  function canTransition(from: TState, to: TState): boolean {
    return config.transitions[from]?.includes(to) ?? false;
  }

  function transition(from: TState, to: TState): TState {
    if (!canTransition(from, to)) {
      throw new Error(`Invalid scene transition: "${from}" -> "${to}"`);
    }
    return to;
  }

  return { initial: config.initial, canTransition, transition };
}
```

- [ ] **Step 4: Implement `src/experience/engine/experience-events.ts`**

```ts
import type { FoodModelType } from "@/lib/3d/food-model-registry";

export interface ExperienceEventPayloadMap {
  INTRO_STARTED: undefined;
  INTRO_FINISHED: undefined;
  HERO_ENTERED: undefined;
  HERO_EXITED: undefined;
  FOOD_STAGE_ENTERED: undefined;
  FOOD_SELECTED: { foodType: FoodModelType };
  SCENE_CHANGED: { from: string; to: string };
}

export type ExperienceEvent = keyof ExperienceEventPayloadMap;

type Handler<E extends ExperienceEvent> = (
  payload: ExperienceEventPayloadMap[E],
) => void;

export interface ExperienceEventBus {
  on<E extends ExperienceEvent>(type: E, handler: Handler<E>): () => void;
  emit<E extends ExperienceEvent>(
    type: E,
    payload: ExperienceEventPayloadMap[E],
  ): void;
}

export function createExperienceEventBus(): ExperienceEventBus {
  const listeners = new Map<ExperienceEvent, Set<(payload: unknown) => void>>();

  function on<E extends ExperienceEvent>(type: E, handler: Handler<E>) {
    const set = listeners.get(type) ?? new Set();
    set.add(handler as (payload: unknown) => void);
    listeners.set(type, set);
    return () => {
      set.delete(handler as (payload: unknown) => void);
    };
  }

  function emit<E extends ExperienceEvent>(
    type: E,
    payload: ExperienceEventPayloadMap[E],
  ) {
    const set = listeners.get(type);
    if (!set) return;
    for (const handler of set) {
      handler(payload);
    }
  }

  return { on, emit };
}
```

- [ ] **Step 5: Implement `src/hooks/use-intro-played.ts`**

```ts
"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "goswami-cafe:intro-played";

function readIntroPlayed(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function useIntroPlayed() {
  const [introPlayed, setIntroPlayed] = useState(false);

  useEffect(() => {
    setIntroPlayed(readIntroPlayed());
  }, []);

  const markIntroPlayed = useCallback(() => {
    setIntroPlayed(true);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // sessionStorage unavailable (private browsing, disabled storage) —
      // the flag just won't persist across reloads this session.
    }
  }, []);

  return { introPlayed, markIntroPlayed };
}
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npx vitest run src/experience/state/scene-state-machine.test.ts src/experience/engine/experience-events.test.ts src/hooks/use-intro-played.test.ts`
Expected: PASS (11 tests)

- [ ] **Step 7: Commit**

```bash
git add src/experience/state/scene-state-machine.ts src/experience/state/scene-state-machine.test.ts src/experience/engine/experience-events.ts src/experience/engine/experience-events.test.ts src/hooks/use-intro-played.ts src/hooks/use-intro-played.test.ts
git commit -m "feat: add scene state machine, experience event bus, and intro-played hook"
```

---

### Task 2: Camera preset registry + resolution hook

**Files:**

- Create: `src/experience/registry/camera-presets.ts`
- Create: `src/experience/registry/camera-presets.test.ts`
- Create: `src/experience/camera/use-camera-preset.ts`

**Interfaces:**

- Consumes: `CameraControllerProps` from `src/components/3d/camera-controller.tsx` (unchanged Phase 2 type: `{initialPosition?, targetPosition?, lookAt?, duration?, ease?}`).
- Produces: `CameraPresetName = "HERO" | "FOOD_STAGE"`, `CAMERA_PRESETS: Record<CameraPresetName, CameraControllerProps>`, `useCameraPreset(preset: CameraPresetName): CameraControllerProps`.

- [ ] **Step 1: Write the failing test**

`src/experience/registry/camera-presets.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { CAMERA_PRESETS } from "./camera-presets";

describe("CAMERA_PRESETS", () => {
  it("defines exactly the HERO and FOOD_STAGE presets", () => {
    expect(Object.keys(CAMERA_PRESETS).sort()).toEqual(["FOOD_STAGE", "HERO"]);
  });

  it("gives every preset a full camera transform", () => {
    for (const preset of Object.values(CAMERA_PRESETS)) {
      expect(preset.initialPosition).toHaveLength(3);
      expect(preset.targetPosition).toHaveLength(3);
      expect(preset.lookAt).toHaveLength(3);
      expect(preset.duration).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/experience/registry/camera-presets.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `src/experience/registry/camera-presets.ts`**

```ts
import type { CameraControllerProps } from "@/components/3d/camera-controller";

export type CameraPresetName = "HERO" | "FOOD_STAGE";

export const CAMERA_PRESETS: Record<CameraPresetName, CameraControllerProps> = {
  HERO: {
    initialPosition: [0, 2, 9],
    targetPosition: [0, 1.5, 5],
    lookAt: [0, 0.5, 0],
    duration: 2.5,
    ease: "power2.out",
  },
  FOOD_STAGE: {
    initialPosition: [0, 1.5, 5],
    targetPosition: [0, 1.5, 4],
    lookAt: [0, 0, 0],
    duration: 2.5,
    ease: "power2.out",
  },
};
```

No presets are defined for Menu, Gallery, Kitchen, or Checkout — those pages don't exist yet and their real camera needs aren't known.

- [ ] **Step 4: Implement `src/experience/camera/use-camera-preset.ts`**

```ts
"use client";

import { useMemo } from "react";
import type { CameraControllerProps } from "@/components/3d/camera-controller";
import {
  CAMERA_PRESETS,
  type CameraPresetName,
} from "../registry/camera-presets";

export function useCameraPreset(
  preset: CameraPresetName,
): CameraControllerProps {
  return useMemo(() => CAMERA_PRESETS[preset], [preset]);
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run src/experience/registry/camera-presets.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 6: Verify types and lint**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/experience/registry/camera-presets.ts src/experience/registry/camera-presets.test.ts src/experience/camera/use-camera-preset.ts
git commit -m "feat: add camera preset registry and resolution hook"
```

---

### Task 3: Food asset metadata registry

**Files:**

- Create: `src/experience/registry/food-asset-metadata.ts`
- Create: `src/experience/registry/food-asset-metadata.test.ts`

**Interfaces:**

- Consumes: `FoodModelType` from `src/lib/3d/food-model-registry.ts` (unchanged Phase 2 type — `"burger" | "pizza" | "coffee" | "momos" | "noodles"`).
- Produces: `FoodAssetMetadata` interface, `FOOD_ASSET_METADATA: Record<FoodModelType, FoodAssetMetadata>`, `resolveFoodAssetMetadata(type: FoodModelType): FoodAssetMetadata`.

This is a companion registry, not a replacement — `src/lib/3d/food-model-registry.ts` (geometry/material/GLB-path resolution) is untouched. This file carries orchestration-facing metadata (does this dish get steam, what category is it) keyed by the same `FoodModelType`.

- [ ] **Step 1: Write the failing test**

`src/experience/registry/food-asset-metadata.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  FOOD_ASSET_METADATA,
  resolveFoodAssetMetadata,
} from "./food-asset-metadata";

describe("FOOD_ASSET_METADATA", () => {
  it("has an entry for all five dish types", () => {
    expect(Object.keys(FOOD_ASSET_METADATA).sort()).toEqual(
      ["burger", "coffee", "momos", "noodles", "pizza"].sort(),
    );
  });

  it("only enables steam for coffee and momos", () => {
    expect(FOOD_ASSET_METADATA.coffee.steamEnabled).toBe(true);
    expect(FOOD_ASSET_METADATA.momos.steamEnabled).toBe(true);
    expect(FOOD_ASSET_METADATA.burger.steamEnabled).toBe(false);
    expect(FOOD_ASSET_METADATA.pizza.steamEnabled).toBe(false);
    expect(FOOD_ASSET_METADATA.noodles.steamEnabled).toBe(false);
  });
});

describe("resolveFoodAssetMetadata", () => {
  it("returns the matching registry entry", () => {
    expect(resolveFoodAssetMetadata("coffee")).toEqual(
      FOOD_ASSET_METADATA.coffee,
    );
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/experience/registry/food-asset-metadata.test.ts`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `src/experience/registry/food-asset-metadata.ts`**

```ts
import type { FoodModelType } from "@/lib/3d/food-model-registry";

export type FoodCategory = "mains" | "beverages" | "starters" | "noodles";

export interface FoodAssetMetadata {
  category: FoodCategory;
  steamEnabled: boolean;
  floatingAnimation: boolean;
  /**
   * Descriptive label only — SceneLighting is a single global rig with no
   * per-object override wired up (and won't be, without a 3D-engine change,
   * which is out of scope here). This field documents intent for a future
   * per-dish lighting pass; it doesn't drive rendering yet.
   */
  lightingProfile: string;
}

export const FOOD_ASSET_METADATA: Record<FoodModelType, FoodAssetMetadata> = {
  burger: {
    category: "mains",
    steamEnabled: false,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
  pizza: {
    category: "mains",
    steamEnabled: false,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
  coffee: {
    category: "beverages",
    steamEnabled: true,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
  momos: {
    category: "starters",
    steamEnabled: true,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
  noodles: {
    category: "noodles",
    steamEnabled: false,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
};

export function resolveFoodAssetMetadata(
  type: FoodModelType,
): FoodAssetMetadata {
  return FOOD_ASSET_METADATA[type];
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/experience/registry/food-asset-metadata.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add src/experience/registry/food-asset-metadata.ts src/experience/registry/food-asset-metadata.test.ts
git commit -m "feat: add food asset metadata registry"
```

---

### Task 4: Hero config + scene definitions

**Files:**

- Create: `src/experience/config/hero.config.ts`
- Create: `src/experience/scenes/hero-scene.ts`
- Create: `src/experience/scenes/food-stage-scene.ts`

**Interfaces:**

- Consumes: `FoodModelType` (Task 3's file), `CameraPresetName` (Task 2), `Scene` type (defined in Task 5 — see note below).
- Produces: `HERO_CONFIG`, `FOOD_STAGE_CONFIG`, `HERO_TIMELINE_BEATS` (consumed by Task 6's timeline manager); `heroScene`, `foodStageScene` (consumed by Task 5's engine and Task 8's page wiring).

Note on ordering: `hero-scene.ts`/`food-stage-scene.ts` import the `Scene` type from `src/experience/engine/use-experience-engine.ts`, which Task 5 creates. TypeScript type-only imports don't require the module to exist at authoring time for you to _write_ correct code, but `tsc`/tests in this task's own verification step will fail until Task 5 lands — that's expected and fine; this task's own step still writes and reviews the correct code, and full green verification happens once Task 5 exists (bundled into Task 5's own verification, which imports these two scene files).

- [ ] **Step 1: Implement `src/experience/config/hero.config.ts`**

```ts
import type { FoodModelType } from "@/lib/3d/food-model-registry";
import type { CameraPresetName } from "../registry/camera-presets";

export interface HeroCta {
  label: string;
  href: string;
  variant: "default" | "glass";
}

export interface HeroBeatConfig {
  id: string;
  duration: number;
  ease?: string;
}

export const HERO_CONFIG = {
  title: "Modern Indian Cuisine, Reimagined",
  subtitle:
    "A cinematic dining experience where craft meets fire — Goswami Cafe brings the tandoor into the light.",
  ctas: [
    { label: "View Menu", href: "/menu", variant: "default" },
    { label: "Reserve a Table", href: "/reservations", variant: "glass" },
  ] as HeroCta[],
  featuredFoods: ["noodles", "coffee", "burger", "pizza"] as FoodModelType[],
  cameraPreset: "HERO" as CameraPresetName,
  introEnabled: true,
  lightingPreset: "warm-key",
};

export const FOOD_STAGE_CONFIG = {
  title: "Every Dish, Center Stage",
  subtitle: "The full kitchen, in three dimensions.",
  featuredFoods: [
    "noodles",
    "coffee",
    "burger",
    "pizza",
    "momos",
  ] as FoodModelType[],
  cameraPreset: "FOOD_STAGE" as CameraPresetName,
};

export const HERO_TIMELINE_BEATS: HeroBeatConfig[] = [
  { id: "black-screen", duration: 0.4 },
  { id: "logo-reveal", duration: 0.8, ease: "power2.out" },
  { id: "steam", duration: 0.6 },
  { id: "overlay-lift-dishes-in", duration: 1.1, ease: "power1.out" },
  { id: "nav-fade", duration: 0.5 },
  { id: "cta-buttons", duration: 0.6, ease: "power2.out" },
  { id: "scroll-indicator", duration: 0.4 },
];
```

`lightingPreset` is stored for the same reason as `food-asset-metadata.ts`'s `lightingProfile`: `SceneLighting` has no per-scene override wired up (Scene3D renders it with zero props, and adding a pass-through prop would be a 3D-engine change, out of scope). It's documented config, not yet wired to rendering.

- [ ] **Step 2: Implement `src/experience/scenes/hero-scene.ts`**

```ts
import type { Scene } from "../engine/use-experience-engine";
import { HERO_CONFIG } from "../config/hero.config";

export const heroScene: Scene = {
  id: "HERO",
  cameraPreset: HERO_CONFIG.cameraPreset,
  enterEvent: "HERO_ENTERED",
  exitEvent: "HERO_EXITED",
};
```

- [ ] **Step 3: Implement `src/experience/scenes/food-stage-scene.ts`**

```ts
import type { Scene } from "../engine/use-experience-engine";
import { FOOD_STAGE_CONFIG } from "../config/hero.config";

export const foodStageScene: Scene = {
  id: "FOOD_STAGE",
  cameraPreset: FOOD_STAGE_CONFIG.cameraPreset,
  enterEvent: "FOOD_STAGE_ENTERED",
};
```

- [ ] **Step 4: Commit**

```bash
git add src/experience/config/hero.config.ts src/experience/scenes/hero-scene.ts src/experience/scenes/food-stage-scene.ts
git commit -m "feat: add hero config and scene definitions"
```

(`tsc`/lint verification for these three files happens as part of Task 5's verification, once `use-experience-engine.ts`'s `Scene` type exists — noted above.)

---

### Task 5: Experience Engine hook

**Files:**

- Create: `src/experience/engine/use-experience-engine.ts`

**Interfaces:**

- Consumes: `createSceneStateMachine` (Task 1), `createExperienceEventBus`/`ExperienceEventBus` (Task 1), `CameraPresetName` (Task 2), `heroScene`/`foodStageScene` (Task 4, for verification only — this hook itself stays generic over any `Scene[]`).
- Produces: `Scene` interface, `SceneId` type, `INTRO_STATE` constant, `useExperienceEngine({scenes}): ExperienceEngine` where `ExperienceEngine = {activeSceneId, events, goToScene, completeIntro}`.

- [ ] **Step 1: Implement `src/experience/engine/use-experience-engine.ts`**

```ts
"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  createExperienceEventBus,
  type ExperienceEventBus,
} from "./experience-events";
import { createSceneStateMachine } from "../state/scene-state-machine";
import type { CameraPresetName } from "../registry/camera-presets";

export type SceneId = string;
export const INTRO_STATE = "INTRO" as const;

export interface Scene {
  id: SceneId;
  cameraPreset?: CameraPresetName;
  enterEvent?: "HERO_ENTERED" | "FOOD_STAGE_ENTERED";
  exitEvent?: "HERO_EXITED";
}

export interface UseExperienceEngineOptions {
  scenes: Scene[];
}

export interface ExperienceEngine {
  activeSceneId: SceneId | typeof INTRO_STATE;
  events: ExperienceEventBus;
  goToScene: (id: SceneId) => void;
  completeIntro: () => void;
}

export function useExperienceEngine({
  scenes,
}: UseExperienceEngineOptions): ExperienceEngine {
  const eventsRef = useRef<ExperienceEventBus>(createExperienceEventBus());
  const [activeSceneId, setActiveSceneId] = useState<
    SceneId | typeof INTRO_STATE
  >(INTRO_STATE);

  const stateMachine = useMemo(() => {
    const transitions: Record<string, string[]> = {
      [INTRO_STATE]: scenes.length > 0 ? [scenes[0].id] : [],
    };
    scenes.forEach((scene, index) => {
      const next = scenes[index + 1];
      transitions[scene.id] = next ? [next.id] : [];
    });
    return createSceneStateMachine({ initial: INTRO_STATE, transitions });
  }, [scenes]);

  const sceneById = useMemo(() => {
    const map = new Map<SceneId, Scene>();
    scenes.forEach((scene) => map.set(scene.id, scene));
    return map;
  }, [scenes]);

  const goToScene = useCallback(
    (id: SceneId) => {
      setActiveSceneId((current) => {
        if (!stateMachine.canTransition(current, id)) {
          return current;
        }
        const next = stateMachine.transition(current, id);
        const fromScene = sceneById.get(current);
        const toScene = sceneById.get(next);
        if (fromScene?.exitEvent) {
          eventsRef.current.emit(fromScene.exitEvent, undefined);
        }
        if (toScene?.enterEvent) {
          eventsRef.current.emit(toScene.enterEvent, undefined);
        }
        eventsRef.current.emit("SCENE_CHANGED", { from: current, to: next });
        return next;
      });
    },
    [stateMachine, sceneById],
  );

  const completeIntro = useCallback(() => {
    if (scenes.length === 0) return;
    goToScene(scenes[0].id);
  }, [goToScene, scenes]);

  return {
    activeSceneId,
    events: eventsRef.current,
    goToScene,
    completeIntro,
  };
}
```

`scene-state-machine.ts`'s generic `TState extends string` is instantiated here as plain `string` (via `SceneId = string`) rather than a literal union, since the engine accepts an arbitrary runtime `Scene[]` — later sub-projects extend the _scenes array_, not this file, to add states.

- [ ] **Step 2: Verify types and lint**

Run: `npx tsc --noEmit` — expect exit 0 (this also validates Task 4's `hero-scene.ts`/`food-stage-scene.ts`, which import `Scene` from this file).
Run: `npm run lint` — expect exit 0.
Run: `npx vitest run` — expect all prior tests still passing (this task adds no new test file; the hook is DOM/React-lifecycle orchestration, no bespoke test per the testing split in Global Constraints).

- [ ] **Step 3: Commit**

```bash
git add src/experience/engine/use-experience-engine.ts
git commit -m "feat: add Experience Engine hook"
```

---

### Task 6: Timeline Manager hook

**Files:**

- Create: `src/experience/timeline/use-timeline-manager.ts`

**Interfaces:**

- Consumes: `useIntroPlayed` (Task 1), `HERO_TIMELINE_BEATS` (Task 4), `ExperienceEventBus` (Task 1).
- Produces: `HeroTimelineRefs` interface, `useTimelineManager({refs, events, dishesReady, onIntroComplete}): {isIntroPlaying, skip}`. `HeroTimelineRefs` is the contract Task 9 (`hero-experience.tsx`) must supply refs matching.

- [ ] **Step 1: Implement `src/experience/timeline/use-timeline-manager.ts`**

```ts
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import gsap from "gsap";
import type { Group } from "three";
import { useIntroPlayed } from "@/hooks/use-intro-played";
import type { ExperienceEventBus } from "../engine/experience-events";
import { HERO_TIMELINE_BEATS } from "../config/hero.config";

export interface HeroTimelineRefs {
  overlayRootRef: RefObject<HTMLDivElement | null>;
  wordmarkRef: RefObject<HTMLSpanElement | null>;
  headerWrapperRef: RefObject<HTMLDivElement | null>;
  heroContentRef: RefObject<HTMLDivElement | null>;
  scrollIndicatorRef: RefObject<HTMLDivElement | null>;
  dishGroupRefs: RefObject<(Group | null)[]>;
}

export interface UseTimelineManagerOptions {
  refs: HeroTimelineRefs;
  events: ExperienceEventBus;
  dishesReady: boolean;
  onIntroComplete: () => void;
}

export interface TimelineManager {
  isIntroPlaying: boolean;
  skip: () => void;
}

export function useTimelineManager({
  refs,
  events,
  dishesReady,
  onIntroComplete,
}: UseTimelineManagerOptions): TimelineManager {
  const { introPlayed, markIntroPlayed } = useIntroPlayed();
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isIntroPlaying, setIsIntroPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const skipRef = useRef<() => void>(() => {});

  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    setMounted(true);
  }, []);

  const complete = useCallback(() => {
    setCompleted((already) => {
      if (already) return already;
      setIsIntroPlaying(false);
      markIntroPlayed();
      events.emit("INTRO_FINISHED", undefined);
      onIntroComplete();
      return true;
    });
  }, [markIntroPlayed, events, onIntroComplete]);

  useEffect(() => {
    if (!mounted || completed) return;

    if (reducedMotion || introPlayed) {
      complete();
      return;
    }

    setIsIntroPlaying(true);
  }, [mounted, completed, reducedMotion, introPlayed, complete]);

  useEffect(() => {
    if (!isIntroPlaying || !dishesReady || completed) return;

    events.emit("INTRO_STARTED", undefined);

    const ctx = gsap.context(() => {
      const dishGroups = (refs.dishGroupRefs.current ?? []).filter(
        (group): group is Group => group !== null,
      );

      gsap.set([refs.headerWrapperRef.current, refs.heroContentRef.current], {
        opacity: 0,
      });
      gsap.set(refs.wordmarkRef.current, { opacity: 0, scale: 0.9 });
      dishGroups.forEach((group) => group.scale.set(0, 0, 0));

      // opacity: 0 alone leaves an element focusable — a keyboard user could
      // tab into the still-present (just invisible) nav links/CTAs behind
      // the overlay. `inert` removes them from the tab order and the
      // accessibility tree until each is actually revealed.
      if (refs.headerWrapperRef.current)
        refs.headerWrapperRef.current.inert = true;
      if (refs.heroContentRef.current) refs.heroContentRef.current.inert = true;

      const [, logo, steam, overlayLift, navFade, cta, scroll] =
        HERO_TIMELINE_BEATS;

      const tl = gsap.timeline({ onComplete: complete });

      tl.to(refs.wordmarkRef.current, {
        opacity: 1,
        scale: 1,
        duration: logo.duration,
        ease: logo.ease ?? "power2.out",
      });
      tl.to({}, { duration: steam.duration });
      tl.to(refs.overlayRootRef.current, {
        autoAlpha: 0,
        duration: overlayLift.duration,
        ease: overlayLift.ease ?? "power1.out",
      });
      dishGroups.forEach((group, index) => {
        tl.to(
          group.scale,
          { x: 1, y: 1, z: 1, duration: 0.6, ease: "back.out(1.4)" },
          `-=${Math.max(overlayLift.duration - index * 0.12, 0.1)}`,
        );
      });
      tl.to(refs.headerWrapperRef.current, {
        opacity: 1,
        duration: navFade.duration,
        onStart: () => {
          if (refs.headerWrapperRef.current) {
            refs.headerWrapperRef.current.inert = false;
          }
        },
      });
      tl.to(refs.heroContentRef.current, {
        opacity: 1,
        duration: cta.duration,
        ease: cta.ease ?? "power2.out",
        onStart: () => {
          if (refs.heroContentRef.current) {
            refs.heroContentRef.current.inert = false;
          }
        },
      });
      tl.to(refs.scrollIndicatorRef.current, {
        opacity: 1,
        duration: scroll.duration,
      });
    });

    skipRef.current = () => {
      ctx.revert();
      if (refs.headerWrapperRef.current)
        refs.headerWrapperRef.current.inert = false;
      if (refs.heroContentRef.current)
        refs.heroContentRef.current.inert = false;
      complete();
    };

    return () => {
      ctx.revert();
      if (refs.headerWrapperRef.current)
        refs.headerWrapperRef.current.inert = false;
      if (refs.heroContentRef.current)
        refs.heroContentRef.current.inert = false;
    };
  }, [isIntroPlaying, dishesReady, completed, refs, events, complete]);

  const skip = useCallback(() => {
    skipRef.current();
  }, []);

  return { isIntroPlaying, skip };
}
```

Beat 1 ("Black screen") needs no GSAP step — `IntroOverlay` (Task 7) is opaque and rendered by its own default styling the moment `isIntroPlaying` is true, before the timeline even starts; the timeline's `gsap.set()` calls at the top only hide the _content underneath_ it. The timeline deliberately doesn't start until `dishesReady` — the already-opaque overlay covers the wait, so a slow 3D-chunk load extends the black screen rather than causing a visible glitch.

- [ ] **Step 2: Verify types and lint**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/experience/timeline/use-timeline-manager.ts
git commit -m "feat: add Timeline Manager hook"
```

---

### Task 7: IntroOverlay component

**Files:**

- Create: `src/components/home/intro-overlay.tsx`

**Interfaces:**

- Consumes: `siteConfig` from `src/config/site.ts` (unchanged).
- Produces: `IntroOverlay` (forwardRef to its root `div`), props `{wordmarkRef, onSkip}`.

- [ ] **Step 1: Implement `src/components/home/intro-overlay.tsx`**

```tsx
"use client";

import { forwardRef, type RefObject } from "react";
import { siteConfig } from "@/config/site";

export interface IntroOverlayProps {
  wordmarkRef: RefObject<HTMLSpanElement | null>;
  onSkip: () => void;
}

export const IntroOverlay = forwardRef<HTMLDivElement, IntroOverlayProps>(
  function IntroOverlay({ wordmarkRef, onSkip }, ref) {
    return (
      <div
        ref={ref}
        className="bg-background fixed inset-0 z-50 flex flex-col items-center justify-center gap-6"
      >
        <div aria-hidden className="relative flex items-center justify-center">
          <div className="ember-glow bg-primary/40 absolute size-32 rounded-full blur-3xl" />
          <div className="absolute -top-8 flex gap-2">
            <span className="steam-particle" />
            <span className="steam-particle steam-particle-2" />
            <span className="steam-particle steam-particle-3" />
          </div>
          <span
            ref={wordmarkRef}
            className="font-display text-foreground relative text-3xl font-semibold"
          >
            {siteConfig.name}
          </span>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute bottom-8 rounded-md px-3 py-1.5 font-mono text-xs tracking-widest uppercase underline-offset-4 outline-none hover:underline focus-visible:ring-[3px]"
        >
          Skip intro
        </button>
      </div>
    );
  },
);
```

Only the glow/steam/wordmark group is `aria-hidden` — the Skip button is a sibling outside that wrapper, so it stays in the accessibility tree and keyboard tab order (nesting the button inside an `aria-hidden="true"` ancestor would hide it from assistive tech regardless of any `aria-hidden="false"` override, which is unreliable across browsers — this is why the button isn't nested there). The wordmark itself carries no opacity/scale styling by default — `use-timeline-manager.ts` (Task 6) sets its hidden state imperatively and animates it in; without JS, or with `prefers-reduced-motion`, it simply renders at its natural visible state.

- [ ] **Step 2: Verify types and lint**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/home/intro-overlay.tsx
git commit -m "feat: add IntroOverlay component"
```

---

### Task 8: HeroCanvas component

**Files:**

- Create: `src/components/home/hero-canvas.tsx`

**Interfaces:**

- Consumes: `Scene3D` (`src/components/3d/scene-canvas.tsx`), `FoodModel`, `SteamParticles` (unchanged Phase 2 3D engine), `useCameraPreset` (Task 2), `resolveFoodAssetMetadata` (Task 3).
- Produces: `HeroCanvasDish` type, `HeroCanvas` component, props `{dishes, cameraPreset, dishGroupRefs, onReady}`.

- [ ] **Step 1: Implement `src/components/home/hero-canvas.tsx`**

```tsx
"use client";

import { useEffect, type RefObject } from "react";
import type { Group } from "three";
import { Scene3D } from "@/components/3d/scene-canvas";
import { FoodModel } from "@/components/3d/food-model";
import { SteamParticles } from "@/components/3d/steam-particles";
import { useCameraPreset } from "@/experience/camera/use-camera-preset";
import { resolveFoodAssetMetadata } from "@/experience/registry/food-asset-metadata";
import type { CameraPresetName } from "@/experience/registry/camera-presets";
import type { FoodModelType } from "@/lib/3d/food-model-registry";

export interface HeroCanvasDish {
  type: FoodModelType;
  x: number;
}

export interface HeroCanvasProps {
  dishes: HeroCanvasDish[];
  cameraPreset: CameraPresetName;
  dishGroupRefs: RefObject<(Group | null)[]>;
  onReady: () => void;
}

export function HeroCanvas({
  dishes,
  cameraPreset,
  dishGroupRefs,
  onReady,
}: HeroCanvasProps) {
  const camera = useCameraPreset(cameraPreset);

  useEffect(() => {
    onReady();
    // Fires once, after this component's first commit — dish refs are
    // populated synchronously during render, so by the time this effect
    // runs every entry in dishGroupRefs.current is ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="absolute inset-0">
      <Scene3D camera={camera}>
        {dishes.map((dish, index) => {
          const metadata = resolveFoodAssetMetadata(dish.type);
          return (
            <group
              key={dish.type}
              ref={(group) => {
                dishGroupRefs.current[index] = group;
              }}
              position={[dish.x, 0, 0]}
            >
              <FoodModel modelType={dish.type} scale={0.6} />
              {metadata.steamEnabled && (
                <SteamParticles position={[0, 0.6, 0]} />
              )}
            </group>
          );
        })}
      </Scene3D>
    </div>
  );
}
```

No changes to `Scene3D`, `FoodModel`, or `SteamParticles` — this component only wraps them. `FoodModel`'s own `useFloatingAnimation` idle loop runs continuously regardless of the outer group's GSAP-driven entrance scale, since it targets the group _inside_ `FoodModel`, not this outer one.

- [ ] **Step 2: Verify types and lint**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/home/hero-canvas.tsx
git commit -m "feat: add HeroCanvas component"
```

---

### Task 9: HeroContent + FoodStageContent components

**Files:**

- Create: `src/components/home/hero-content.tsx`
- Create: `src/components/home/food-stage-content.tsx`

**Interfaces:**

- Consumes: `Button`, `Chip` (unchanged UI kit), `MagneticButton`, `GlassReflection` (unchanged motion kit), `HERO_CONFIG`, `FOOD_STAGE_CONFIG` (Task 4), `ExperienceEventBus` (Task 1).
- Produces: `HeroContent` (props `{containerRef, scrollIndicatorRef}`), `FoodStageContent` (props `{events, onSelectDish}`).

- [ ] **Step 1: Implement `src/components/home/hero-content.tsx`**

```tsx
"use client";

import Link from "next/link";
import type { RefObject } from "react";
import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MagneticButton } from "@/components/motion/magnetic-button";
import { GlassReflection } from "@/components/motion/glass-reflection";
import { HERO_CONFIG } from "@/experience/config/hero.config";

export interface HeroContentProps {
  containerRef: RefObject<HTMLDivElement | null>;
  scrollIndicatorRef: RefObject<HTMLDivElement | null>;
}

export function HeroContent({
  containerRef,
  scrollIndicatorRef,
}: HeroContentProps) {
  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 px-4 text-center"
    >
      <h1 className="font-display text-foreground max-w-3xl text-4xl font-bold text-balance md:text-6xl">
        {HERO_CONFIG.title}
      </h1>
      <p className="text-muted-foreground max-w-xl text-base md:text-lg">
        {HERO_CONFIG.subtitle}
      </p>
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-4">
        {HERO_CONFIG.ctas.map((cta) =>
          cta.variant === "glass" ? (
            <MagneticButton key={cta.href}>
              <motion.div
                className="relative overflow-hidden rounded-md"
                initial="rest"
                whileHover="sweep"
              >
                <Button asChild variant="glass" size="lg">
                  <Link href={cta.href}>{cta.label}</Link>
                </Button>
                <GlassReflection />
              </motion.div>
            </MagneticButton>
          ) : (
            <MagneticButton key={cta.href}>
              <Button asChild size="lg">
                <Link href={cta.href}>{cta.label}</Link>
              </Button>
            </MagneticButton>
          ),
        )}
      </div>
      <div
        ref={scrollIndicatorRef}
        className="text-muted-foreground pointer-events-none absolute bottom-10 flex flex-col items-center gap-1"
      >
        <span className="font-mono text-xs tracking-widest uppercase">
          Scroll
        </span>
        <ChevronDown className="size-4 animate-bounce" />
      </div>
    </div>
  );
}
```

None of `h1`/`p`/CTAs/scroll-indicator carry a hidden-by-default class — Task 6's timeline hides `containerRef`'s and `scrollIndicatorRef`'s targets imperatively only when it's actually about to animate them in, so a no-JS or reduced-motion render shows this content at full, natural opacity.

- [ ] **Step 2: Implement `src/components/home/food-stage-content.tsx`**

```tsx
"use client";

import { useCallback, useState } from "react";
import { Chip } from "@/components/ui/chip";
import { FOOD_STAGE_CONFIG } from "@/experience/config/hero.config";
import type { ExperienceEventBus } from "@/experience/engine/experience-events";
import type { FoodModelType } from "@/lib/3d/food-model-registry";

export interface FoodStageContentProps {
  events: ExperienceEventBus;
  onSelectDish: (type: FoodModelType) => void;
}

const DISH_LABELS: Record<FoodModelType, string> = {
  burger: "Burger",
  pizza: "Pizza",
  coffee: "Coffee",
  momos: "Momos",
  noodles: "Noodles",
};

export function FoodStageContent({
  events,
  onSelectDish,
}: FoodStageContentProps) {
  const [selected, setSelected] = useState<FoodModelType>(
    FOOD_STAGE_CONFIG.featuredFoods[0],
  );

  const handleSelect = useCallback(
    (type: FoodModelType) => {
      setSelected(type);
      onSelectDish(type);
      events.emit("FOOD_SELECTED", { foodType: type });
    },
    [onSelectDish, events],
  );

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end gap-6 px-4 pb-16 text-center">
      <div className="flex flex-col items-center gap-3">
        <h2 className="font-display text-foreground text-3xl font-bold md:text-4xl">
          {FOOD_STAGE_CONFIG.title}
        </h2>
        <p className="text-muted-foreground max-w-md">
          {FOOD_STAGE_CONFIG.subtitle}
        </p>
      </div>
      <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
        {FOOD_STAGE_CONFIG.featuredFoods.map((type) => (
          <Chip
            key={type}
            selected={selected === type}
            onClick={() => handleSelect(type)}
          >
            {DISH_LABELS[type]}
          </Chip>
        ))}
      </div>
    </div>
  );
}
```

Selecting a chip updates its own visual state and emits `FOOD_SELECTED` (the seam for future analytics/audio) — it does **not** drive a per-dish camera focus in this sub-project. The Food Stage's camera framing is the single `FOOD_STAGE` preset for the whole act; per-dish focus-on-select (matching `/design-system`'s 3D Showcase chip behavior) is a natural follow-up that the event already supports, deliberately not built now to keep this already-large sub-project's scope contained.

- [ ] **Step 3: Verify types and lint**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/home/hero-content.tsx src/components/home/food-stage-content.tsx
git commit -m "feat: add HeroContent and FoodStageContent components"
```

---

### Task 10: HeroExperience orchestrator + page.tsx — final integration

**Files:**

- Create: `src/components/home/hero-experience.tsx`
- Create: `src/app/page.tsx`

**Interfaces:**

- Consumes: everything from Tasks 1–9, plus `SiteHeader`/`SiteFooter` (unchanged Phase 2 layout), `siteConfig` (unchanged).
- Produces: the `/` route.

`SiteHeader` is rendered _inside_ `HeroExperience` (wrapped in a plain ref-bearing `div` used only as the GSAP nav-fade target), not as a sibling in `page.tsx` — `page.tsx` renders `<HeroExperience/>` and `<SiteFooter/>` only. This keeps `SiteHeader` itself completely unmodified (no ref-forwarding added to a Phase 2 component) while still giving the timeline manager a fade target; wrapping it in an extra non-positioned `div` doesn't affect its own `sticky` positioning, which resolves against its nearest scrolling ancestor regardless of intermediate non-positioned wrappers.

The Hero↔Food Stage content cross-fade is driven directly by `engine.activeSceneId` (a discrete Framer Motion `animate` toggle), not by continuous scroll position — a one-shot, non-reversible fade to match the one-shot, non-reversible scene transition. (The design spec described a continuous `useScroll`/`useTransform` cross-fade; that would let scrolling back up visually fade Hero content back in while the camera/dish-set stayed on the Food Stage framing, a real inconsistency given the transition is intentionally not scroll-scrubbed — this discrete version avoids that.)

- [ ] **Step 1: Implement `src/components/home/hero-experience.tsx`**

```tsx
"use client";

import dynamic from "next/dynamic";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Group } from "three";
import { SiteHeader } from "@/components/layout/site-header";
import { LoadingScreen } from "@/components/loading/loading-screen";
import { useSceneLoadingProgress } from "@/hooks/use-scene-loading-progress";
import { useActiveBreakpoint } from "@/hooks/use-active-breakpoint";
import { useExperienceEngine } from "@/experience/engine/use-experience-engine";
import { useTimelineManager } from "@/experience/timeline/use-timeline-manager";
import { heroScene } from "@/experience/scenes/hero-scene";
import { foodStageScene } from "@/experience/scenes/food-stage-scene";
import {
  HERO_CONFIG,
  FOOD_STAGE_CONFIG,
} from "@/experience/config/hero.config";
import { IntroOverlay } from "./intro-overlay";
import { HeroContent } from "./hero-content";
import { FoodStageContent } from "./food-stage-content";
import type { HeroCanvasDish } from "./hero-canvas";
import type { FoodModelType } from "@/lib/3d/food-model-registry";

const HeroCanvas = dynamic(
  () => import("./hero-canvas").then((mod) => mod.HeroCanvas),
  { ssr: false },
);

function HeroCanvasLoadingFallback() {
  const progress = useSceneLoadingProgress();
  return <LoadingScreen progress={progress} message="Loading dishes..." />;
}

const DISH_X: Record<FoodModelType, number> = {
  noodles: -4,
  coffee: -2,
  burger: 0,
  pizza: 2,
  momos: 4,
};

const SCENES = [heroScene, foodStageScene];

function dishesFor(types: FoodModelType[]): HeroCanvasDish[] {
  return types.map((type) => ({ type, x: DISH_X[type] }));
}

export function HeroExperience() {
  const breakpoint = useActiveBreakpoint();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const overlayRootRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const headerWrapperRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const dishGroupRefs = useRef<(Group | null)[]>([]);
  const [dishesReady, setDishesReady] = useState(false);

  const engine = useExperienceEngine({ scenes: SCENES });

  const timeline = useTimelineManager({
    refs: {
      overlayRootRef,
      wordmarkRef,
      headerWrapperRef,
      heroContentRef,
      scrollIndicatorRef,
      dishGroupRefs,
    },
    events: engine.events,
    dishesReady,
    onIntroComplete: engine.completeIntro,
  });

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const sentinel = wrapper?.querySelector("[data-food-stage-sentinel]");
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          engine.goToScene(foodStageScene.id);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [engine]);

  const handleDishesReady = useCallback(() => setDishesReady(true), []);
  const handleSelectDish = useCallback(() => {
    // Visual selection + FOOD_SELECTED event only in this sub-project — see
    // food-stage-content.tsx for why per-dish camera focus isn't wired yet.
  }, []);

  const isFoodStage = engine.activeSceneId === foodStageScene.id;
  const dishes = isFoodStage
    ? dishesFor(FOOD_STAGE_CONFIG.featuredFoods)
    : dishesFor(HERO_CONFIG.featuredFoods);

  return (
    <div ref={wrapperRef} className="relative h-[180vh]">
      <div ref={headerWrapperRef}>
        <SiteHeader />
      </div>

      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {breakpoint === "base" ? (
          <div
            aria-hidden
            className="from-primary/20 via-background to-background absolute inset-0 bg-gradient-to-b"
          />
        ) : (
          <Suspense fallback={<HeroCanvasLoadingFallback />}>
            <HeroCanvas
              dishes={dishes}
              cameraPreset={isFoodStage ? "FOOD_STAGE" : "HERO"}
              dishGroupRefs={dishGroupRefs}
              onReady={handleDishesReady}
            />
          </Suspense>
        )}

        <motion.div
          animate={{ opacity: isFoodStage ? 0 : 1 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <HeroContent
            containerRef={heroContentRef}
            scrollIndicatorRef={scrollIndicatorRef}
          />
        </motion.div>

        <motion.div
          animate={{ opacity: isFoodStage ? 1 : 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0"
        >
          <FoodStageContent
            events={engine.events}
            onSelectDish={handleSelectDish}
          />
        </motion.div>
      </div>

      <div data-food-stage-sentinel className="absolute top-1/2 h-px w-full" />

      {timeline.isIntroPlaying && (
        <IntroOverlay
          ref={overlayRootRef}
          wordmarkRef={wordmarkRef}
          onSkip={timeline.skip}
        />
      )}
    </div>
  );
}
```

`HeroCanvas` is wrapped in `<Suspense fallback={<HeroCanvasLoadingFallback/>}>` — `Scene3D`'s own docstring requires this (it suspends while `SceneEnvironment` loads its HDRI), and `HeroCanvasLoadingFallback` follows the exact same `useSceneLoadingProgress` + `LoadingScreen` pairing already established for the `/design-system` 3D Showcase in Phase 2. This also fixes a subtler timing question: `HeroCanvas`'s `onReady()` effect (Task 8) only commits once this Suspense boundary actually resolves — react-three-fiber's Suspense integration defers the suspended subtree's effects until the real content mounts — so `dishGroupRefs.current` is guaranteed fully populated by the time `onReady()` fires, not just "very likely populated by then" as it would be without the boundary.

Below the `base` breakpoint (< 640px), `HeroCanvas` is never dynamically imported at all — the static gradient renders instead, so the 3D bundle chunk is never fetched on the smallest screens (not just hidden after loading). `PerformanceGuard`'s existing adaptive-DPR behavior (already built into `Scene3D`) is the only _post-mount_ quality lever for everyone else; there's no pre-mount GPU-capability check beyond viewport width, since Phase 2 never built one and inventing a new capability heuristic now would be new, untested engine-adjacent logic beyond this sub-project's scope.

- [ ] **Step 2: Implement `src/app/page.tsx`**

```tsx
import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { siteConfig } from "@/config/site";
import { HeroExperience } from "@/components/home/hero-experience";

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function HomePage() {
  return (
    <>
      <HeroExperience />
      <SiteFooter />
    </>
  );
}
```

- [ ] **Step 3: Full verification**

Run: `npx vitest run` — expect all tests passing (the same suite from Tasks 1–3, no new tests added by this task).
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.
Run: `npm run build` — expect success, `/` listed as a route. If it fails with `EPERM` on a path outside the project directory, that's this project's known, already-diagnosed sandbox issue (unrelated to this code) — compare the error signature before treating it as a regression.

- [ ] **Step 4: Manual smoke test**

Start the dev server and load `/` in a browser:

- First visit (fresh session): black screen → wordmark reveal → steam accent → overlay lifts, 4 dishes (noodles, coffee, burger, pizza) float in with coffee's steam fading in → nav fades in → headline/CTAs/scroll indicator fade in.
- Click "Skip intro" partway through (reload first to get a fresh session): overlay and animation end immediately, page is fully settled.
- Reload the page again in the same tab (same session): intro does not replay; page loads directly in its settled state.
- In DevTools, enable "Emulate CSS prefers-reduced-motion: reduce", clear session storage, reload: intro never plays, page is settled immediately.
- Scroll down past the Hero: 3D camera reframes to the wide 5-dish shot (momos joins), Hero copy fades out, Food Stage heading/chips fade in. Click a chip: it visually selects (no camera change, by design).
- Resize the viewport below 640px width and reload: the 3D canvas never mounts; a static gradient renders instead, page still fully usable.

- [ ] **Step 5: Commit**

```bash
git add src/components/home/hero-experience.tsx src/app/page.tsx
git commit -m "feat: assemble the cinematic Hero Experience at /"
```

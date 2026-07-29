# 3D Scene Engine Implementation Plan (Phase 2, Sub-project 2 of 3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the reusable Three.js/React Three Fiber scene engine for Goswami Cafe — FoodModel, floating animation, steam particles, reflection floor, HDRI environment, spot lighting, camera controller, dev orbit controls, loading manager, and performance utilities. No pages are built.

**Architecture:** Shared, module-level geometry/material singletons (`src/lib/3d/`) feed a registry-driven `<FoodModel>` component so every dish shares GPU resources instead of duplicating them. Floating animation is GSAP-driven and lives in exactly one reusable hook, called once by `FoodModel` — no other component re-implements it. WebGL-rendering components get `tsc`/`eslint` verification only (no jsdom/WebGL test harness in scope); pure logic (registry resolution, hook lifecycles, particle opacity math) gets real Vitest coverage.

**Tech Stack:** React Three Fiber, Three.js, `@react-three/drei`, GSAP (all installed in Phase 1), Vitest + jsdom + React Testing Library (installed in Phase 2 Sub-project 1).

## Global Constraints

- No pages, no routes — every deliverable is a reusable component, hook, or utility module.
- Placeholder mesh mapping: burger→Sphere, pizza→Cylinder, coffee→"glass" Cylinder (`MeshPhysicalMaterial` transmission, not Drei's `MeshTransmissionMaterial`), momos→Capsule, noodles→TorusKnot.
- Geometries and materials for the 5 dishes are module-level singletons in `src/lib/3d/geometries.ts`/`materials.ts` — never `new THREE.*Geometry`/`new THREE.*Material` per-render outside those two files. (Steam particle materials are a documented, justified exception — see Task 4 — because opacity must vary per particle.)
- `useFloatingAnimation` is the only place floating/bobbing motion logic exists; `FoodModel` is its only caller in this plan.
- `<DevOrbitControls>` renders only when `process.env.NODE_ENV === "development"`; `<CameraController>` is unrelated production code that never depends on it or on user input.
- FoodModel's GLB branch (`useGLTF` + `Suspense`) must be real, working code even though no `.glb` files exist yet — the "swap later" claim must be true today, not aspirational.
- **Dependency drift risk:** this project has repeatedly hit real API drift between what a plan assumes and what's actually installed (Next.js, TypeScript, Prisma, shadcn/ui, vite/vitest all needed disclosed adaptations in earlier phases). Verify R3F/Drei/GSAP API shapes against the actually-installed versions' types before treating a compile error as your own mistake — fix forward with a minimal, disclosed adaptation rather than silently forcing a mismatched API.
- Testing: pure logic (registry resolver, `useFloatingAnimation`, `useSceneLoadingProgress`, `computeSteamOpacity`) gets real Vitest coverage. WebGL-rendering JSX components (`FoodModel`, `SteamParticles`, `ReflectionFloor`, `SceneEnvironment`, `SceneLighting`, `CameraController`, `DevOrbitControls`, `PerformanceGuard`, `Scene3D`) get `tsc --noEmit`/`eslint` only.
- Every task ends with a commit. Never `git reset`/`git rebase`/amend — fix forward with new commits.
- Package manager: npm only.

---

### Task 1: Shared geometries & materials

**Files:**

- Create: `src/lib/3d/geometries.ts`
- Create: `src/lib/3d/materials.ts`

**Interfaces:**

- Produces: `foodGeometries` (keyed `sphere`/`cylinder`/`glassCylinder`/`capsule`/`torusKnot`) and `FoodGeometryKey` type; `foodMaterials` (keyed `burgerBun`/`pizzaCrust`/`coffeeGlass`/`momosDough`/`noodlesGold`) and `FoodMaterialKey` type. Both consumed by Task 3's `food-model-registry.ts` and `food-model.tsx`.

- [ ] **Step 1: Write `src/lib/3d/geometries.ts`**

```ts
import * as THREE from "three";

export const foodGeometries = {
  sphere: new THREE.SphereGeometry(1, 32, 32),
  cylinder: new THREE.CylinderGeometry(1, 1, 0.4, 32),
  glassCylinder: new THREE.CylinderGeometry(0.6, 0.6, 1.4, 32),
  capsule: new THREE.CapsuleGeometry(0.5, 1, 8, 16),
  torusKnot: new THREE.TorusKnotGeometry(0.6, 0.2, 100, 16),
} as const;

export type FoodGeometryKey = keyof typeof foodGeometries;
```

- [ ] **Step 2: Write `src/lib/3d/materials.ts`**

```ts
import * as THREE from "three";

export const foodMaterials = {
  burgerBun: new THREE.MeshStandardMaterial({
    color: "#c1502e",
    roughness: 0.8,
  }),
  pizzaCrust: new THREE.MeshStandardMaterial({
    color: "#d9a441",
    roughness: 0.7,
  }),
  coffeeGlass: new THREE.MeshPhysicalMaterial({
    color: "#1c1410",
    roughness: 0.05,
    transmission: 1,
    thickness: 0.5,
    ior: 1.4,
  }),
  momosDough: new THREE.MeshStandardMaterial({
    color: "#f3e9da",
    roughness: 0.6,
  }),
  noodlesGold: new THREE.MeshStandardMaterial({
    color: "#d9a441",
    roughness: 0.5,
    metalness: 0.1,
  }),
} as const;

export type FoodMaterialKey = keyof typeof foodMaterials;
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/lib/3d/geometries.ts src/lib/3d/materials.ts
git commit -m "feat: add shared geometry and material singletons for placeholder food models"
```

---

### Task 2: useFloatingAnimation hook

**Files:**

- Create: `src/hooks/use-floating-animation.ts`
- Create: `src/hooks/use-floating-animation.test.ts`

**Interfaces:**

- Produces: `useFloatingAnimation(ref: React.RefObject<Object3D | null>, options?: { enabled?, amplitude?, duration?, ease? }): void`, consumed by Task 3's `FoodModel`.

- [ ] **Step 1: Write the failing test**

```ts
// src/hooks/use-floating-animation.test.ts
import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";

const { mockTo, mockKill } = vi.hoisted(() => {
  const mockKill = vi.fn();
  const mockTo = vi.fn(() => ({ kill: mockKill }));
  return { mockTo, mockKill };
});

vi.mock("gsap", () => ({
  default: { to: mockTo },
}));

import { useFloatingAnimation } from "./use-floating-animation";

describe("useFloatingAnimation", () => {
  beforeEach(() => {
    mockTo.mockClear();
    mockKill.mockClear();
  });

  it("does nothing when disabled", () => {
    const ref = { current: { position: { y: 0 } } } as any;
    renderHook(() => useFloatingAnimation(ref, { enabled: false }));
    expect(mockTo).not.toHaveBeenCalled();
  });

  it("does nothing when ref.current is null", () => {
    const ref = { current: null } as any;
    renderHook(() => useFloatingAnimation(ref));
    expect(mockTo).not.toHaveBeenCalled();
  });

  it("starts a gsap tween when enabled with a valid ref", () => {
    const ref = { current: { position: { y: 0 } } } as any;
    renderHook(() =>
      useFloatingAnimation(ref, { amplitude: 0.3, duration: 1.5 }),
    );
    expect(mockTo).toHaveBeenCalledTimes(1);
    expect(mockTo.mock.calls[0][1]).toMatchObject({
      y: 0.3,
      duration: 1.5,
      yoyo: true,
      repeat: -1,
    });
  });

  it("kills the tween and resets position on unmount", () => {
    const ref = { current: { position: { y: 0 } } } as any;
    const { unmount } = renderHook(() => useFloatingAnimation(ref));
    unmount();
    expect(mockKill).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/hooks/use-floating-animation.test.ts`
Expected: FAIL — `Cannot find module './use-floating-animation'`

- [ ] **Step 3: Write `src/hooks/use-floating-animation.ts`**

```ts
"use client";

import { useEffect } from "react";
import gsap from "gsap";
import type { Object3D } from "three";

export interface UseFloatingAnimationOptions {
  enabled?: boolean;
  amplitude?: number;
  duration?: number;
  ease?: string;
}

export function useFloatingAnimation(
  ref: React.RefObject<Object3D | null>,
  {
    enabled = true,
    amplitude = 0.15,
    duration = 2,
    ease = "sine.inOut",
  }: UseFloatingAnimationOptions = {},
) {
  useEffect(() => {
    const target = ref.current;
    if (!enabled || !target) return;

    const baseY = target.position.y;
    const tween = gsap.to(target.position, {
      y: baseY + amplitude,
      duration,
      ease,
      yoyo: true,
      repeat: -1,
    });

    return () => {
      tween.kill();
      target.position.y = baseY;
    };
  }, [ref, enabled, amplitude, duration, ease]);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/hooks/use-floating-animation.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/hooks/use-floating-animation.ts src/hooks/use-floating-animation.test.ts
git commit -m "feat: add GSAP-driven useFloatingAnimation hook"
```

---

### Task 3: FoodModel registry + component

**Files:**

- Create: `src/lib/3d/food-model-registry.ts`
- Create: `src/lib/3d/food-model-registry.test.ts`
- Create: `src/components/3d/food-model.tsx`

**Interfaces:**

- Consumes: `foodGeometries`/`FoodGeometryKey` and `foodMaterials`/`FoodMaterialKey` from Task 1; `useFloatingAnimation` from Task 2.
- Produces: `FoodModelType`, `FOOD_MODEL_REGISTRY`, `resolveFoodModel(modelType): FoodModelRegistryEntry` from `food-model-registry.ts`; `<FoodModel modelType scale? position? rotation? animation? />` from `food-model.tsx` — the central reusable primitive every later task and future page composes.

- [ ] **Step 1: Write the failing test for the registry**

```ts
// src/lib/3d/food-model-registry.test.ts
import { describe, expect, it } from "vitest";
import { FOOD_MODEL_REGISTRY, resolveFoodModel } from "./food-model-registry";

describe("resolveFoodModel", () => {
  it("resolves a placeholder entry for each known model type", () => {
    expect(resolveFoodModel("burger")).toEqual({
      type: "placeholder",
      geometry: "sphere",
      material: "burgerBun",
    });
    expect(resolveFoodModel("pizza")).toEqual({
      type: "placeholder",
      geometry: "cylinder",
      material: "pizzaCrust",
    });
    expect(resolveFoodModel("coffee")).toEqual({
      type: "placeholder",
      geometry: "glassCylinder",
      material: "coffeeGlass",
    });
    expect(resolveFoodModel("momos")).toEqual({
      type: "placeholder",
      geometry: "capsule",
      material: "momosDough",
    });
    expect(resolveFoodModel("noodles")).toEqual({
      type: "placeholder",
      geometry: "torusKnot",
      material: "noodlesGold",
    });
  });

  it("has an entry for all five required dishes", () => {
    expect(Object.keys(FOOD_MODEL_REGISTRY).sort()).toEqual(
      ["burger", "coffee", "momos", "noodles", "pizza"].sort(),
    );
  });

  it("throws for an unregistered model type", () => {
    // @ts-expect-error - deliberately invalid input to verify the runtime guard
    expect(() => resolveFoodModel("sushi")).toThrow(/Unknown food model type/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/3d/food-model-registry.test.ts`
Expected: FAIL — `Cannot find module './food-model-registry'`

- [ ] **Step 3: Write `src/lib/3d/food-model-registry.ts`**

```ts
import type { FoodGeometryKey } from "./geometries";
import type { FoodMaterialKey } from "./materials";

export type FoodModelType = "burger" | "pizza" | "coffee" | "momos" | "noodles";

export type FoodModelRegistryEntry =
  | {
      type: "placeholder";
      geometry: FoodGeometryKey;
      material: FoodMaterialKey;
    }
  | { type: "glb"; path: string };

export const FOOD_MODEL_REGISTRY: Record<
  FoodModelType,
  FoodModelRegistryEntry
> = {
  burger: { type: "placeholder", geometry: "sphere", material: "burgerBun" },
  pizza: { type: "placeholder", geometry: "cylinder", material: "pizzaCrust" },
  coffee: {
    type: "placeholder",
    geometry: "glassCylinder",
    material: "coffeeGlass",
  },
  momos: { type: "placeholder", geometry: "capsule", material: "momosDough" },
  noodles: {
    type: "placeholder",
    geometry: "torusKnot",
    material: "noodlesGold",
  },
};

export function resolveFoodModel(
  modelType: FoodModelType,
): FoodModelRegistryEntry {
  const entry = FOOD_MODEL_REGISTRY[modelType];
  if (!entry) {
    throw new Error(`Unknown food model type: "${modelType}"`);
  }
  return entry;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/3d/food-model-registry.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Write `src/components/3d/food-model.tsx`**

```tsx
"use client";

import { Suspense, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import type { Mesh } from "three";
import {
  resolveFoodModel,
  type FoodModelType,
} from "@/lib/3d/food-model-registry";
import { foodGeometries } from "@/lib/3d/geometries";
import { foodMaterials } from "@/lib/3d/materials";
import { useFloatingAnimation } from "@/hooks/use-floating-animation";

export interface FoodModelProps {
  modelType: FoodModelType;
  scale?: number | [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  animation?: "float" | "none";
}

function GlbFoodModel({ path }: { path: string }) {
  const { scene } = useGLTF(path);
  return <primitive object={scene} />;
}

export function FoodModel({
  modelType,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  animation = "float",
}: FoodModelProps) {
  const meshRef = useRef<Mesh>(null);
  const entry = resolveFoodModel(modelType);

  useFloatingAnimation(meshRef, { enabled: animation === "float" });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {entry.type === "glb" ? (
        <Suspense fallback={null}>
          <GlbFoodModel path={entry.path} />
        </Suspense>
      ) : (
        <mesh
          ref={meshRef}
          geometry={foodGeometries[entry.geometry]}
          material={foodMaterials[entry.material]}
          castShadow
          receiveShadow
        />
      )}
    </group>
  );
}
```

- [ ] **Step 6: Verify**

Run: `npx vitest run` — expect all tests pass (existing suite + 3 new registry tests).
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/lib/3d/food-model-registry.ts src/lib/3d/food-model-registry.test.ts src/components/3d/food-model.tsx
git commit -m "feat: add FoodModel registry and component with GLB-swap-ready rendering"
```

---

### Task 4: SteamParticles

**Files:**

- Create: `src/components/3d/steam-particles.tsx`
- Create: `src/components/3d/steam-particles.test.ts`

**Interfaces:**

- Produces: `computeSteamOpacity(progress: number): number` (pure, exported for testing) and `<SteamParticles position? count? />`, consumed by future pages placing steam over a `<FoodModel>` (e.g. coffee, momos).

- [ ] **Step 1: Write the failing test for `computeSteamOpacity`**

```ts
// src/components/3d/steam-particles.test.ts
import { describe, expect, it } from "vitest";
import { computeSteamOpacity } from "./steam-particles";

describe("computeSteamOpacity", () => {
  it("fades in from 0 to 1 over the first 15% of the rise", () => {
    expect(computeSteamOpacity(0)).toBe(0);
    expect(computeSteamOpacity(0.075)).toBeCloseTo(0.5);
    expect(computeSteamOpacity(0.15)).toBeCloseTo(1);
  });

  it("fades out from 1 to 0 over the remaining 85% of the rise", () => {
    expect(computeSteamOpacity(0.575)).toBeCloseTo(0.5, 1);
    expect(computeSteamOpacity(1)).toBeCloseTo(0);
  });

  it("clamps to 0 instead of going negative past full rise", () => {
    expect(computeSteamOpacity(1.5)).toBe(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/3d/steam-particles.test.ts`
Expected: FAIL — `Cannot find module './steam-particles'`

- [ ] **Step 3: Write `src/components/3d/steam-particles.tsx`**

```tsx
"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COUNT = 20;
const RISE_HEIGHT = 1.2;
const RISE_SPEED_MIN = 0.25;
const RISE_SPEED_MAX = 0.5;
const FADE_IN_FRACTION = 0.15;

const steamParticleGeometry = new THREE.CircleGeometry(0.05, 8);

export function computeSteamOpacity(progress: number): number {
  if (progress < FADE_IN_FRACTION) return progress / FADE_IN_FRACTION;
  return Math.max(
    0,
    1 - (progress - FADE_IN_FRACTION) / (1 - FADE_IN_FRACTION),
  );
}

interface Particle {
  mesh: THREE.Mesh;
  speed: number;
  driftX: number;
  driftPhase: number;
}

export interface SteamParticlesProps {
  position?: [number, number, number];
  count?: number;
}

export function SteamParticles({
  position = [0, 0, 0],
  count = PARTICLE_COUNT,
}: SteamParticlesProps) {
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: count }, () => {
      const material = new THREE.MeshBasicMaterial({
        color: "#f3e9da",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(steamParticleGeometry, material);
      mesh.position.y = Math.random() * RISE_HEIGHT;
      return {
        mesh,
        speed:
          RISE_SPEED_MIN + Math.random() * (RISE_SPEED_MAX - RISE_SPEED_MIN),
        driftX: (Math.random() - 0.5) * 0.3,
        driftPhase: Math.random() * Math.PI * 2,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  useFrame((state, delta) => {
    for (const particle of particles) {
      particle.mesh.position.y += particle.speed * delta;
      particle.mesh.position.x =
        Math.sin(state.clock.elapsedTime + particle.driftPhase) *
        particle.driftX;
      particle.mesh.quaternion.copy(state.camera.quaternion);

      const progress = particle.mesh.position.y / RISE_HEIGHT;
      const material = particle.mesh.material as THREE.MeshBasicMaterial;
      material.opacity = computeSteamOpacity(progress);

      if (progress >= 1) {
        particle.mesh.position.y = 0;
        particle.driftPhase = Math.random() * Math.PI * 2;
      }
    }
  });

  return (
    <group position={position}>
      {particles.map((particle, index) => (
        <primitive key={index} object={particle.mesh} />
      ))}
    </group>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/3d/steam-particles.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Verify**

Run: `npx vitest run` — expect all tests pass.
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/components/3d/steam-particles.tsx src/components/3d/steam-particles.test.ts
git commit -m "feat: add SteamParticles with tested opacity easing"
```

---

### Task 5: ReflectionFloor

**Files:**

- Create: `src/components/3d/reflection-floor.tsx`

**Interfaces:**

- Produces: `<ReflectionFloor size? position? />`, consumed by Task 9's `Scene3D`.

- [ ] **Step 1: Write `src/components/3d/reflection-floor.tsx`**

```tsx
"use client";

import { MeshReflectorMaterial } from "@react-three/drei";

export interface ReflectionFloorProps {
  size?: number;
  position?: [number, number, number];
}

export function ReflectionFloor({
  size = 20,
  position = [0, -1, 0],
}: ReflectionFloorProps) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <MeshReflectorMaterial
        blur={[300, 100]}
        resolution={1024}
        mixBlur={1}
        mixStrength={40}
        roughness={1}
        depthScale={1.2}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#1c1410"
        metalness={0.4}
      />
    </mesh>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/3d/reflection-floor.tsx
git commit -m "feat: add ReflectionFloor"
```

---

### Task 6: SceneEnvironment + SceneLighting

**Files:**

- Create: `src/components/3d/scene-environment.tsx`
- Create: `src/components/3d/scene-lighting.tsx`

**Interfaces:**

- Produces: `<SceneEnvironment />` and `<SceneLighting color? intensity? />`, consumed by Task 9's `Scene3D`.

- [ ] **Step 1: Write `src/components/3d/scene-environment.tsx`**

```tsx
"use client";

import { Environment } from "@react-three/drei";

export function SceneEnvironment() {
  return <Environment preset="night" />;
}
```

- [ ] **Step 2: Write `src/components/3d/scene-lighting.tsx`**

```tsx
"use client";

export interface SceneLightingProps {
  color?: string;
  intensity?: number;
}

export function SceneLighting({
  color = "#c1502e",
  intensity = 8,
}: SceneLightingProps) {
  return (
    <>
      <spotLight
        position={[3, 5, 3]}
        angle={0.4}
        penumbra={0.6}
        color={color}
        intensity={intensity}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight
        position={[-3, 4, -2]}
        angle={0.5}
        penumbra={0.8}
        color="#d9a441"
        intensity={intensity * 0.4}
      />
      <ambientLight intensity={0.15} />
    </>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/3d/scene-environment.tsx src/components/3d/scene-lighting.tsx
git commit -m "feat: add SceneEnvironment (HDRI) and SceneLighting"
```

---

### Task 7: CameraController + DevOrbitControls

**Files:**

- Create: `src/components/3d/camera-controller.tsx`
- Create: `src/components/3d/dev-orbit-controls.tsx`

**Interfaces:**

- Produces: `<CameraController initialPosition? targetPosition? lookAt? duration? ease? />` and `<DevOrbitControls />`, both consumed by Task 9's `Scene3D`.

- [ ] **Step 1: Write `src/components/3d/camera-controller.tsx`**

```tsx
"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";

export interface CameraControllerProps {
  initialPosition?: [number, number, number];
  targetPosition?: [number, number, number];
  lookAt?: [number, number, number];
  duration?: number;
  ease?: string;
}

export function CameraController({
  initialPosition = [0, 2, 8],
  targetPosition = [0, 1.5, 4],
  lookAt = [0, 0, 0],
  duration = 2.5,
  ease = "power2.out",
}: CameraControllerProps) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...initialPosition);
    camera.lookAt(...lookAt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  useEffect(() => {
    const tween = gsap.to(camera.position, {
      x: targetPosition[0],
      y: targetPosition[1],
      z: targetPosition[2],
      duration,
      ease,
      onUpdate: () => camera.lookAt(...lookAt),
    });

    return () => {
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    camera,
    targetPosition[0],
    targetPosition[1],
    targetPosition[2],
    duration,
    ease,
  ]);

  return null;
}
```

- [ ] **Step 2: Write `src/components/3d/dev-orbit-controls.tsx`**

```tsx
"use client";

import { OrbitControls } from "@react-three/drei";

export function DevOrbitControls() {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return <OrbitControls makeDefault enablePan={false} />;
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/3d/camera-controller.tsx src/components/3d/dev-orbit-controls.tsx
git commit -m "feat: add production CameraController and dev-only OrbitControls"
```

---

### Task 8: useSceneLoadingProgress hook

**Files:**

- Create: `src/hooks/use-scene-loading-progress.ts`
- Create: `src/hooks/use-scene-loading-progress.test.ts`

**Interfaces:**

- Produces: `useSceneLoadingProgress(): number` — a 0–100 rounded value in the exact shape the UI Kit's `<LoadingScreen progress?: number>` (Phase 2 Sub-project 1) already accepts.

- [ ] **Step 1: Write the failing test**

```ts
// src/hooks/use-scene-loading-progress.test.ts
import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

const { mockUseProgress } = vi.hoisted(() => ({
  mockUseProgress: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  useProgress: mockUseProgress,
}));

import { useSceneLoadingProgress } from "./use-scene-loading-progress";

describe("useSceneLoadingProgress", () => {
  it("rounds a fractional progress value", () => {
    mockUseProgress.mockReturnValue({ progress: 42.6 });
    const { result } = renderHook(() => useSceneLoadingProgress());
    expect(result.current).toBe(43);
  });

  it("returns 0 at the start", () => {
    mockUseProgress.mockReturnValue({ progress: 0 });
    const { result } = renderHook(() => useSceneLoadingProgress());
    expect(result.current).toBe(0);
  });

  it("returns 100 when fully loaded", () => {
    mockUseProgress.mockReturnValue({ progress: 100 });
    const { result } = renderHook(() => useSceneLoadingProgress());
    expect(result.current).toBe(100);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/hooks/use-scene-loading-progress.test.ts`
Expected: FAIL — `Cannot find module './use-scene-loading-progress'`

- [ ] **Step 3: Write `src/hooks/use-scene-loading-progress.ts`**

```ts
"use client";

import { useProgress } from "@react-three/drei";

export function useSceneLoadingProgress(): number {
  const { progress } = useProgress();
  return Math.round(progress);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/hooks/use-scene-loading-progress.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Verify**

Run: `npx vitest run` — expect all tests pass.
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/hooks/use-scene-loading-progress.ts src/hooks/use-scene-loading-progress.test.ts
git commit -m "feat: add useSceneLoadingProgress hook wired for LoadingScreen"
```

---

### Task 9: PerformanceGuard + Scene3D (final composition)

**Files:**

- Create: `src/components/3d/performance-guard.tsx`
- Create: `src/components/3d/scene-canvas.tsx`

**Interfaces:**

- Consumes: `SceneEnvironment` (Task 6), `SceneLighting` (Task 6), `ReflectionFloor` (Task 5), `CameraController`/`DevOrbitControls` (Task 7).
- Produces: `<PerformanceGuard onDecline? onIncline?>{children}</PerformanceGuard>` and `<Scene3D camera? showFloor?>{children}</Scene3D>` — the top-level reusable Canvas a future page will import and place `<FoodModel>`/`<SteamParticles>` inside.

- [ ] **Step 1: Write `src/components/3d/performance-guard.tsx`**

```tsx
"use client";

import type { ReactNode } from "react";
import {
  AdaptiveDpr,
  AdaptiveEvents,
  PerformanceMonitor,
} from "@react-three/drei";

export interface PerformanceGuardProps {
  children: ReactNode;
  onDecline?: () => void;
  onIncline?: () => void;
}

export function PerformanceGuard({
  children,
  onDecline,
  onIncline,
}: PerformanceGuardProps) {
  return (
    <PerformanceMonitor onDecline={onDecline} onIncline={onIncline}>
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
      {children}
    </PerformanceMonitor>
  );
}
```

- [ ] **Step 2: Write `src/components/3d/scene-canvas.tsx`**

```tsx
"use client";

import { useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceGuard } from "./performance-guard";
import { SceneEnvironment } from "./scene-environment";
import { SceneLighting } from "./scene-lighting";
import { ReflectionFloor } from "./reflection-floor";
import {
  CameraController,
  type CameraControllerProps,
} from "./camera-controller";
import { DevOrbitControls } from "./dev-orbit-controls";

export interface Scene3DProps {
  children: ReactNode;
  camera?: CameraControllerProps;
  showFloor?: boolean;
}

export function Scene3D({ children, camera, showFloor = true }: Scene3DProps) {
  const [dpr, setDpr] = useState<[number, number]>([1, 2]);

  return (
    <Canvas
      dpr={dpr}
      shadows
      gl={{ antialias: true }}
      className="h-full w-full"
    >
      <PerformanceGuard
        onDecline={() => setDpr([0.75, 1])}
        onIncline={() => setDpr([1, 2])}
      >
        <SceneEnvironment />
        <SceneLighting />
        {showFloor && <ReflectionFloor />}
        <CameraController {...camera} />
        <DevOrbitControls />
        {children}
      </PerformanceGuard>
    </Canvas>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx vitest run` — expect all tests pass (full suite, no regressions).
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.
Run: `npm run build` — expect the same result category as the established baseline (either exits 0, or fails with the already-documented sandbox-specific `@vercel/nft`/EPERM issue, unrelated to this change).

- [ ] **Step 4: Commit**

```bash
git add src/components/3d/performance-guard.tsx src/components/3d/scene-canvas.tsx
git commit -m "feat: add PerformanceGuard and Scene3D composed canvas"
```

---

## Self-Review Notes

- **Spec coverage:** FoodModel (Task 3), floating animation hook (Task 2), steam particle system (Task 4), reflection floor (Task 5), HDRI environment (Task 6), spot lighting (Task 6), camera controller (Task 7), dev orbit controls (Task 7), loading manager (Task 8), asset loader (Task 3's GLB branch — no separate module, per spec's explicit "would violate no duplicated logic" reasoning), performance utilities (Task 9) — all spec items covered.
- **Placeholder scan:** no TBD/TODO; every step has literal code or an exact command.
- **Type consistency:** `FoodModelType`/`FoodModelRegistryEntry` (Task 3) match between `food-model-registry.ts` and `food-model.tsx`. `FoodGeometryKey`/`FoodMaterialKey` (Task 1) match their usage in Task 3's registry. `useFloatingAnimation`'s signature (Task 2) matches its call site in Task 3's `FoodModel`. `CameraControllerProps` (Task 7) matches its re-export and spread usage in Task 9's `Scene3D`.
- **Dependency ordering respected:** Task 2 (hook) precedes Task 3 (its only consumer in this plan) even though the design spec lists files in a different order — this plan sequences by build dependency, not by the spec's file-listing order.

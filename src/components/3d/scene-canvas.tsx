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

/**
 * Scene3D suspends on environment/asset load. Wrap it in a Suspense boundary,
 * pairing the fallback with useSceneLoadingProgress + LoadingScreen:
 *
 * ```tsx
 * const progress = useSceneLoadingProgress();
 * <Suspense fallback={<LoadingScreen progress={progress} />}>
 *   <Scene3D>...</Scene3D>
 * </Suspense>
 * ```
 *
 * Scene3D deliberately does not include its own internal Suspense boundary —
 * the consuming page needs control over the fallback UI, which is the whole
 * point of wiring useSceneLoadingProgress to LoadingScreen.
 */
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

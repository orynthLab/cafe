"use client";

import { Suspense, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";
import type { Group } from "three";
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
  // useGLTF caches the loaded scene by path, so every caller with the same
  // path shares the same THREE.Object3D instance. Adding that shared object
  // to more than one place in the scene graph would just move it between
  // parents (Object3D.add() detaches from the previous parent), so each
  // instance must render its own clone.
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  return <primitive object={cloned} />;
}

export function FoodModel({
  modelType,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  animation = "float",
}: FoodModelProps) {
  const floatRef = useRef<Group>(null);
  const entry = resolveFoodModel(modelType);

  useFloatingAnimation(floatRef, { enabled: animation === "float" });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={floatRef}>
        {entry.type === "glb" ? (
          <Suspense fallback={null}>
            <GlbFoodModel path={entry.path} />
          </Suspense>
        ) : (
          <mesh
            geometry={foodGeometries[entry.geometry]}
            material={foodMaterials[entry.material]}
            castShadow
            receiveShadow
          />
        )}
      </group>
    </group>
  );
}

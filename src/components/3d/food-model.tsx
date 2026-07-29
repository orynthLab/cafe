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

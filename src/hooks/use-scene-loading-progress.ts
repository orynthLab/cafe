"use client";

import { useProgress } from "@react-three/drei";

export function useSceneLoadingProgress(): number {
  const { progress } = useProgress();
  return Math.round(progress);
}

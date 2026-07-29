"use client";

import { OrbitControls } from "@react-three/drei";

export function DevOrbitControls() {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return <OrbitControls makeDefault enablePan={false} />;
}

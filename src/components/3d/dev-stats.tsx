"use client";

import { Stats } from "@react-three/drei";

export function DevStats() {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return <Stats />;
}

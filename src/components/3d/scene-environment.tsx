"use client";

import { Environment } from "@react-three/drei";
import night from "@pmndrs/assets/hdri/night.exr";

export function SceneEnvironment() {
  return <Environment files={night} />;
}

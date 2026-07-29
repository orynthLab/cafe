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

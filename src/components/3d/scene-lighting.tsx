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

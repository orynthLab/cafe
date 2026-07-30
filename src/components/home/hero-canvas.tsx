"use client";

import { useEffect, type RefObject } from "react";
import type { Group } from "three";
import { Scene3D } from "@/components/3d/scene-canvas";
import { FoodModel } from "@/components/3d/food-model";
import { SteamParticles } from "@/components/3d/steam-particles";
import { useCameraPreset } from "@/experience/camera/use-camera-preset";
import { resolveFoodAssetMetadata } from "@/experience/registry/food-asset-metadata";
import type { CameraPresetName } from "@/experience/registry/camera-presets";
import type { FoodModelType } from "@/lib/3d/food-model-registry";

export interface HeroCanvasDish {
  type: FoodModelType;
  x: number;
}

export interface HeroCanvasProps {
  dishes: HeroCanvasDish[];
  cameraPreset: CameraPresetName;
  dishGroupRefs: RefObject<(Group | null)[]>;
  onReady: () => void;
}

export function HeroCanvas({
  dishes,
  cameraPreset,
  dishGroupRefs,
  onReady,
}: HeroCanvasProps) {
  const camera = useCameraPreset(cameraPreset);

  useEffect(() => {
    onReady();
    // Fires once, after this component's first commit — dish refs are
    // populated synchronously during render, so by the time this effect
    // runs every entry in dishGroupRefs.current is ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="absolute inset-0">
      <Scene3D camera={camera}>
        {dishes.map((dish, index) => {
          const metadata = resolveFoodAssetMetadata(dish.type);
          return (
            <group
              key={dish.type}
              ref={(group) => {
                dishGroupRefs.current[index] = group;
              }}
              position={[dish.x, 0, 0]}
            >
              <FoodModel modelType={dish.type} scale={0.6} />
              {metadata.steamEnabled && (
                <SteamParticles position={[0, 0.6, 0]} />
              )}
            </group>
          );
        })}
      </Scene3D>
    </div>
  );
}

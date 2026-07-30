"use client";

import { Suspense, useState } from "react";
import { Scene3D } from "@/components/3d/scene-canvas";
import { FoodModel } from "@/components/3d/food-model";
import { SteamParticles } from "@/components/3d/steam-particles";
import { DevStats } from "@/components/3d/dev-stats";
import { Chip } from "@/components/ui/chip";
import { LoadingScreen } from "@/components/loading/loading-screen";
import { useSceneLoadingProgress } from "@/hooks/use-scene-loading-progress";
import type { FoodModelType } from "@/lib/3d/food-model-registry";

interface Dish {
  type: FoodModelType;
  label: string;
  x: number;
  steam?: boolean;
}

const DISHES: Dish[] = [
  { type: "burger", label: "Burger", x: -4 },
  { type: "pizza", label: "Pizza", x: -2 },
  { type: "coffee", label: "Coffee", x: 0, steam: true },
  { type: "momos", label: "Momos", x: 2, steam: true },
  { type: "noodles", label: "Noodles", x: 4 },
];

function SceneLoadingFallback() {
  const progress = useSceneLoadingProgress();
  return <LoadingScreen progress={progress} message="Loading dishes..." />;
}

export function ThreeDShowcase() {
  const [selected, setSelected] = useState<FoodModelType>("coffee");
  const selectedDish =
    DISHES.find((dish) => dish.type === selected) ?? DISHES[2];

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex-1">
        <Suspense fallback={<SceneLoadingFallback />}>
          <Scene3D
            camera={{
              targetPosition: [selectedDish.x, 1.5, 4],
              lookAt: [selectedDish.x, 0, 0],
            }}
          >
            {DISHES.map((dish) => (
              <group key={dish.type}>
                <FoodModel
                  modelType={dish.type}
                  position={[dish.x, 0, 0]}
                  scale={0.6}
                />
                {dish.steam && <SteamParticles position={[dish.x, 0.6, 0]} />}
              </group>
            ))}
            <DevStats />
          </Scene3D>
        </Suspense>
      </div>
      <div className="border-border bg-card flex flex-wrap gap-2 border-t p-4">
        {DISHES.map((dish) => (
          <Chip
            key={dish.type}
            selected={selected === dish.type}
            onClick={() => setSelected(dish.type)}
          >
            {dish.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}

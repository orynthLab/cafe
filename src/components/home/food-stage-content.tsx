"use client";

import { useCallback, useState } from "react";
import { Chip } from "@/components/ui/chip";
import { FOOD_STAGE_CONFIG } from "@/experience/config/hero.config";
import type { ExperienceEventBus } from "@/experience/engine/experience-events";
import type { FoodModelType } from "@/lib/3d/food-model-registry";

export interface FoodStageContentProps {
  events: ExperienceEventBus;
  onSelectDish: (type: FoodModelType) => void;
}

const DISH_LABELS: Record<FoodModelType, string> = {
  burger: "Burger",
  pizza: "Pizza",
  coffee: "Coffee",
  momos: "Momos",
  noodles: "Noodles",
};

export function FoodStageContent({
  events,
  onSelectDish,
}: FoodStageContentProps) {
  const [selected, setSelected] = useState<FoodModelType>(
    FOOD_STAGE_CONFIG.featuredFoods[0],
  );

  const handleSelect = useCallback(
    (type: FoodModelType) => {
      setSelected(type);
      onSelectDish(type);
      events.emit("FOOD_SELECTED", { foodType: type });
    },
    [onSelectDish, events],
  );

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end gap-6 px-4 pb-16 text-center">
      <div className="flex flex-col items-center gap-3">
        <h2 className="font-display text-foreground text-3xl font-bold md:text-4xl">
          {FOOD_STAGE_CONFIG.title}
        </h2>
        <p className="text-muted-foreground max-w-md">
          {FOOD_STAGE_CONFIG.subtitle}
        </p>
      </div>
      <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
        {FOOD_STAGE_CONFIG.featuredFoods.map((type) => (
          <Chip
            key={type}
            selected={selected === type}
            onClick={() => handleSelect(type)}
          >
            {DISH_LABELS[type]}
          </Chip>
        ))}
      </div>
    </div>
  );
}

import type { FoodModelType } from "@/lib/3d/food-model-registry";

export type FoodCategory = "mains" | "beverages" | "starters" | "noodles";

export interface FoodAssetMetadata {
  category: FoodCategory;
  steamEnabled: boolean;
  floatingAnimation: boolean;
  /**
   * Descriptive label only — SceneLighting is a single global rig with no
   * per-object override wired up (and won't be, without a 3D-engine change,
   * which is out of scope here). This field documents intent for a future
   * per-dish lighting pass; it doesn't drive rendering yet.
   */
  lightingProfile: string;
}

export const FOOD_ASSET_METADATA: Record<FoodModelType, FoodAssetMetadata> = {
  burger: {
    category: "mains",
    steamEnabled: false,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
  pizza: {
    category: "mains",
    steamEnabled: false,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
  coffee: {
    category: "beverages",
    steamEnabled: true,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
  momos: {
    category: "starters",
    steamEnabled: true,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
  noodles: {
    category: "noodles",
    steamEnabled: false,
    floatingAnimation: true,
    lightingProfile: "warm-key",
  },
};

export function resolveFoodAssetMetadata(
  type: FoodModelType,
): FoodAssetMetadata {
  return FOOD_ASSET_METADATA[type];
}

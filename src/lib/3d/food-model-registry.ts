import type { FoodGeometryKey } from "./geometries";
import type { FoodMaterialKey } from "./materials";

export type FoodModelType = "burger" | "pizza" | "coffee" | "momos" | "noodles";

export type FoodModelRegistryEntry =
  | {
      type: "placeholder";
      geometry: FoodGeometryKey;
      material: FoodMaterialKey;
    }
  | { type: "glb"; path: string };

export const FOOD_MODEL_REGISTRY: Record<
  FoodModelType,
  FoodModelRegistryEntry
> = {
  burger: { type: "placeholder", geometry: "sphere", material: "burgerBun" },
  pizza: { type: "placeholder", geometry: "cylinder", material: "pizzaCrust" },
  coffee: {
    type: "placeholder",
    geometry: "glassCylinder",
    material: "coffeeGlass",
  },
  momos: { type: "placeholder", geometry: "capsule", material: "momosDough" },
  noodles: {
    type: "placeholder",
    geometry: "torusKnot",
    material: "noodlesGold",
  },
};

export function resolveFoodModel(
  modelType: FoodModelType,
): FoodModelRegistryEntry {
  const entry = FOOD_MODEL_REGISTRY[modelType];
  if (!entry) {
    throw new Error(`Unknown food model type: "${modelType}"`);
  }
  return entry;
}

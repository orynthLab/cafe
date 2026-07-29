import { describe, expect, it } from "vitest";
import { FOOD_MODEL_REGISTRY, resolveFoodModel } from "./food-model-registry";

describe("resolveFoodModel", () => {
  it("resolves a placeholder entry for each known model type", () => {
    expect(resolveFoodModel("burger")).toEqual({
      type: "placeholder",
      geometry: "sphere",
      material: "burgerBun",
    });
    expect(resolveFoodModel("pizza")).toEqual({
      type: "placeholder",
      geometry: "cylinder",
      material: "pizzaCrust",
    });
    expect(resolveFoodModel("coffee")).toEqual({
      type: "placeholder",
      geometry: "glassCylinder",
      material: "coffeeGlass",
    });
    expect(resolveFoodModel("momos")).toEqual({
      type: "placeholder",
      geometry: "capsule",
      material: "momosDough",
    });
    expect(resolveFoodModel("noodles")).toEqual({
      type: "placeholder",
      geometry: "torusKnot",
      material: "noodlesGold",
    });
  });

  it("has an entry for all five required dishes", () => {
    expect(Object.keys(FOOD_MODEL_REGISTRY).sort()).toEqual(
      ["burger", "coffee", "momos", "noodles", "pizza"].sort(),
    );
  });

  it("throws for an unregistered model type", () => {
    // @ts-expect-error - deliberately invalid input to verify the runtime guard
    expect(() => resolveFoodModel("sushi")).toThrow(/Unknown food model type/);
  });
});

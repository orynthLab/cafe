import { describe, expect, it } from "vitest";
import {
  FOOD_ASSET_METADATA,
  resolveFoodAssetMetadata,
} from "./food-asset-metadata";

describe("FOOD_ASSET_METADATA", () => {
  it("has an entry for all five dish types", () => {
    expect(Object.keys(FOOD_ASSET_METADATA).sort()).toEqual(
      ["burger", "coffee", "momos", "noodles", "pizza"].sort(),
    );
  });

  it("only enables steam for coffee and momos", () => {
    expect(FOOD_ASSET_METADATA.coffee.steamEnabled).toBe(true);
    expect(FOOD_ASSET_METADATA.momos.steamEnabled).toBe(true);
    expect(FOOD_ASSET_METADATA.burger.steamEnabled).toBe(false);
    expect(FOOD_ASSET_METADATA.pizza.steamEnabled).toBe(false);
    expect(FOOD_ASSET_METADATA.noodles.steamEnabled).toBe(false);
  });
});

describe("resolveFoodAssetMetadata", () => {
  it("returns the matching registry entry", () => {
    expect(resolveFoodAssetMetadata("coffee")).toEqual(
      FOOD_ASSET_METADATA.coffee,
    );
  });
});

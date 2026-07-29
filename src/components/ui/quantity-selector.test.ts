// src/components/ui/quantity-selector.test.ts
import { describe, expect, it } from "vitest";
import { clampQuantity } from "./quantity-selector";

describe("clampQuantity", () => {
  it("passes through values already in range", () => {
    expect(clampQuantity(5, 1, 99)).toBe(5);
  });

  it("clamps values above max down to max", () => {
    expect(clampQuantity(150, 1, 99)).toBe(99);
  });

  it("clamps values below min up to min", () => {
    expect(clampQuantity(0, 1, 99)).toBe(1);
  });
});

import { describe, expect, it } from "vitest";
import { computeSteamOpacity } from "./steam-particles";

describe("computeSteamOpacity", () => {
  it("fades in from 0 to 1 over the first 15% of the rise", () => {
    expect(computeSteamOpacity(0)).toBe(0);
    expect(computeSteamOpacity(0.075)).toBeCloseTo(0.5);
    expect(computeSteamOpacity(0.15)).toBeCloseTo(1);
  });

  it("fades out from 1 to 0 over the remaining 85% of the rise", () => {
    expect(computeSteamOpacity(0.575)).toBeCloseTo(0.5, 1);
    expect(computeSteamOpacity(1)).toBeCloseTo(0);
  });

  it("clamps to 0 instead of going negative past full rise", () => {
    expect(computeSteamOpacity(1.5)).toBe(0);
  });
});

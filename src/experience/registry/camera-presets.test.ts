import { describe, expect, it } from "vitest";
import { CAMERA_PRESETS } from "./camera-presets";

describe("CAMERA_PRESETS", () => {
  it("defines exactly the HERO and FOOD_STAGE presets", () => {
    expect(Object.keys(CAMERA_PRESETS).sort()).toEqual(["FOOD_STAGE", "HERO"]);
  });

  it("gives every preset a full camera transform", () => {
    for (const preset of Object.values(CAMERA_PRESETS)) {
      expect(preset.initialPosition).toHaveLength(3);
      expect(preset.targetPosition).toHaveLength(3);
      expect(preset.lookAt).toHaveLength(3);
      expect(preset.duration).toBeGreaterThan(0);
    }
  });
});

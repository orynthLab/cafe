import { describe, expect, it } from "vitest";
import { createSceneStateMachine } from "./scene-state-machine";

describe("createSceneStateMachine", () => {
  const machine = createSceneStateMachine({
    initial: "INTRO",
    transitions: {
      INTRO: ["HERO"],
      HERO: ["FOOD_STAGE"],
      FOOD_STAGE: [],
    },
  });

  it("exposes the configured initial state", () => {
    expect(machine.initial).toBe("INTRO");
  });

  it("allows a configured transition", () => {
    expect(machine.canTransition("INTRO", "HERO")).toBe(true);
    expect(machine.transition("INTRO", "HERO")).toBe("HERO");
  });

  it("rejects an unconfigured transition", () => {
    expect(machine.canTransition("INTRO", "FOOD_STAGE")).toBe(false);
  });

  it("throws when transition() is called with an invalid target", () => {
    expect(() => machine.transition("FOOD_STAGE", "HERO")).toThrow(
      /Invalid scene transition/,
    );
  });

  it("rejects transitioning from an unknown state", () => {
    expect(machine.canTransition("UNKNOWN", "HERO")).toBe(false);
  });
});

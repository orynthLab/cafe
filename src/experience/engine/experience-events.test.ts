import { describe, expect, it, vi } from "vitest";
import { createExperienceEventBus } from "./experience-events";

describe("createExperienceEventBus", () => {
  it("calls a subscribed handler with the emitted payload", () => {
    const bus = createExperienceEventBus();
    const handler = vi.fn();
    bus.on("FOOD_SELECTED", handler);
    bus.emit("FOOD_SELECTED", { foodType: "coffee" });
    expect(handler).toHaveBeenCalledWith({ foodType: "coffee" });
  });

  it("supports multiple handlers on the same event", () => {
    const bus = createExperienceEventBus();
    const a = vi.fn();
    const b = vi.fn();
    bus.on("SCENE_CHANGED", a);
    bus.on("SCENE_CHANGED", b);
    bus.emit("SCENE_CHANGED", { from: "INTRO", to: "HERO" });
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
  });

  it("stops calling a handler after it unsubscribes", () => {
    const bus = createExperienceEventBus();
    const handler = vi.fn();
    const unsubscribe = bus.on("HERO_ENTERED", handler);
    unsubscribe();
    bus.emit("HERO_ENTERED", undefined);
    expect(handler).not.toHaveBeenCalled();
  });

  it("does nothing when emitting an event with no subscribers", () => {
    const bus = createExperienceEventBus();
    expect(() => bus.emit("INTRO_STARTED", undefined)).not.toThrow();
  });
});

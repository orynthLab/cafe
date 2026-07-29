import { describe, expect, it } from "vitest";
import { cn, clampProgress } from "@/lib/utils";

describe("cn", () => {
  it("merges class names and resolves Tailwind conflicts", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("drops falsy values", () => {
    expect(cn("text-sm", false && "hidden", undefined, "font-bold")).toBe(
      "text-sm font-bold",
    );
  });
});

describe("clampProgress", () => {
  it("returns undefined when given undefined", () => {
    expect(clampProgress(undefined)).toBeUndefined();
  });

  it("clamps values above 100 down to 100", () => {
    expect(clampProgress(150)).toBe(100);
  });

  it("clamps values below 0 up to 0", () => {
    expect(clampProgress(-20)).toBe(0);
  });

  it("passes through values already in range", () => {
    expect(clampProgress(42)).toBe(42);
  });
});

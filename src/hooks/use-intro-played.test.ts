import { describe, expect, it, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useIntroPlayed } from "./use-intro-played";

describe("useIntroPlayed", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("starts as not-played when sessionStorage has no flag", () => {
    const { result } = renderHook(() => useIntroPlayed());
    expect(result.current.introPlayed).toBe(false);
  });

  it("reflects an existing session flag after mount", () => {
    window.sessionStorage.setItem("goswami-cafe:intro-played", "true");
    const { result } = renderHook(() => useIntroPlayed());
    expect(result.current.introPlayed).toBe(true);
  });

  it("marking played updates state and persists to sessionStorage", () => {
    const { result } = renderHook(() => useIntroPlayed());
    act(() => {
      result.current.markIntroPlayed();
    });
    expect(result.current.introPlayed).toBe(true);
    expect(window.sessionStorage.getItem("goswami-cafe:intro-played")).toBe(
      "true",
    );
  });
});

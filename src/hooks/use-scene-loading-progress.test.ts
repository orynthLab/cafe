import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";

const { mockUseProgress } = vi.hoisted(() => ({
  mockUseProgress: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  useProgress: mockUseProgress,
}));

import { useSceneLoadingProgress } from "./use-scene-loading-progress";

describe("useSceneLoadingProgress", () => {
  it("rounds a fractional progress value", () => {
    mockUseProgress.mockReturnValue({ progress: 42.6 });
    const { result } = renderHook(() => useSceneLoadingProgress());
    expect(result.current).toBe(43);
  });

  it("returns 0 at the start", () => {
    mockUseProgress.mockReturnValue({ progress: 0 });
    const { result } = renderHook(() => useSceneLoadingProgress());
    expect(result.current).toBe(0);
  });

  it("returns 100 when fully loaded", () => {
    mockUseProgress.mockReturnValue({ progress: 100 });
    const { result } = renderHook(() => useSceneLoadingProgress());
    expect(result.current).toBe(100);
  });
});

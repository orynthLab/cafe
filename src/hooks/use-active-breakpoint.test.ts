import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useActiveBreakpoint } from "./use-active-breakpoint";

function mockMatchMedia(activeWidths: number[]) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => {
    const match = /min-width: (\d+)px/.exec(query);
    const width = match ? Number(match[1]) : 0;
    return {
      matches: activeWidths.includes(width),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
  });
}

describe("useActiveBreakpoint", () => {
  it("returns 'base' when no breakpoint query matches", () => {
    mockMatchMedia([]);
    const { result } = renderHook(() => useActiveBreakpoint());
    expect(result.current).toBe("base");
  });

  it("returns the largest matching breakpoint", () => {
    mockMatchMedia([640, 768, 1024]);
    const { result } = renderHook(() => useActiveBreakpoint());
    expect(result.current).toBe("lg");
  });

  it("returns 'sm' when only the smallest breakpoint matches", () => {
    mockMatchMedia([640]);
    const { result } = renderHook(() => useActiveBreakpoint());
    expect(result.current).toBe("sm");
  });
});

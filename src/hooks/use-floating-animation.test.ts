import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import type { RefObject } from "react";
import type { Object3D } from "three";

function fakeRef(current: { position: { y: number } } | null) {
  return { current } as unknown as RefObject<Object3D | null>;
}

const { mockTo, mockKill } = vi.hoisted(() => {
  const mockKill = vi.fn();
  const mockTo = vi.fn<(...args: unknown[]) => { kill: typeof mockKill }>(
    () => ({ kill: mockKill }),
  );
  return { mockTo, mockKill };
});

vi.mock("gsap", () => ({
  default: { to: mockTo },
}));

import { useFloatingAnimation } from "./use-floating-animation";

describe("useFloatingAnimation", () => {
  beforeEach(() => {
    mockTo.mockClear();
    mockKill.mockClear();
  });

  it("does nothing when disabled", () => {
    const ref = fakeRef({ position: { y: 0 } });
    renderHook(() => useFloatingAnimation(ref, { enabled: false }));
    expect(mockTo).not.toHaveBeenCalled();
  });

  it("does nothing when ref.current is null", () => {
    const ref = fakeRef(null);
    renderHook(() => useFloatingAnimation(ref));
    expect(mockTo).not.toHaveBeenCalled();
  });

  it("starts a gsap tween when enabled with a valid ref", () => {
    const ref = fakeRef({ position: { y: 0 } });
    renderHook(() =>
      useFloatingAnimation(ref, { amplitude: 0.3, duration: 1.5 }),
    );
    expect(mockTo).toHaveBeenCalledTimes(1);
    expect(mockTo.mock.calls[0][1]).toMatchObject({
      y: 0.3,
      duration: 1.5,
      yoyo: true,
      repeat: -1,
    });
  });

  it("kills the tween and resets position on unmount", () => {
    const ref = fakeRef({ position: { y: 0 } });
    const { unmount } = renderHook(() => useFloatingAnimation(ref));
    unmount();
    expect(mockKill).toHaveBeenCalledTimes(1);
  });
});

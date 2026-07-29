"use client";

import { useEffect } from "react";
import gsap from "gsap";
import type { Object3D } from "three";

export interface UseFloatingAnimationOptions {
  enabled?: boolean;
  amplitude?: number;
  duration?: number;
  ease?: string;
}

export function useFloatingAnimation(
  ref: React.RefObject<Object3D | null>,
  {
    enabled = true,
    amplitude = 0.15,
    duration = 2,
    ease = "sine.inOut",
  }: UseFloatingAnimationOptions = {},
) {
  useEffect(() => {
    const target = ref.current;
    if (!enabled || !target) return;

    const baseY = target.position.y;
    const tween = gsap.to(target.position, {
      y: baseY + amplitude,
      duration,
      ease,
      yoyo: true,
      repeat: -1,
    });

    return () => {
      tween.kill();
      target.position.y = baseY;
    };
  }, [ref, enabled, amplitude, duration, ease]);
}

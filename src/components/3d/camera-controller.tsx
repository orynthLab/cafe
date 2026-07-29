"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";

export interface CameraControllerProps {
  initialPosition?: [number, number, number];
  targetPosition?: [number, number, number];
  lookAt?: [number, number, number];
  duration?: number;
  ease?: string;
}

export function CameraController({
  initialPosition = [0, 2, 8],
  targetPosition = [0, 1.5, 4],
  lookAt = [0, 0, 0],
  duration = 2.5,
  ease = "power2.out",
}: CameraControllerProps) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...initialPosition);
    camera.lookAt(...lookAt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  useEffect(() => {
    const tween = gsap.to(camera.position, {
      x: targetPosition[0],
      y: targetPosition[1],
      z: targetPosition[2],
      duration,
      ease,
      onUpdate: () => camera.lookAt(...lookAt),
    });

    return () => {
      tween.kill();
    };
    // The deps below are an intentionally partial array (targetPosition is
    // read via computed index, and `lookAt` is deliberately excluded so this
    // effect only re-runs on target/duration/ease changes). This project's
    // eslint reports a separate "complex expression" warning per array-index
    // element, so a single eslint-disable-next-line can't cover them all —
    // use a block disable instead.
    /* eslint-disable react-hooks/exhaustive-deps */
  }, [
    camera,
    targetPosition[0],
    targetPosition[1],
    targetPosition[2],
    duration,
    ease,
  ]);
  /* eslint-enable react-hooks/exhaustive-deps */

  return null;
}

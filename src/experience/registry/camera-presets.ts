import type { CameraControllerProps } from "@/components/3d/camera-controller";

export type CameraPresetName = "HERO" | "FOOD_STAGE";

export const CAMERA_PRESETS: Record<CameraPresetName, CameraControllerProps> = {
  HERO: {
    initialPosition: [0, 2, 9],
    targetPosition: [0, 1.5, 5],
    lookAt: [0, 0.5, 0],
    duration: 2.5,
    ease: "power2.out",
  },
  FOOD_STAGE: {
    initialPosition: [0, 1.5, 5],
    targetPosition: [0, 1.5, 4],
    lookAt: [0, 0, 0],
    duration: 2.5,
    ease: "power2.out",
  },
};

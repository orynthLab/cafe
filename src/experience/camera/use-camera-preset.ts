"use client";

import { useMemo } from "react";
import type { CameraControllerProps } from "@/components/3d/camera-controller";
import {
  CAMERA_PRESETS,
  type CameraPresetName,
} from "../registry/camera-presets";

export function useCameraPreset(
  preset: CameraPresetName,
): CameraControllerProps {
  return useMemo(() => CAMERA_PRESETS[preset], [preset]);
}

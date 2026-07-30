import type { Scene } from "../engine/use-experience-engine";
import { HERO_CONFIG } from "../config/hero.config";

export const heroScene: Scene = {
  id: "HERO",
  cameraPreset: HERO_CONFIG.cameraPreset,
  enterEvent: "HERO_ENTERED",
  exitEvent: "HERO_EXITED",
};

import type { Scene } from "../engine/use-experience-engine";
import { FOOD_STAGE_CONFIG } from "../config/hero.config";

export const foodStageScene: Scene = {
  id: "FOOD_STAGE",
  cameraPreset: FOOD_STAGE_CONFIG.cameraPreset,
  enterEvent: "FOOD_STAGE_ENTERED",
};

"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  createExperienceEventBus,
  type ExperienceEventBus,
} from "./experience-events";
import { createSceneStateMachine } from "../state/scene-state-machine";
import type { CameraPresetName } from "../registry/camera-presets";

export type SceneId = string;
export const INTRO_STATE = "INTRO" as const;

export interface Scene {
  id: SceneId;
  cameraPreset?: CameraPresetName;
  enterEvent?: "HERO_ENTERED" | "FOOD_STAGE_ENTERED";
  exitEvent?: "HERO_EXITED";
}

export interface UseExperienceEngineOptions {
  scenes: Scene[];
}

export interface ExperienceEngine {
  activeSceneId: SceneId | typeof INTRO_STATE;
  events: ExperienceEventBus;
  goToScene: (id: SceneId) => void;
  completeIntro: () => void;
}

export function useExperienceEngine({
  scenes,
}: UseExperienceEngineOptions): ExperienceEngine {
  const eventsRef = useRef<ExperienceEventBus>(createExperienceEventBus());
  const [activeSceneId, setActiveSceneId] = useState<
    SceneId | typeof INTRO_STATE
  >(INTRO_STATE);

  const stateMachine = useMemo(() => {
    const transitions: Record<string, string[]> = {
      [INTRO_STATE]: scenes.length > 0 ? [scenes[0].id] : [],
    };
    scenes.forEach((scene, index) => {
      const next = scenes[index + 1];
      transitions[scene.id] = next ? [next.id] : [];
    });
    return createSceneStateMachine({ initial: INTRO_STATE, transitions });
  }, [scenes]);

  const sceneById = useMemo(() => {
    const map = new Map<SceneId, Scene>();
    scenes.forEach((scene) => map.set(scene.id, scene));
    return map;
  }, [scenes]);

  const goToScene = useCallback(
    (id: SceneId) => {
      setActiveSceneId((current) => {
        if (!stateMachine.canTransition(current, id)) {
          return current;
        }
        const next = stateMachine.transition(current, id);
        const fromScene = sceneById.get(current);
        const toScene = sceneById.get(next);
        if (fromScene?.exitEvent) {
          eventsRef.current.emit(fromScene.exitEvent, undefined);
        }
        if (toScene?.enterEvent) {
          eventsRef.current.emit(toScene.enterEvent, undefined);
        }
        eventsRef.current.emit("SCENE_CHANGED", { from: current, to: next });
        return next;
      });
    },
    [stateMachine, sceneById],
  );

  const completeIntro = useCallback(() => {
    if (scenes.length === 0) return;
    goToScene(scenes[0].id);
  }, [goToScene, scenes]);

  return {
    activeSceneId,
    events: eventsRef.current,
    goToScene,
    completeIntro,
  };
}

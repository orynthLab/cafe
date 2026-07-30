import type { FoodModelType } from "@/lib/3d/food-model-registry";

export interface ExperienceEventPayloadMap {
  INTRO_STARTED: undefined;
  INTRO_FINISHED: undefined;
  HERO_ENTERED: undefined;
  HERO_EXITED: undefined;
  FOOD_STAGE_ENTERED: undefined;
  FOOD_SELECTED: { foodType: FoodModelType };
  SCENE_CHANGED: { from: string; to: string };
}

export type ExperienceEvent = keyof ExperienceEventPayloadMap;

type Handler<E extends ExperienceEvent> = (
  payload: ExperienceEventPayloadMap[E],
) => void;

export interface ExperienceEventBus {
  on<E extends ExperienceEvent>(type: E, handler: Handler<E>): () => void;
  emit<E extends ExperienceEvent>(
    type: E,
    payload: ExperienceEventPayloadMap[E],
  ): void;
}

export function createExperienceEventBus(): ExperienceEventBus {
  const listeners = new Map<ExperienceEvent, Set<(payload: unknown) => void>>();

  function on<E extends ExperienceEvent>(type: E, handler: Handler<E>) {
    const set = listeners.get(type) ?? new Set();
    set.add(handler as (payload: unknown) => void);
    listeners.set(type, set);
    return () => {
      set.delete(handler as (payload: unknown) => void);
    };
  }

  function emit<E extends ExperienceEvent>(
    type: E,
    payload: ExperienceEventPayloadMap[E],
  ) {
    const set = listeners.get(type);
    if (!set) return;
    for (const handler of set) {
      handler(payload);
    }
  }

  return { on, emit };
}

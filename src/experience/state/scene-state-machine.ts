export interface SceneStateMachine<TState extends string> {
  initial: TState;
  canTransition(from: string, to: string): boolean;
  transition(from: string, to: string): TState;
}

export interface SceneStateMachineConfig<TState extends string> {
  initial: TState;
  transitions: Record<TState, readonly TState[]>;
}

export function createSceneStateMachine<TState extends string>(
  config: SceneStateMachineConfig<TState>,
): SceneStateMachine<TState> {
  function canTransition(from: TState, to: TState): boolean {
    return config.transitions[from]?.includes(to) ?? false;
  }

  function transition(from: TState, to: TState): TState {
    if (!canTransition(from, to)) {
      throw new Error(`Invalid scene transition: "${from}" -> "${to}"`);
    }
    return to;
  }

  return { initial: config.initial, canTransition, transition };
}

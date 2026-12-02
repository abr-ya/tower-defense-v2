import {
  createGameState,
  resetGameState,
  type GameState,
} from "./state";

export type GameStateListener = (state: Readonly<GameState>) => void;

export interface GameStateStore {
  getState: () => Readonly<GameState>;
  update: (patch: Partial<GameState>) => void;
  reset: () => void;
  subscribe: (listener: GameStateListener) => () => void;
}

/**
 * Owns the authoritative game state and notifies UI adapters on change.
 *
 * The state object is stable for the lifetime of the store. Mutate through
 * `update()` or `reset()` so subscribers see every change.
 */
export function createGameStateStore(
  initialState: GameState = createGameState(),
): GameStateStore {
  const state = initialState;
  const listeners = new Set<GameStateListener>();

  const notify = (): void => {
    for (const listener of [...listeners]) {
      listener(state);
    }
  };

  return {
    getState: () => state,
    update: (patch) => {
      Object.assign(state, patch);
      notify();
    },
    reset: () => {
      resetGameState(state);
      notify();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      listener(state);

      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/**
 * Authoritative match state shell.
 *
 * The state is a plain mutable object owned by the simulation. Rendering, HUD,
 * and audio layers may read it, but only the simulation may mutate it. Resetting
 * restores values in place so subscribers can keep a stable reference.
 */

export type GamePhase = "idle" | "wave" | "victory" | "defeat";

export interface GameState {
  phase: GamePhase;
  castleLives: number;
  money: number;
  waveNumber: number;
}

/**
 * Placeholder starting values. Tuned against the MVP in TD-107.
 */
export const INITIAL_GAME_STATE = Object.freeze({
  phase: "idle",
  castleLives: 20,
  money: 100,
  waveNumber: 0,
} satisfies GameState);

export function createGameState(): GameState {
  return { ...INITIAL_GAME_STATE };
}

export function resetGameState(state: GameState): void {
  Object.assign(state, INITIAL_GAME_STATE);
}

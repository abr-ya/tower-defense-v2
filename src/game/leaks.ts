import type { GameStateStore } from "./stateStore";

/**
 * Adapter from a leaked enemy to the castle-life economy.
 *
 * Keeps the enemy runtime independent from the match store; the application
 * wires the two together.
 */
export function createCastleLeakHandler(
  store: GameStateStore,
): (enemyId: string) => void {
  return () => {
    const { castleLives } = store.getState();
    store.update({ castleLives: Math.max(0, castleLives - 1) });
  };
}

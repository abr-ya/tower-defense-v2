import type { GameState } from "../game/state";

export interface HudView {
  lives: string;
  money: string;
  wave: string;
  startDisabled: boolean;
}

export function createHudView(state: Readonly<GameState>): HudView {
  return {
    lives: String(state.castleLives),
    money: String(state.money),
    wave: String(state.waveNumber),
    startDisabled: state.phase !== "idle",
  };
}

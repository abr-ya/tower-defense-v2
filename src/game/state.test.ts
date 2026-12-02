import { describe, expect, it } from "vitest";
import {
  createGameState,
  INITIAL_GAME_STATE,
  resetGameState,
} from "./state";

describe("createGameState", () => {
  it("starts idle with the defined starting values", () => {
    expect(createGameState()).toEqual({
      phase: "idle",
      castleLives: 20,
      money: 100,
      waveNumber: 0,
    });
  });

  it("returns an independent object for each match", () => {
    const first = createGameState();
    const second = createGameState();

    first.money = 0;

    expect(second.money).toBe(INITIAL_GAME_STATE.money);
  });
});

describe("resetGameState", () => {
  it("restores a match in progress in place", () => {
    const state = createGameState();
    const reference = state;

    state.phase = "wave";
    state.castleLives = 3;
    state.money = 12;
    state.waveNumber = 4;

    resetGameState(state);

    expect(state).toBe(reference);
    expect(state).toEqual(createGameState());
  });

  it("clears a victory", () => {
    const state = createGameState();
    state.phase = "victory";
    state.money = 999;

    resetGameState(state);

    expect(state).toEqual(createGameState());
  });

  it("clears a defeat", () => {
    const state = createGameState();
    state.phase = "defeat";
    state.castleLives = 0;

    resetGameState(state);

    expect(state).toEqual(createGameState());
  });
});

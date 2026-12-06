import { describe, expect, it } from "vitest";
import { createGameState } from "../game/state";
import { createHudView } from "./hudView";

describe("createHudView", () => {
  it("formats the initial match state", () => {
    expect(createHudView(createGameState())).toEqual({
      lives: "20",
      money: "100",
      wave: "0",
      startDisabled: false,
    });
  });

  it("formats changed values", () => {
    const state = createGameState();
    state.castleLives = 3;
    state.money = 12;
    state.waveNumber = 4;

    expect(createHudView(state)).toEqual({
      lives: "3",
      money: "12",
      wave: "4",
      startDisabled: false,
    });
  });

  it("disables start while a wave is active", () => {
    const state = createGameState();
    state.phase = "wave";

    expect(createHudView(state).startDisabled).toBe(true);
  });

  it("enables start while idle", () => {
    const state = createGameState();
    state.phase = "idle";

    expect(createHudView(state).startDisabled).toBe(false);
  });

  it("disables start after victory or defeat", () => {
    const state = createGameState();
    state.phase = "victory";
    expect(createHudView(state).startDisabled).toBe(true);

    state.phase = "defeat";
    expect(createHudView(state).startDisabled).toBe(true);
  });
});

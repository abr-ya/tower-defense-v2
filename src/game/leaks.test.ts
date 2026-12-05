import { describe, expect, it } from "vitest";
import { createCastleLeakHandler } from "./leaks";
import { createGameStateStore } from "./stateStore";

describe("createCastleLeakHandler", () => {
  it("removes one castle life per leak", () => {
    const store = createGameStateStore();
    const onLeak = createCastleLeakHandler(store);

    onLeak("enemy-1");
    expect(store.getState().castleLives).toBe(19);

    onLeak("enemy-2");
    expect(store.getState().castleLives).toBe(18);
  });

  it("clamps lives at zero", () => {
    const store = createGameStateStore();
    const onLeak = createCastleLeakHandler(store);

    store.update({ castleLives: 1 });
    onLeak("enemy-1");
    onLeak("enemy-2");

    expect(store.getState().castleLives).toBe(0);
  });
});

import { describe, expect, it } from "vitest";
import { createGameState } from "./state";
import { createGameStateStore } from "./stateStore";

describe("createGameStateStore", () => {
  it("delivers the current state when a listener subscribes", () => {
    const store = createGameStateStore();
    const received: number[] = [];

    store.subscribe((state) => {
      received.push(state.castleLives);
    });

    expect(received).toEqual([20]);
  });

  it("updates only the supplied fields and notifies subscribers", () => {
    const store = createGameStateStore();
    const received: number[] = [];

    store.subscribe((state) => {
      received.push(state.money);
    });
    store.update({ money: 75 });

    expect(received).toEqual([100, 75]);
    expect(store.getState().money).toBe(75);
    expect(store.getState().castleLives).toBe(20);
  });

  it("resets the match and notifies subscribers", () => {
    const store = createGameStateStore();
    const received: string[] = [];

    store.subscribe((state) => {
      received.push(state.phase);
    });
    store.update({ phase: "wave", castleLives: 3, money: 4, waveNumber: 2 });
    store.reset();

    expect(received).toEqual(["idle", "wave", "idle"]);
    expect(store.getState()).toEqual(createGameState());
  });

  it("stops notifying a listener after unsubscribe", () => {
    const store = createGameStateStore();
    let calls = 0;
    const unsubscribe = store.subscribe(() => {
      calls += 1;
    });

    unsubscribe();
    store.update({ money: 50 });

    expect(calls).toBe(1);
  });

  it("keeps the same state reference across updates and reset", () => {
    const store = createGameStateStore();
    const reference = store.getState();

    store.update({ money: 10 });
    store.reset();

    expect(store.getState()).toBe(reference);
  });

  it("notifies every subscriber", () => {
    const store = createGameStateStore();
    const first: number[] = [];
    const second: number[] = [];

    store.subscribe((state) => first.push(state.waveNumber));
    store.subscribe((state) => second.push(state.waveNumber));
    store.update({ waveNumber: 1 });

    expect(first).toEqual([0, 1]);
    expect(second).toEqual([0, 1]);
  });
});

import { describe, expect, it } from "vitest";
import type { WaveDefinition } from "../content/waves";
import { createWaveRuntime } from "./waveRuntime";

function createHarness(
  definition: WaveDefinition = { enemyCount: 3, spawnInterval: 1 },
) {
  let spawned = 0;
  let active = 0;
  let completions = 0;

  const runtime = createWaveRuntime({
    definition,
    spawnEnemy: () => {
      spawned += 1;
      active += 1;
    },
    getActiveEnemyCount: () => active,
    onComplete: () => {
      completions += 1;
    },
  });

  return {
    runtime,
    spawned: () => spawned,
    active: () => active,
    setActive: (count: number) => {
      active = count;
    },
    completions: () => completions,
  };
}

describe("createWaveRuntime", () => {
  it("spawns the first enemy immediately and becomes active", () => {
    const harness = createHarness();

    expect(harness.runtime.start()).toBe(true);
    expect(harness.runtime.isActive()).toBe(true);
    expect(harness.spawned()).toBe(1);
  });

  it("ignores a second start while active", () => {
    const harness = createHarness();
    harness.runtime.start();

    expect(harness.runtime.start()).toBe(false);
    expect(harness.spawned()).toBe(1);
  });

  it("spawns the remaining group on the interval", () => {
    const harness = createHarness();
    harness.runtime.start();

    harness.runtime.update(0.5);
    expect(harness.spawned()).toBe(1);

    harness.runtime.update(0.5);
    expect(harness.spawned()).toBe(2);

    harness.runtime.update(1);
    expect(harness.spawned()).toBe(3);

    harness.runtime.update(1);
    expect(harness.spawned()).toBe(3);
  });

  it("does not complete before the full group has spawned", () => {
    const harness = createHarness();
    harness.runtime.start();
    harness.setActive(0);

    harness.runtime.update(0.1);

    expect(harness.runtime.isActive()).toBe(true);
    expect(harness.completions()).toBe(0);
  });

  it("completes when the full group is resolved", () => {
    const harness = createHarness();
    harness.runtime.start();
    harness.runtime.update(1);
    harness.runtime.update(1);
    harness.setActive(0);

    harness.runtime.update(0.1);

    expect(harness.runtime.isActive()).toBe(false);
    expect(harness.completions()).toBe(1);

    harness.runtime.update(1);
    expect(harness.completions()).toBe(1);
  });

  it("starts a fresh group after completion", () => {
    const harness = createHarness();
    harness.runtime.start();
    harness.runtime.update(1);
    harness.runtime.update(1);
    harness.setActive(0);
    harness.runtime.update(0.1);

    expect(harness.runtime.start()).toBe(true);
    expect(harness.runtime.isActive()).toBe(true);
    expect(harness.spawned()).toBe(4);
  });

  it("spawns the whole group at once for a zero interval", () => {
    const harness = createHarness({ enemyCount: 3, spawnInterval: 0 });
    harness.runtime.start();

    harness.runtime.update(0.1);

    expect(harness.spawned()).toBe(3);
  });

  it("ignores invalid deltas", () => {
    const harness = createHarness();
    harness.runtime.start();

    harness.runtime.update(0);
    harness.runtime.update(Number.NaN);

    expect(harness.spawned()).toBe(1);
    expect(harness.runtime.isActive()).toBe(true);
  });

  it("resets silently and can start again", () => {
    const harness = createHarness();
    harness.runtime.start();

    harness.runtime.reset();

    expect(harness.runtime.isActive()).toBe(false);
    harness.runtime.update(1);
    expect(harness.spawned()).toBe(1);
    expect(harness.completions()).toBe(0);

    expect(harness.runtime.start()).toBe(true);
    expect(harness.spawned()).toBe(2);
  });
});

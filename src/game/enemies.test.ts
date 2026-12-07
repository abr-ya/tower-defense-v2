import { describe, expect, it } from "vitest";
import {
  BASIC_ENEMY_HEALTH,
  createEnemyRuntime,
} from "./enemies";
import type { WaypointRoute } from "../map/types";

const ROUTE: WaypointRoute = {
  id: "test-route",
  points: [
    { x: 0, z: 0 },
    { x: 10, z: 0 },
    { x: 10, z: 10 },
  ],
};

describe("createEnemyRuntime", () => {
  it("spawns one enemy at the route start with full health", () => {
    const runtime = createEnemyRuntime({ route: ROUTE });
    const enemy = runtime.spawn();

    expect(enemy).toMatchObject({
      progress: 0,
      position: { x: 0, z: 0 },
      direction: { x: 1, z: 0 },
      health: BASIC_ENEMY_HEALTH,
      maxHealth: BASIC_ENEMY_HEALTH,
    });
    expect(runtime.getActive()).toHaveLength(1);
  });

  it("advances by speed multiplied by elapsed time", () => {
    const runtime = createEnemyRuntime({ route: ROUTE });
    runtime.spawn();

    runtime.update(0.5);

    const [enemy] = runtime.getActive();

    expect(enemy?.progress).toBeCloseTo(2);
    expect(enemy?.position.x).toBeCloseTo(2);
    expect(enemy?.position.z).toBeCloseTo(0);
  });

  it("reaches the same progress at different frame intervals", () => {
    const smallSteps = createEnemyRuntime({ route: ROUTE });
    const largeStep = createEnemyRuntime({ route: ROUTE });
    smallSteps.spawn();
    largeStep.spawn();

    for (let index = 0; index < 10; index += 1) {
      smallSteps.update(0.1);
    }

    largeStep.update(1);

    expect(smallSteps.getActive()[0]?.progress).toBeCloseTo(
      largeStep.getActive()[0]?.progress ?? 0,
    );
  });

  it("follows a corner and faces the outgoing segment", () => {
    const runtime = createEnemyRuntime({ route: ROUTE });
    runtime.spawn();

    runtime.update(2.5);

    const [enemy] = runtime.getActive();

    expect(enemy?.progress).toBeCloseTo(10);
    expect(enemy?.position).toEqual({ x: 10, z: 0 });
    expect(enemy?.direction).toEqual({ x: 0, z: 1 });
  });

  it("leaks exactly once at the route endpoint", () => {
    let leaks = 0;
    const runtime = createEnemyRuntime({
      route: ROUTE,
      onLeak: () => {
        leaks += 1;
      },
    });
    runtime.spawn();

    runtime.update(6);

    expect(runtime.getActive()).toHaveLength(0);
    expect(leaks).toBe(1);

    runtime.update(1);
    runtime.damageAll(25);

    expect(leaks).toBe(1);
  });

  it("applies nonlethal damage and removes lethal damage without a leak", () => {
    let leaks = 0;
    const runtime = createEnemyRuntime({
      route: ROUTE,
      onLeak: () => {
        leaks += 1;
      },
    });
    const enemy = runtime.spawn();

    expect(runtime.damageEnemy(enemy.id, 25)).toBe(false);

    expect(runtime.getActive()[0]?.health).toBe(75);

    expect(runtime.damageEnemy(enemy.id, 75)).toBe(true);

    expect(runtime.getActive()).toHaveLength(0);
    expect(leaks).toBe(0);

    expect(runtime.damageEnemy(enemy.id, 25)).toBe(false);
    expect(runtime.getActive()).toHaveLength(0);
  });

  it("spawns a pair with distinct progress, clamped on a short route", () => {
    const runtime = createEnemyRuntime({ route: ROUTE });
    const pair = runtime.spawnPair();

    expect(pair).toHaveLength(2);
    expect(pair[0]?.id).not.toBe(pair[1]?.id);
    expect(pair[0]?.progress).toBe(0);
    expect(pair[1]?.progress).toBe(3);

    const shortRoute: WaypointRoute = {
      id: "short",
      points: [
        { x: 0, z: 0 },
        { x: 2, z: 0 },
      ],
    };
    const shortRuntime = createEnemyRuntime({ route: shortRoute });
    const shortPair = shortRuntime.spawnPair();

    expect(shortPair[0]?.progress).toBe(0);
    expect(shortPair[1]?.progress).toBe(1);
  });

  it("damages every active enemy by the requested amount", () => {
    const runtime = createEnemyRuntime({ route: ROUTE });
    runtime.spawnPair();

    runtime.damageAll(25);

    for (const enemy of runtime.getActive()) {
      expect(enemy.health).toBe(75);
    }
  });

  it("clears active enemies and restarts ids on reset", () => {
    const runtime = createEnemyRuntime({ route: ROUTE });
    runtime.spawnPair();

    runtime.reset();

    expect(runtime.getActive()).toHaveLength(0);
    expect(runtime.spawn().id).toBe("enemy-1");
  });
});

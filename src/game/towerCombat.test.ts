import { describe, expect, it } from "vitest";
import { ARCHER_TOWER, type TowerDefinition } from "../content/towers";
import type { EnemySnapshot } from "./enemies";
import type { Tower } from "./towerPlacement";
import { createTowerCombat } from "./towerCombat";

function makeTower(
  overrides: Partial<TowerDefinition> = {},
  position = { x: 0, z: 0 },
  id = "tower-1",
): Tower {
  return {
    id,
    padId: `pad-${id}`,
    position,
    definition: { ...ARCHER_TOWER, ...overrides },
  };
}

function makeEnemy(overrides: Partial<EnemySnapshot> = {}): EnemySnapshot {
  return {
    id: "enemy-1",
    progress: 0,
    position: { x: 1, z: 0 },
    direction: { x: 1, z: 0 },
    health: 100,
    maxHealth: 100,
    ...overrides,
  };
}

interface HarnessOptions {
  towers?: readonly Tower[];
  enemies?: readonly EnemySnapshot[];
  reward?: number;
}

function createHarness(options: HarnessOptions = {}) {
  const towers = options.towers ?? [makeTower()];
  let enemies = (options.enemies ?? []).map((enemy) => ({
    ...enemy,
    position: { ...enemy.position },
  }));
  const kills: Array<{ id: string; reward: number }> = [];
  const events: string[] = [];

  const combat = createTowerCombat({
    getTowers: () => towers,
    getEnemies: () => enemies,
    damageEnemy: (enemyId, amount) => {
      const enemy = enemies.find((candidate) => candidate.id === enemyId);

      if (!enemy) {
        return false;
      }

      enemy.health -= amount;

      if (enemy.health <= 0) {
        enemies = enemies.filter((candidate) => candidate.id !== enemyId);
        return true;
      }

      return false;
    },
    onShoot: (towerId) => {
      events.push(`shoot:${towerId}`);
    },
    onHit: (enemyId, killed) => {
      events.push(`hit:${enemyId}:${killed}`);
    },
    onKill: (enemyId, reward) => {
      kills.push({ id: enemyId, reward });
      events.push(`kill:${enemyId}`);
    },
    rewardPerKill: options.reward ?? 10,
  });

  return {
    combat,
    kills,
    events,
    enemies: () => enemies,
    setEnemies: (next: readonly EnemySnapshot[]) => {
      enemies = next.map((enemy) => ({
        ...enemy,
        position: { ...enemy.position },
      }));
    },
  };
}

describe("createTowerCombat", () => {
  it("targets the enemy furthest along the route", () => {
    const harness = createHarness({
      towers: [makeTower({ range: 10, projectileSpeed: 0.001 })],
      enemies: [
        makeEnemy({ id: "near", progress: 2, position: { x: 1, z: 0 } }),
        makeEnemy({ id: "far", progress: 5, position: { x: 2, z: 0 } }),
      ],
    });

    harness.combat.update(0.01);

    expect(harness.combat.getProjectiles()[0]?.targetId).toBe("far");
  });

  it("does not fire at enemies outside range", () => {
    const harness = createHarness({
      towers: [makeTower({ range: 5 })],
      enemies: [makeEnemy({ position: { x: 10, z: 0 } })],
    });

    harness.combat.update(0.1);

    expect(harness.combat.getProjectiles()).toHaveLength(0);
  });

  it("ignores flying enemies for ground-only towers and targets them when allowed", () => {
    const flying = makeEnemy({ flying: true });
    const groundOnly = createHarness({
      towers: [makeTower({ targetsAir: false })],
      enemies: [flying],
    });
    groundOnly.combat.update(0.1);
    expect(groundOnly.combat.getProjectiles()).toHaveLength(0);

    const airCapable = createHarness({
      towers: [makeTower({ targetsAir: true })],
      enemies: [flying],
    });
    airCapable.combat.update(0.1);
    expect(airCapable.combat.getProjectiles()).toHaveLength(1);
  });

  it("stays idle with no target and fires immediately when one appears", () => {
    const harness = createHarness({ enemies: [] });

    harness.combat.update(0.1);
    expect(harness.combat.getProjectiles()).toHaveLength(0);

    harness.setEnemies([makeEnemy()]);
    harness.combat.update(0.1);
    expect(harness.combat.getProjectiles()).toHaveLength(1);
  });

  it("fires no more often than the fire interval", () => {
    const harness = createHarness({
      towers: [
        makeTower({
          range: 10,
          fireInterval: 1,
          projectileSpeed: 0.001,
          damage: 1,
        }),
      ],
      enemies: [makeEnemy({ health: 1000, position: { x: 4, z: 0 } })],
    });

    harness.combat.update(0.1);
    expect(harness.combat.getProjectiles()).toHaveLength(1);

    harness.combat.update(0.5);
    expect(harness.combat.getProjectiles()).toHaveLength(1);

    harness.combat.update(0.5);
    expect(harness.combat.getProjectiles()).toHaveLength(2);
  });

  it("applies damage on impact and rewards a kill once", () => {
    const harness = createHarness({
      towers: [makeTower({ damage: 20, projectileSpeed: 100 })],
      enemies: [makeEnemy({ health: 20 })],
    });

    harness.combat.update(0.1);
    harness.combat.update(0.1);

    expect(harness.combat.getProjectiles()).toHaveLength(0);
    expect(harness.kills).toEqual([{ id: "enemy-1", reward: 10 }]);
  });

  it("reports shots and impacts in order, including a kill", () => {
    const harness = createHarness({
      towers: [makeTower({ damage: 20, projectileSpeed: 100 })],
      enemies: [makeEnemy({ health: 20 })],
    });

    harness.combat.update(0.1);
    harness.combat.update(0.1);

    expect(harness.events).toEqual([
      "shoot:tower-1",
      "hit:enemy-1:true",
      "kill:enemy-1",
    ]);
  });

  it("reports a nonlethal hit", () => {
    const harness = createHarness({
      towers: [makeTower({ damage: 20, projectileSpeed: 100 })],
      enemies: [makeEnemy({ health: 100 })],
    });

    harness.combat.update(0.1);
    harness.combat.update(0.1);

    expect(harness.events).toEqual(["shoot:tower-1", "hit:enemy-1:false"]);
    expect(harness.kills).toHaveLength(0);
  });

  it("does not report a hit when the target disappears", () => {
    const harness = createHarness({
      towers: [makeTower({ projectileSpeed: 0.001 })],
      enemies: [makeEnemy()],
    });

    harness.combat.update(0.01);
    harness.setEnemies([]);
    harness.combat.update(0.1);

    expect(harness.events).toEqual(["shoot:tower-1"]);
  });

  it("does not apply damage or reward when the target disappears", () => {
    const harness = createHarness({
      towers: [makeTower({ projectileSpeed: 0.001 })],
      enemies: [makeEnemy()],
    });

    harness.combat.update(0.01);
    expect(harness.combat.getProjectiles()).toHaveLength(1);

    harness.setEnemies([]);
    harness.combat.update(0.1);

    expect(harness.combat.getProjectiles()).toHaveLength(0);
    expect(harness.kills).toHaveLength(0);
  });

  it("does not reward a leak", () => {
    const harness = createHarness({
      towers: [],
      enemies: [makeEnemy()],
    });

    harness.combat.update(0.1);

    expect(harness.kills).toHaveLength(0);
  });

  it("grants one reward when two towers hit the same target", () => {
    const harness = createHarness({
      towers: [
        makeTower({ damage: 20, projectileSpeed: 100 }, { x: 0, z: 0 }, "a"),
        makeTower({ damage: 20, projectileSpeed: 100 }, { x: 0, z: 0 }, "b"),
      ],
      enemies: [makeEnemy({ health: 20 })],
    });

    harness.combat.update(0.1);
    harness.combat.update(0.1);

    expect(harness.kills).toHaveLength(1);
  });

  it("resets projectiles, cooldowns, and ids", () => {
    const harness = createHarness({
      towers: [makeTower({ fireInterval: 10, projectileSpeed: 0.001 })],
      enemies: [makeEnemy()],
    });

    harness.combat.update(0.1);
    const firstId = harness.combat.getProjectiles()[0]?.id;

    harness.combat.reset();
    expect(harness.combat.getProjectiles()).toHaveLength(0);

    harness.combat.update(0.1);
    const secondId = harness.combat.getProjectiles()[0]?.id;

    expect(firstId).toBe("projectile-1");
    expect(secondId).toBe("projectile-1");
  });

  it("ignores a non-finite or non-positive delta", () => {
    const harness = createHarness({ enemies: [makeEnemy()] });

    harness.combat.update(0);
    harness.combat.update(Number.NaN);

    expect(harness.combat.getProjectiles()).toHaveLength(0);
  });
});

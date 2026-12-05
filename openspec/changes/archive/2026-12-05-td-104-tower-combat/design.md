# Design

## Context

See `proposal.md` for motivation and `specs/tower-combat/spec.md`, `specs/enemy-runtime/spec.md` for the behavior contract.

`TowerPlacement` owns placed towers with their definitions. `EnemyRuntime` owns active enemies, movement, health, and leaks, and currently removes a killed enemy without telling the caller. `EnemyView` renders active snapshots. There is no projectile layer. The loop already updates enemies before views.

## Goals / Non-Goals

**Goals**

- A pure, testable combat update that reads towers and enemies through callbacks.
- Deterministic target selection and fire cadence.
- Projectile travel with a single damage application.
- Exactly-once kill reward surfaced to the bootstrap.
- A visible projectile layer.

**Non-Goals**

- Tower rotation, recoil, muzzle flash, range ring, or stats panel (TD-306).
- Waves, victory, defeat, or restart (TD-105).
- Sound (TD-106/TD-109).
- Flying enemy movement (TD-203); only the targeting filter is prepared.
- Four tower types or balance (TD-301/TD-107).

## Decisions

### 1. Combat system reads through callbacks

`src/game/towerCombat.ts`:

```ts
interface TowerCombatOptions {
  getTowers: () => readonly Tower[];
  getEnemies: () => readonly EnemySnapshot[];
  damageEnemy: (enemyId: string, amount: number) => boolean;
  onKill?: (enemyId: string, reward: number) => void;
  rewardPerKill?: number;
  hitRadius?: number;
}

interface ProjectileSnapshot {
  id: string;
  position: WorldPoint;
  targetId: string;
}

interface TowerCombat {
  update(deltaSeconds: number): void;
  getProjectiles(): readonly ProjectileSnapshot[];
  reset(): void;
}
```

- Why callbacks: the system does not own enemies or towers and does not import the store, DOM, or Three.js.
- `damageEnemy` returns whether this hit killed the enemy, so the combat system can emit a kill exactly once.
- `onKill` receives the reward; `main.ts` credits it to the store.
- Defaults: `rewardPerKill` 0 for tests that do not care, `hitRadius` 0.35.

### 2. Target selection

For each ready tower:

1. Read current enemy snapshots.
2. Keep enemies inside `definition.range` measured in the XZ plane.
3. Ignore `enemy.flying === true` unless `definition.targetsAir`.
4. Choose the greatest `enemy.progress`.
5. Fire at the chosen target; ties keep the first snapshot.

`EnemySnapshot` gains an optional `flying?: boolean` field. The current basic enemy leaves it unset, so it counts as ground. TD-203 will populate it; the combat filter is tested now with a mock flying snapshot.

### 3. Fire cadence

- The system keeps a cooldown map keyed by tower id; missing entries start at 0.
- Every update decrements the cooldown by the clamped loop delta, never below 0.
- A tower fires only when its cooldown is 0 and a target exists.
- On firing, the cooldown resets to `definition.fireInterval`.
- A tower with no target keeps a zero cooldown and stays idle, so it fires immediately when a target enters range.
- The first update after placement may fire immediately; this is intended.

### 4. Projectiles

- A projectile stores id, position, target id, speed, and damage from the firing tower.
- Each update homes toward the target's current position:
  - target missing → remove without damage;
  - distance ≤ hit radius or the step would overshoot → apply damage once and remove;
  - otherwise move by `speed * delta` toward the target.
- Homing keeps the MVP readable as enemies move and keeps hit resolution simple. TD-107 can tune projectile speed.
- Projectile ids are generated per combat system (`projectile-1`, …).
- `reset()` clears projectiles, cooldowns, and the id counter for TD-105 restart.

### 5. Kill reward

- `damageEnemy` returns true only for the hit that removes the enemy.
- The combat system calls `onKill(enemyId, rewardPerKill)` only when that result is true.
- `main.ts` updates money once in the callback.
- A projectile that arrives after another projectile killed the target finds no enemy and is removed, so reward cannot duplicate.
- A leak goes through `EnemyRuntime.onLeak` and never through the kill path.

### 6. Enemy runtime change

`damageEnemy` changes its return type from `void` to `boolean`:

- false for nonlethal damage, unknown ids, and invalid amounts;
- true only for the call that deletes the enemy;
- `damageAll` keeps its void behavior and ignores the results.

The development “Damage 25” control therefore bypasses rewards; it remains a debug tool, not gameplay.

### 7. Placeholder balance

The archer definition is tuned so one tower can kill the basic enemy before the target crosses its range:

| Field | Value |
| --- | --- |
| Range | 13 |
| Fire interval | 0.8 s |
| Damage | 20 |
| Projectile speed | 24 |
| Enemy health | 100 |

Five hits take about 4 seconds; crossing the 26-unit diameter at speed 4 takes about 6.5 seconds. TD-107 owns final tuning. The basic enemy reward is `10` in `src/content/enemies.ts`; TD-201 replaces the constant with full enemy definitions.

### 8. Projectile view

`src/render/projectileView.ts`:

- owns a `Group` and a shared sphere geometry/material;
- `sync(snapshots)` adds, moves, and removes projectile meshes at `y = 4.0`;
- each mesh is removed when its snapshot disappears;
- `dispose()` removes the group and releases shared resources;
- the view never decides hits or damage.

### 9. Loop order

```text
enemyRuntime.update(delta)   // movement and leaks
combat.update(delta)         // acquisition, fire, projectile travel, damage/reward
enemyView.sync(active)       // death/leak removal and health
projectileView.sync(combat.getProjectiles())
mapView.update(delta)
```

Combat sees post-movement positions, and views see the post-combat state in the same frame.

## Risks / Trade-offs

- **One tower may still fail to kill before the enemy leaves range** → the placeholder values give roughly 2.5 seconds of margin; the manual check and TD-107 tuning cover edge cases.
- **Homing projectiles can chase forever** → a missing target removes them; a projectile always resolves in bounded time against a live target.
- **Multiple projectiles overkill the same target** → later projectiles fizzle when the target disappears; reward is granted once.
- **Air filter is ahead of flying movement** → the filter is tested with a mock flying snapshot; TD-203 supplies real flying enemies.
- **Combat state grows with towers** → reset clears it; TD-105 wires restart.
- **Projectile visuals ignore tower muzzle height** → all projectiles fly at `y = 4.0`; readable for the MVP, refined with tower feedback later.

## Migration Plan

Additive: existing placement and enemy movement keep working. TD-105 will call `reset()` on combat and tower placement during restart.

## Open Questions

None. Final damage, range, and reward values belong to TD-107 tuning.

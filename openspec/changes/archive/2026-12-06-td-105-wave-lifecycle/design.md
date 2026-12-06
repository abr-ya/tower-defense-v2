# Design

## Context

See `proposal.md` for motivation and `specs/wave-lifecycle/spec.md` for the behavior contract.

The HUD already disables Start wave while `phase === "wave"` and re-enables it in idle. `EnemyRuntime` can spawn, update, remove killed enemies, and report leaks. `TowerCombat` resolves kills in the same loop. TD-105 adds a small runtime between the button, enemy spawning, and completion; TD-117 will add end states and restart.

## Goals / Non-Goals

**Goals**

- One testable wave lifecycle with immediate first spawn and interval scheduling.
- Reliable completion when the whole group is resolved by death or leak.
- Synchronized wave number, phase, status, and button state.
- Repeatable waves without a page reload.
- A reset hook ready for TD-117.

**Non-Goals**

- Victory, defeat, overlays, or restart wiring.
- Data-driven twelve-wave definitions (TD-205).
- Remaining-enemy HUD counters.
- Sound, animation, or balance.

## Decisions

### 1. Small MVP wave definition

`src/content/waves.ts`:

```ts
interface WaveDefinition {
  enemyCount: number;
  spawnInterval: number;
}

export const MVP_WAVE: WaveDefinition = {
  enemyCount: 3,
  spawnInterval: 0.9,
};
```

Three enemies at 0.9 s spacing give a readable group and a short MVP wave. TD-205 replaces this constant with the data-driven wave schedule. The definition contains no rendering types.

### 2. Wave runtime API

`src/game/waveRuntime.ts`:

```ts
interface WaveRuntimeOptions {
  definition: WaveDefinition;
  spawnEnemy: () => void;
  getActiveEnemyCount: () => number;
  onComplete?: () => void;
}

interface WaveRuntime {
  start(): boolean;
  update(deltaSeconds: number): void;
  isActive(): boolean;
  reset(): void;
}
```

- `start()` returns false and does nothing when a wave is already active.
- A successful start clears the counters, spawns the first enemy immediately, and sets the wave active.
- `update()` spawns remaining enemies on the interval, then checks completion.
- `reset()` stops the wave and clears counters without firing `onComplete`.

Why callbacks: the runtime does not import the store, HUD, or enemy internals. The bootstrap owns the phase/wave number/status, and the enemy runtime owns spawning.

### 3. Spawn schedule and completion

- Track `spawned`, `elapsed`, and `active`.
- First enemy is spawned synchronously in `start()`.
- `update(delta)`:
  1. ignore non-finite/non-positive delta;
  2. if inactive, return;
  3. while `spawned < enemyCount` and enough interval elapsed, spawn one and subtract the interval;
  4. when `spawned === enemyCount` and `getActiveEnemyCount() === 0`, set inactive and call `onComplete` once.
- A wave never completes before the full group has spawned, even if active count is temporarily zero.
- `spawnInterval` must be positive; if a future definition uses zero, spawn the remaining group in one update instead of looping forever.

Active enemies include debug spawns. During development, a debug-spawned enemy can delay wave completion; this is accepted because debug controls are not part of normal play. TD-117 can make reset authoritative.

### 4. Bootstrap integration

`main.ts` creates the runtime with:

- `spawnEnemy: () => enemyRuntime.spawn()`;
- `getActiveEnemyCount: () => enemyRuntime.getActive().length`;
- `onComplete: () => finishWave()`.

`startWave()` (the HUD callback):

1. ignore if the runtime is active;
2. cancel placement mode;
3. increment the wave number;
4. start the runtime;
5. set `phase: "wave"` and status `Wave N started.`.

`finishWave()`:

1. read the current wave number;
2. set `phase: "idle"`;
3. set status `Wave N cleared.`.

The existing HUD behavior disables Start wave during `wave` and enables it when idle, so no HUD code changes are required.

Loop order:

```text
enemyRuntime.update(delta)   // movement and leaks
combat.update(delta)         // kills
waveRuntime.update(delta)    // spawn remaining enemies, complete the wave
enemyView.sync(...)
projectileView.sync(...)
mapView.update(delta)
```

A wave can complete in the same frame as its last kill or leak. Teardown calls `waveRuntime.reset()`.

### 5. Tests and verification

- Unit tests use a small harness with counted spawns and a controllable active count:
  - immediate first spawn;
  - interval spawning and bounded count;
  - no early completion;
  - completion after the group is resolved;
  - completion fires once;
  - repeat start after completion;
  - start ignored while active;
  - reset is silent.
- Manual `VB-018`: start a wave, see the button disable, resolve the group, see the button re-enable and the status update, then start another wave.

## Risks / Trade-offs

- **Debug enemies delay completion** → development-only behavior; real play has no debug spawns.
- **Lives can reach zero without defeat** → intermediate TD-105 state; TD-117 adds defeat/restart.
- **Wave number grows without a final wave** → TD-117 defines victory; TD-205 defines the schedule.
- **Spawn interval drift** → delta-based timers use the clamped loop delta; tests pin the schedule.
- **Wave completion and combat ordering** → completion is checked after enemy/combat updates, so kills and leaks count in the same frame.

## Migration Plan

Additive. The placeholder start handler is replaced; TD-117 will call `waveRuntime.reset()` during restart.

## Open Questions

None. Final wave count and composition belong to TD-205/TD-107.

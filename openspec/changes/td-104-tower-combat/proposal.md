# Proposal

## Why

TD-103 made the archer tower placeable, and TD-102 made enemies walk, lose health, and leak, but the tower does nothing. The MVP needs the third and fourth success criteria: a tower must acquire a target on its own, attack it, destroy it, and grant a reward. This change connects the existing tower, enemy, economy, and visual layers into the first combat loop.

## What Changes

- Add a pure tower combat system: range checks, target selection by route progress, air-capability filtering, per-tower fire intervals, homing projectiles, hit damage, death handling, and a kill event.
- Make enemy damage report whether that hit killed the enemy, so rewards can be granted exactly once without leaking enemy internals.
- Add a basic enemy reward value and credit it to money through the existing game-state store.
- Add a projectile view that renders active projectiles.
- Tune placeholder archer combat values so one archer can realistically kill a basic enemy before it leaves range.
- Wire combat into the loop after enemy movement and before enemy/projectile view sync.
- Add unit tests for targeting, air filtering, fire cadence, projectile travel, damage, death, reward, idle towers, and dead-target projectiles.
- No waves, victory/defeat, restart, sound, tower range ring, recoil, or flying enemy movement.

## Capabilities

### New Capabilities

- `tower-combat`: target acquisition, attack cadence, projectiles, damage, kill events, and the visible projectile layer.

### Modified Capabilities

- `enemy-runtime`: lethal damage reports that the hit removed the enemy exactly once, enabling the combat reward.

## Impact

- New `src/game/towerCombat.ts`, `src/render/projectileView.ts`, and `src/content/enemies.ts`.
- `src/game/enemies.ts` damage methods gain a kill result; `src/content/towers.ts` placeholder stats are tuned.
- `src/main.ts` creates combat and projectile views, updates them in the loop, and credits rewards.
- New tests; no new dependencies.

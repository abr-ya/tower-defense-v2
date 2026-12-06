# Proposal

## Why

Waves currently repeat forever, castle lives can reach zero without a defeat state, and there is no way back to a fresh match. The MVP needs a real end: victory after the final wave, defeat when the castle falls, and a restart that clears the world so the full loop can be replayed without reloading the page.

## What Changes

- Define a final MVP wave count and make wave completion transition to victory instead of idle on that wave.
- Detect zero castle lives and transition to defeat; outcome transitions stop simulation updates.
- Add a minimal victory/defeat overlay with a Restart control.
- Add a restart flow that resets the store, wave runtime, active enemies, projectiles, towers, combat cooldowns, placement mode, ghost, and views.
- Add an enemy-runtime reset, a tower-view clear operation, and disable Start wave outside the idle phase.
- Add unit tests for outcome helpers, enemy reset, tower-view clear, HUD end-state behavior, and overlay copy.
- No twelve-wave schedule, score screen, persistence, pause, or audio.

## Capabilities

### New Capabilities

- `match-end`: final-wave victory, zero-life defeat, end overlays, simulation freeze, and restart/reset of the match world.

### Modified Capabilities

- `wave-lifecycle`: wave completion transitions to victory on the final wave and to idle otherwise.
- `hud`: Start wave is available only while the match is idle, not after victory or defeat.

## Impact

- New `src/game/matchOutcome.ts`, `src/ui/matchOverlay.ts`, and tests.
- `src/game/waves.ts` gains the final wave count; `src/game/enemies.ts` gains reset; `src/render/towerView.ts` gains clear.
- `src/ui/hudView.ts`, `src/main.ts`, and `src/style.css` gain outcome/restart wiring.
- TD-107 acceptance will verify the complete loop.

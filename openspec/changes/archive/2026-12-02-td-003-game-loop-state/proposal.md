# Proposal

## Why

TD-002 renders a static scene only when the window resizes. Gameplay needs a continuous loop that advances simulation time and then renders, with a frame-rate-independent update, plus a single authoritative game state that later map, enemy, tower, wave, and HUD work can read and reset.

## What Changes

- Add a simulation loop that requests animation frames, computes a delta from a monotonic clock, clamps that delta, calls `update(deltaSeconds)`, and calls `render()` separately.
- Add loop lifecycle controls (`start`, `stop`) with no duplicate frame requests and safe teardown on hot reload.
- Introduce `GameState` with phase, castle lives, money, and wave number.
- Provide `createGameState()` for initial values and `resetGameState(state)` that restores those values in place so existing subscribers keep the same reference.
- Wire the loop in `src/main.ts` so the viewport renders every frame instead of only on resize.
- Keep the simulation free of Three.js, DOM, browser storage, and audio imports.
- Add unit tests for delta clamping, frame-rate independence, loop start/stop idempotence, and state reset.
- No map, enemies, towers, projectiles, waves, economy rules, HUD, or input are added.

## Capabilities

### New Capabilities

- `game-loop`: animation-frame-driven simulation loop with a clamped delta, separated update and render steps, and start/stop lifecycle.
- `game-state`: authoritative match state shell with phase, castle lives, money, wave number, initial values, and reset behavior.

### Modified Capabilities

None.

## Impact

- New `src/game/state.ts` and `src/game/loop.ts` modules plus colocated Vitest tests.
- `src/main.ts` starts the loop, calls `viewport.render()`, and stops the loop on teardown.
- `viewport.render()` already exists and is reused unchanged.
- No new dependencies and no changes to the rendering spec.
- `docs/PROJECT.md` stage table is currently out of sync with `docs/BACKLOG.md` (Stage 0 says "Not started"); fix that documentation drift in this change.

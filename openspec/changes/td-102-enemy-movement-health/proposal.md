# Proposal

## Why

The project has a waypoint map and a running frame loop, but no runtime enemy to make the MVP road playable. TD-102 adds one basic enemy that moves, displays health, and can leak through the goal, providing the target for TD-103/104 and a way to verify route gameplay before tower combat is implemented.

## What Changes

- Add a small simulation-owned enemy runtime for one basic enemy type: spawn, route progress, speed, health, damage/death, and exactly-once goal leaks that remove one castle life.
- Render enemies through the existing visual registry with an enemy-specific visual contract; rotate the model along its route and show a world-space health bar attached above it.
- Add development-only controls to spawn one enemy or a pair for manual testing, without introducing wave scheduling.
- Add unit tests for route progress, direction, health/death, and leak handling, plus a manual gameplay-camera check.
- Keep simulation modules free of Three.js, DOM, browser APIs, persistence, and audio.

## Capabilities

### New Capabilities

- `enemy-runtime`: defines the basic enemy lifecycle, waypoint movement, health and leak behavior, plus its rendered representation and health indicator.

### Modified Capabilities

- `hud`: add development-only controls for spawning one or two test enemies.

## Impact

- Simulation: new enemy runtime module(s), game-state integration for castle lives, and update integration in `src/main.ts`.
- Rendering: enemy visual contract/factory, a basic placeholder enemy visual, and a world-space health bar.
- UI: dev-only spawn controls in the HUD; no wave scheduling or player-facing production debug UI.
- Tests: simulation unit tests and focused render/HUD tests as needed; update the existing HUD contract tests.
- Documentation: add the TD-102 manual check to `docs/VERIFICATION-BACKLOG.md` when implementation reaches verification.
- No new dependencies, enemy roster, tower combat, rewards, or wave-system behavior.

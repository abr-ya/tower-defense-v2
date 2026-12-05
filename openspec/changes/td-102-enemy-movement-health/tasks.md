# Tasks

## 1. Enemy simulation

- [ ] 1.1 Add the basic enemy runtime with typed provisional health/speed, spawn (one and pair with route offsets), stable IDs, active snapshots, and delta-based route progress using `sampleRoute`; test start position, speed, route corners, endpoint clamping, and equal elapsed-time progress across frame intervals.
- [ ] 1.2 Add damage and terminal outcomes: nonlethal damage updates health; lethal damage removes once without a leak; reaching route length removes once and reports one leak; subsequent damage/updates are no-ops; test each path including repeated terminal calls.
- [ ] 1.3 Integrate leak events with the game-state store so each leak removes exactly one castle life, clamped at zero, without changing phase or wave number; test store updates and exactly-once behavior.

## 2. Enemy visual and health bar

- [ ] 2.1 Add the render-side `EnemyVisual` contract, a procedural `enemy.orc` placeholder registered through the starter visual registry, and a health-bar attachment point; verify it fits the enemy footprint and registry instances dispose independently with focused tests.
- [ ] 2.2 Add an enemy view that maps active snapshots to visuals, places and rotates them from route samples, displays a camera-facing health bar at the visual attachment using the health ratio, and disposes removed instances; test facing, health updates, and death/leak cleanup.

## 3. Development controls and integration

- [ ] 3.1 Extend the HUD with accessible, development-only controls for spawning one enemy or a pair and callbacks that do not start a wave; test both callbacks, visibility/absence by environment, and production markup behavior.
- [ ] 3.2 Wire the enemy runtime and view into `src/main.ts` and the game-loop update order (simulation before render sync), connect the debug controls to `PROTOTYPE_MAP.routes[0]`, and dispose the view on HMR; verify the app builds and hot reload leaves one viewport/HUD/enemy view.

## 4. Verification

- [ ] 4.1 Run `npm run check` and `openspec validate td-102-enemy-movement-health --strict`; verify every command succeeds.
- [ ] 4.2 Run the manual gameplay-camera check: spawn one and two enemies, confirm route adherence and facing at corners, readable health bar and damage response, lethal removal without life loss, and one-life loss/removal on leak; confirm no console errors and record as VB-023 in `docs/VERIFICATION-BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `enemy-runtime` capability and `hud` delta, archive the change, and commit the resulting specifications and backlog updates separately.
- Update `docs/BACKLOG.md` and `docs/PROJECT.md` only after tests and the manual smoke check are confirmed.

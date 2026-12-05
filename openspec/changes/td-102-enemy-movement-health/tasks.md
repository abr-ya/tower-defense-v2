# Tasks

## 1. Enemy simulation

- [ ] 1.1 Add the basic enemy runtime with typed provisional health/speed, spawn (one and pair with clamped route offsets), stable IDs, active snapshots containing progress/position/direction/health, and delta-based route progress using `sampleRoute`; test start position, speed, route corners, endpoint clamping, short-route pair offset, and equal elapsed-time progress across frame intervals.
- [ ] 1.2 Add damage and terminal outcomes: nonlethal damage updates health; lethal damage removes once without a leak; reaching route length removes once and reports one leak; subsequent damage/updates are no-ops; test each path including repeated terminal calls.
- [ ] 1.3 Integrate leak events with the game-state store so each leak removes exactly one castle life, clamped at zero, without changing phase or wave number; test store updates and exactly-once behavior.

## 2. Enemy visual and health bar

- [ ] 2.1 Extend `VisualInstance` with optional named attachments, add the render-side enemy visual contract, register a procedural `enemy.orc` placeholder through the starter registry, and expose a `healthBar` attachment; verify the body fits the enemy footprint without the bar, the attachment resolves without a name lookup, and registry instances dispose independently.
- [ ] 2.2 Add an enemy view that maps active snapshots to visuals, positions and rotates them from snapshot position/direction, owns a separate camera-facing health bar anchored at the visual attachment using the health ratio, and disposes removed instances; test facing, health updates, billboarding, and death/leak cleanup.
- [ ] 2.3 Expose the `PerspectiveCamera` from `Viewport` and pass it to the enemy view; update the viewport test to assert the camera is available without changing scene/render behavior.

## 3. Development controls and integration

- [ ] 3.1 Extend the HUD with accessible, development-only controls for spawning one enemy, spawning a pair, and damaging every active enemy by 25, with callbacks that do not start a wave; test all callbacks, visibility/absence by the explicit development flag, and production DOM behavior.
- [ ] 3.2 Wire the enemy runtime, enemy view, and viewport camera into `src/main.ts` and the game-loop update order (simulation before render sync), connect the debug controls to `PROTOTYPE_MAP.routes[0]`, and dispose the view on HMR; verify the app builds and hot reload leaves one viewport/HUD/enemy view.

## 4. Verification

- [ ] 4.1 Run `npm run check` and `openspec validate td-102-enemy-movement-health --strict`; verify every command succeeds.
- [ ] 4.2 Run the manual gameplay-camera check: spawn one and two enemies, confirm route adherence and facing at corners, readable camera-facing health bar, `Damage 25` updates and lethal removal without life loss, and one-life loss/removal on leak; confirm no console errors and record as VB-023 in `docs/VERIFICATION-BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `enemy-runtime` capability and `hud` delta, archive the change, and commit the resulting specifications and backlog updates separately.
- Update `docs/BACKLOG.md` and `docs/PROJECT.md` only after tests and the manual smoke check are confirmed.

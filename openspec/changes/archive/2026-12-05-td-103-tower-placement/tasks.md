# Tasks

## 1. Tower content and placement rules

- [x] 1.1 Add `src/content/towers.ts` with the `TowerDefinition` and the archer definition; add `src/game/towerPlacement.ts` with the tower type, placement result, occupancy/money checks, unique ids, tower list, and reset; verify `npm run typecheck` passes.
- [x] 1.2 Add `src/game/towerPlacement.test.ts` covering success, occupied rejection, insufficient funds, unique ids, reset, exact cost reporting, and positive archer stats; verify `npm run test` passes.

## 2. Tower visual and view

- [x] 2.1 Add `src/render/visuals/towers.ts` with the `tower.archer` watchtower visual, register it in the starter registry, and confirm the visual lab lists it; verify `npm run typecheck`, `npm run lint`, and the registry tests pass.
- [x] 2.2 Add `src/render/towerView.ts` that creates, positions, and disposes tower visuals through the registry; add `src/render/towerView.test.ts` covering add and dispose; verify `npm run test` passes.

## 3. Pad picking

- [x] 3.1 Group pad body and rim objects in `src/render/mapView.ts`, attach `padId` data, expose `padObjects`, and extend the map-view test; verify `npm run test` passes.
- [x] 3.2 Add `src/input/padPicker.ts` with primary-button raycasting, ancestor pad-id lookup, miss reporting, Escape cancellation, and disposal; add `src/input/padPicker.test.ts` for `findPadId`; verify `npm run typecheck`, `npm run lint`, and `npm run test` pass.

## 4. HUD and styling

- [x] 4.1 Add the build control, `onBuildTower`, cost label, `setPlacementMode`, actions row, and active state to `src/ui/hud.ts` and `src/style.css`; verify `npm run typecheck` and `npm run lint` pass.

## 5. Integration

- [x] 5.1 Wire the placement system, tower view, pad picker, build control, status messages, cost deduction, cancellation, and teardown order in `src/main.ts`; verify `npm run dev` shows a buildable archer tower.
- [x] 5.2 Confirm the visual lab lists `tower.archer` and the game map still renders without console errors.

## 6. Verification and documentation

- [x] 6.1 Run `npm run check` and `openspec validate td-103-tower-placement --strict`; verify every command succeeds.
- [x] 6.2 Check success, occupied pad, insufficient funds, build-button cancel, Escape, and background cancel in the browser; record the result as `VB-015`.
- [x] 6.3 Update the README status to point at TD-104; verify it matches the next item in `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in reviewable stages and keep every commit buildable.
- After implementation, sync the `tower-placement` and `hud` specs, archive the change, and commit the specs and backlog updates separately.
- Mark TD-103 done in `docs/BACKLOG.md` only after the checks and the manual browser check are confirmed.

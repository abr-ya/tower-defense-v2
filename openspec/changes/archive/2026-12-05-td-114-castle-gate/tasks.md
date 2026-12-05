# Tasks

## 1. Gate placement and structure

- [x] 1.1 Add banner and flame colors to `src/render/visuals/kit.ts` and create `src/render/castleGate.ts` with route-based placement, orientation, platform, and steps; verify `npm run typecheck` passes.
- [x] 1.2 Add the towers, gate wall, decorative arch, wooden doors, side walls, and crenellations using shared geometry; verify `npm run typecheck` passes.
- [x] 1.3 Add the blue banners with gold trim and the emissive-only torches, plus full resource disposal; verify `npm run typecheck` passes.

## 2. Integration and tests

- [x] 2.1 Integrate the gate into `src/render/mapView.ts` and extend `src/render/mapView.test.ts` to assert the gate group is present and disposed; verify `npm run test` passes.
- [x] 2.2 Add `src/render/castleGate.test.ts` covering goal placement, approach orientation, goal-ring clearance, torch materials, no added lights, finite geometry, and disposal; verify `npm run test` passes.

## 3. Verification and documentation

- [x] 3.1 Run `npm run check` and `openspec validate td-114-castle-gate --strict`; verify every command succeeds.
- [x] 3.2 Open the game at the gameplay camera and confirm the gate reads as the route destination, the goal ring and road endpoint stay visible, and there are no console errors or frame-rate regression; record the result as VB-019 in `docs/VERIFICATION-BACKLOG.md`.
- [x] 3.3 Confirm no gameplay or map-data changes were made and update the README project status to the next unblocked backlog item.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `map-castle-gate` spec, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-114 done only after the checks and visual review are confirmed.

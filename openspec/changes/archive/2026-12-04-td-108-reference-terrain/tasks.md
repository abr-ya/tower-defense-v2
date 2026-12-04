# Tasks

## 1. Terrain geometry

- [x] 1.1 Add reference-derived grass, cliff, and moss colors to `src/render/visuals/kit.ts` and add `src/render/terrain.ts` with the island outline, meadow top, and two-band cliff skirt; verify `npm run typecheck` passes.
- [x] 1.2 Add shared-geometry ground patches and two low meadow terraces outside the route and pad clearance; verify `npm run typecheck` passes.
- [x] 1.3 Add an instanced cliff-rock mesh with deterministic perimeter transforms and terrain disposal; verify `npm run typecheck` passes.

## 2. Map integration and tests

- [x] 2.1 Integrate the terrain shell into `src/render/mapView.ts`, remove the flat base and ground planes, and keep the road, pads, spawn, and goal unchanged; verify the existing map view tests pass.
- [x] 2.2 Add `src/render/terrain.test.ts` covering terrain presence, instanced rock count, finite instance matrices, and resource disposal; verify `npm run test` passes.

## 3. Verification and documentation

- [x] 3.1 Run `npm run check` and `openspec validate td-108-reference-terrain --strict`; verify every command succeeds.
- [x] 3.2 Open the game at the gameplay camera and confirm the island silhouette, cliffs, ground variation, road, four pads, spawn, and goal are readable with no console errors; record the result in `docs/VERIFICATION-BACKLOG.md`.
- [x] 3.3 Confirm no river, bridge, castle, forest, or camp props were added and update the README project status to the next unblocked backlog item.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `map-terrain` spec, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-108 done only after the checks and visual review are confirmed.

# Tasks

## 1. River channel

- [x] 1.1 Add river and foam colors to `src/render/visuals/kit.ts` and create `src/render/water.ts` with the river config, convex clipping, land polygons, bank edges, water polygon, and downstream mouth edge; verify `npm run typecheck` passes.
- [x] 1.2 Update `src/render/terrain.ts` to build two meadow tops around the channel, extrude bank walls to the water level, keep the two-band outer skirt, and skip perimeter rocks near the river; verify the existing terrain tests pass after updating object names.

## 2. Water and bridge

- [x] 2.1 Add the water surface, bank foam bands, downstream waterfall, and scrolling foam strips to `src/render/water.ts`; verify `npm run typecheck` passes.
- [x] 2.2 Add the route-crossing lookup and the stone bridge with deck, planks, rails, posts, abutments, and shallow arch; verify `npm run typecheck` passes.
- [x] 2.3 Integrate the water feature into `src/render/mapView.ts`, add `MapView.update(deltaSeconds)`, call it from `src/main.ts`, and update the map view test; verify `npm run test` passes.

## 3. Tests and verification

- [x] 3.1 Add `src/render/water.test.ts` covering the channel polygons, finite water coordinates, bridge alignment with the route, bridge span, update movement, and resource disposal; verify `npm run test` passes.
- [x] 3.2 Run `npm run check` and `openspec validate td-113-water-bridge --strict`; verify every command succeeds.
- [x] 3.3 Open the game at the gameplay camera and confirm the river, waterfall, bridge, road, four pads, spawn, and goal are readable with no console errors or frame-rate regression; record the result as VB-018 in `docs/VERIFICATION-BACKLOG.md`.
- [x] 3.4 Confirm no gameplay or map-data changes were made and update the README project status to the next unblocked backlog item.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `map-water` spec, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-113 done only after the checks and visual review are confirmed.

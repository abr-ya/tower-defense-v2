# Tasks

## 1. Map data and route sampling

- [x] 1.1 Add `src/map/types.ts`, `src/map/route.ts`, and `src/map/prototypeMap.ts` with centered bounds, one route, spawn, goal, and four pads; verify `npm run typecheck` passes and no map file imports from `three` or `src/render`.
- [x] 1.2 Add `src/map/route.test.ts` covering length, start, mid-segment, corner, end, clamping, and zero-length segments; verify `npm run test` passes.
- [x] 1.3 Add `src/map/prototypeMap.test.ts` covering one route, four unique pads, spawn/goal endpoints, bounds containment, and pad spacing; verify `npm run test` passes.

## 2. Rendering

- [x] 2.1 Add `src/render/mapView.ts` that builds the playable ground, island base, road ribbon with edge, four pads with rims, and spawn/goal rings, and disposes its objects; verify `npm run typecheck` and `npm run lint` pass.
- [x] 2.2 Refactor `src/render/viewport.ts` to remove the placeholder ground and grid, expose the scene, accept map bounds, and fit the camera on creation and resize; verify `npm run typecheck` and `npm run lint` pass.
- [x] 2.3 Add `src/render/mapView.test.ts` covering ribbon vertex count, finite coordinates, and geometry disposal; verify `npm run test` passes.

## 3. Integration

- [x] 3.1 Compose the viewport, map view, HUD, and loop in `src/main.ts`, disposing map view before viewport; verify `npm run dev` shows the road, four pads, spawn, and goal.
- [x] 3.2 Resize the window and trigger a hot reload; verify the map stays framed, no console errors appear, and only one map view is present.

## 4. Verification and documentation

- [x] 4.1 Run `npm run check` and `openspec validate td-101-single-road-map --strict`; verify every command succeeds.
- [x] 4.2 Capture the map at 1440×900 and 900×600, confirm the road follows the waypoints and all four pads are visible, and record the result as `VB-014` in `docs/VERIFICATION-BACKLOG.md`.
- [x] 4.3 Update the README status to point at TD-108; verify it matches the next item in `docs/BACKLOG.md`.

## 5. Review follow-up

- [x] 5.1 Move p3, p4, and p5 off the lane; keep p1; verify every pad keeps at least 0.5 units of grass between its rim and the sand road.
- [x] 5.2 Add `roadWidth` to `MapDefinition`, expose `distanceToRoute` in `src/map/route.ts`, and read the road width from the map in the renderer.
- [x] 5.3 Add a map test that fails when a pad covers the road, and cover `distanceToRoute` in the route tests.
- [x] 5.4 Sync `design.md` with the shipped waypoints, pad positions, road width, and camera margin.
- [x] 5.5 Re-run the manual browser check on the new layout and record the result as `VB-014`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in reviewable stages and keep every commit buildable.
- After implementation, sync the `map` spec, archive the change, and commit the specs and backlog updates separately.
- Mark TD-101 done in `docs/BACKLOG.md` only after the checks and the manual smoke check are confirmed.

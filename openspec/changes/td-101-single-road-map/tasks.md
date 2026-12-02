# Tasks

## 1. Map data and route sampling

- [ ] 1.1 Add `src/map/types.ts`, `src/map/route.ts`, and `src/map/prototypeMap.ts` with centered bounds, one route, spawn, goal, and four pads; verify `npm run typecheck` passes and no map file imports from `three` or `src/render`.
- [ ] 1.2 Add `src/map/route.test.ts` covering length, start, mid-segment, corner, end, clamping, and zero-length segments; verify `npm run test` passes.
- [ ] 1.3 Add `src/map/prototypeMap.test.ts` covering one route, four unique pads, spawn/goal endpoints, bounds containment, and pad spacing; verify `npm run test` passes.

## 2. Rendering

- [ ] 2.1 Add `src/render/mapView.ts` that builds the playable ground, island base, road ribbon with edge, four pads with rims, and spawn/goal rings, and disposes its objects; verify `npm run typecheck` and `npm run lint` pass.
- [ ] 2.2 Refactor `src/render/viewport.ts` to remove the placeholder ground and grid, expose the scene, accept map bounds, and fit the camera on creation and resize; verify `npm run typecheck` and `npm run lint` pass.
- [ ] 2.3 Add `src/render/mapView.test.ts` covering ribbon vertex count, finite coordinates, and geometry disposal; verify `npm run test` passes.

## 3. Integration

- [ ] 3.1 Compose the viewport, map view, HUD, and loop in `src/main.ts`, disposing map view before viewport; verify `npm run dev` shows the road, four pads, spawn, and goal.
- [ ] 3.2 Resize the window and trigger a hot reload; verify the map stays framed, no console errors appear, and only one map view is present.

## 4. Verification and documentation

- [ ] 4.1 Run `npm run check` and `openspec validate td-101-single-road-map --strict`; verify every command succeeds.
- [ ] 4.2 Capture the map at 1440×900 and 900×600, confirm the road follows the waypoints and all four pads are visible, and record the result as `VB-014` in `docs/VERIFICATION-BACKLOG.md`.
- [ ] 4.3 Update the README status to point at TD-108; verify it matches the next item in `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in reviewable stages and keep every commit buildable.
- After implementation, sync the `map` spec, archive the change, and commit the specs and backlog updates separately.
- Mark TD-101 done in `docs/BACKLOG.md` only after the checks and the manual smoke check are confirmed.

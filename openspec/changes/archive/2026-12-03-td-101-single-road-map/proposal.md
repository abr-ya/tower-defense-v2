# Proposal

## Why

TD-002 left an empty lit ground plane and TD-003/TD-004 added a loop and HUD, but nothing defines the playable space. Enemy movement, tower placement, and all later map work need a map contract: a route that can be sampled, a spawn, a goal, and tower pads. TD-101 establishes that contract and renders the first readable road so the MVP has a visible battlefield.

## What Changes

- Add pure map types for bounds, waypoint routes, spawn, goal, and tower pads; no Three.js types in map data.
- Add one prototype map derived from the single-lane slice in `docs/map-ref-1.jpg`: centered 80×45 units, one winding route from the lower-right spawn to the castle-side goal, and four fixed pads.
- Add route length and distance-based sampling that returns a clamped position and travel direction.
- Render the ground, a road ribbon that follows the waypoints, four stone-rimmed pads, and spawn/goal markers from map data.
- Refactor the viewport so it owns the renderer, camera, and lights only; the map view owns the ground and road. Fit the camera to the map bounds and refit on resize.
- Add unit tests for route sampling and map invariants.
- No enemies, towers, projectiles, input handling, wave logic, bridge, river, castle, or reference dressing.

## Capabilities

### New Capabilities

- `map`: the map data contract, spawn and goal, waypoint route sampling, tower pad layout, and the rendered ground, road, pads, and endpoints.

### Modified Capabilities

None. The rendering capability still describes the scene camera and ground; the ground is now supplied by the map layer.

## Impact

- New modules under `src/map/` for types, route sampling, and the prototype map.
- New `src/render/mapView.ts`; `src/render/viewport.ts` loses the placeholder ground and grid and gains camera fitting from map bounds.
- `src/main.ts` composes the viewport, map view, HUD, and loop.
- New unit tests for route sampling and map data; no new dependencies.
- TD-108 will reuse the same map data for reference dressing.

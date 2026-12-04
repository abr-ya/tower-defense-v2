# Proposal

## Why

The playable map is still a flat rectangle. The reference slice calls for a raised meadow island with cliff edges, ground variation, and low terraces. TD-108 adds that static terrain shell before the river, bridge, castle, and forest dressing arrive.

## What Changes

- Add a terrain shell with an island meadow top, cliff skirt, low meadow terraces, and ground patches.
- Add instanced cliff rocks around the island edge for repeated detail.
- Replace the flat base and ground planes in the map view with the terrain shell while keeping the road, four pads, spawn, and goal unchanged.
- Use shared geometry and instancing for repeated terrain detail and dispose all terrain resources with the map view.
- Add tests for terrain presence, instancing, finite geometry, and disposal.
- Add no river, bridge, castle, forest, camp props, simulation changes, or gameplay rules.

## Capabilities

### New Capabilities

- `map-terrain`: the static island terrain shell, cliff edges, ground variation, and instanced cliff detail.

### Modified Capabilities

None.

## Impact

- New `src/render/terrain.ts` and terrain tests.
- Updates to `src/render/mapView.ts` and the shared visual palette.
- No changes to `MapDefinition`, routes, pads, spawn, goal, HUD, or simulation.
- No new dependencies.

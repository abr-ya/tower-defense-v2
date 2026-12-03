# Proposal

## Why

The visual kit can now create props, but there is no data contract for placing them. Adding decoration fields directly to `MapDefinition` would mix gameplay data with presentation dressing and make later map and visual work harder to evolve.

## What Changes

- Add a separate decoration layer bound to a map by `mapId`.
- Add typed anchors with `visualKey`, position, rotation, scale, and an optional seed.
- Add validation for map identity, known visual keys, finite transforms, positive scale, and positions inside map bounds.
- Add a prototype decoration layer with a few tree and rock anchors. They are data only; no rendering is added in this item.
- Add tests for the layer contract, validator failures, the prototype layer, and the no-Three.js boundary.
- Leave `MapDefinition` unchanged; it remains bounds, routes, pads, spawn, goal, and road width.

## Capabilities

### New Capabilities

- `map-decorations`: separate decoration anchors for a map, their validation, and the prototype layer contract.

### Modified Capabilities

None.

## Impact

- New modules under `src/map/` for decoration types, validation, and prototype data.
- New unit tests for the validator and prototype layer.
- No changes to rendering, simulation, game state, HUD, or `MapDefinition`.
- No new dependencies.

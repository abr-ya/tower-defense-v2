# Proposal

## Why

The meadow is still mostly empty grass, while the reference is framed by a dense pine forest and a small camp. TD-115 adds that environment dressing using the existing decoration layer and visual registry, so the map reads as a place rather than a test field.

## What Changes

- Add procedural prop visuals for `prop.tent`, `prop.fence`, `prop.cart`, `prop.lamp`, and `prop.ruin`; reuse `prop.tree` for pines and `prop.rock` for boulders.
- Add a populated decoration layer: pine clusters along the left and top edges, boulders near the forest, and a small camp with tents, fences, a cart, lamps, and a ruined arch.
- Render decoration anchors in the map view, using instanced meshes for repeated pines and rocks and the visual registry for unique camp props.
- Keep every anchor clear of the road, pads, spawn, goal, river, and castle gate.
- Add tests for visual footprints, anchor clearance, instancing, and disposal.
- Add no simulation, route, pad, or gameplay changes.

## Capabilities

### New Capabilities

- `map-props`: the forest and camp prop set, its decoration anchors, and the instanced map rendering.

### Modified Capabilities

None.

## Impact

- New `src/render/visuals/props.ts` and `src/render/decorationsView.ts`.
- Updates to `src/render/visuals/procedural.ts`, `src/map/prototypeDecorations.ts`, `src/render/mapView.ts`, `src/main.ts`, and their tests.
- New prop keys in the starter registry and the visual lab.
- No changes to `MapDefinition`, routes, pads, spawn, goal, HUD, or simulation.
- No new dependencies.

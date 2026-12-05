# Proposal

## Why

TD-108 gave the prototype map an island meadow, but the reference slice's lower-right river gorge, waterfall, and stone bridge are still missing. TD-113 adds that water feature so the route visibly crosses a bridge before reaching the meadow.

## What Changes

- Add a visual river corridor across the lower-right meadow, with a carved channel, bank walls, water surface, and a waterfall at the downstream edge.
- Split the island terrain top around the channel and skip perimeter cliff rocks near the water.
- Add a stone bridge where the route crosses the river, with a deck, plank surface, side rails, posts, abutments, and a shallow arch.
- Add light foam detail and a slow waterfall foam animation driven by the frame delta.
- Keep the road, four pads, spawn, and goal readable and unobstructed.
- Add tests for channel geometry, bridge alignment, finite coordinates, and disposal.
- Add no gameplay rules, collision, pathing changes, second road, castle, or forest props.

## Capabilities

### New Capabilities

- `map-water`: the visual river channel, waterfall, foam, and stone bridge at the route crossing.

### Modified Capabilities

None.

## Impact

- New `src/render/water.ts` and `src/render/water.test.ts`.
- Updates to `src/render/terrain.ts`, `src/render/terrain.test.ts`, `src/render/mapView.ts`, `src/render/mapView.test.ts`, `src/main.ts`, and `src/render/visuals/kit.ts`.
- No changes to `MapDefinition`, routes, pads, spawn, goal, HUD, or simulation.
- No new dependencies.

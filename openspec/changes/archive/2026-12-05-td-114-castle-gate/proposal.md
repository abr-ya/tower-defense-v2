# Proposal

## Why

The route currently ends at a gold ring in open grass. The reference slice ends at a castle gate with stairs, towers, banners, and torches. TD-114 adds that visual destination so the goal reads as the place the road is defending.

## What Changes

- Add a castle gate landmark at the goal, placed from the goal and the final route segment.
- Add a low stone platform, four steps, two towers, a gate wall with an arched doorway, wooden doors, side walls, and crenellations.
- Add blue banners with gold trim and two emissive torches.
- Keep the goal marker and the road endpoint readable in front of the gate.
- Use shared geometry and materials for repeated blocks, crenellations, and steps, and dispose everything with the map view.
- Add tests for placement, orientation, emissive-only torches, finite geometry, and disposal.
- Add no castle system, victory state, gate health, collision, or other gameplay rules.

## Capabilities

### New Capabilities

- `map-castle-gate`: the visual castle gate landmark at the route goal.

### Modified Capabilities

None.

## Impact

- New `src/render/castleGate.ts` and `src/render/castleGate.test.ts`.
- Updates to `src/render/mapView.ts`, `src/render/mapView.test.ts`, and `src/render/visuals/kit.ts`.
- No changes to `MapDefinition`, routes, pads, spawn, goal, HUD, or simulation.
- No new dependencies and no dynamic lights.

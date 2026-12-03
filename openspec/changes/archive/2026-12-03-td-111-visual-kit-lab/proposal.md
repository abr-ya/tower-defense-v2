# Proposal

## Why

TD-110 provides a visual key registry, but its visuals still use ad-hoc colors, materials, and sizes, and there is no way to inspect every registered key outside the game scene. TD-111 standardizes the visual foundation before terrain, props, and tower visuals build on it.

## What Changes

- Add a shared palette and material recipes for matte, flat-shaded, and unlit visuals.
- Refactor the existing map and starter prop visuals to use the shared kit.
- Add a typed footprint table with radius or width, height range, pivot, and forward axis per content category.
- Add a key-to-footprint resolver for known props and future tower/enemy keys.
- Update the starter tree and rock to match their documented footprints.
- Add a dev-only visual lab page that renders every registered key on a 1-unit grid with a footprint ring, a scale reference, and a key/footprint table.
- Keep the lab on the same registry and factories as the game; do not link it from the normal game flow or include it in the production build.
- Add tests for the kit, footprints, visual bounds, and lab isolation from simulation state.

## Capabilities

### New Capabilities

- `visual-kit`: shared palette and material recipes, footprint conventions, and the dev-only visual lab.

### Modified Capabilities

None.

## Impact

- New modules under `src/render/visuals/` for the kit and footprints.
- Updates to `src/render/visuals/procedural.ts` and `src/render/mapView.ts`.
- New dev-only `lab.html` and `src/render/lab.ts`.
- New unit tests and a browser lab check.
- No changes to simulation, game state, map data contracts, or HUD.
- No new dependencies.

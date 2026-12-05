# Proposal

## Why

TD-102 made the enemy walk, take damage, and leak, and the map/pads/visual layer is ready, but the player still cannot build anything. The MVP needs the second success criterion: place an archer tower on a free pad, pay its cost, and see it on the map. TD-103 also has to establish the platform that TD-104 combat and the later tower shop build on.

## What Changes

- Add a minimal typed archer tower definition with cost, range, fire interval, damage, projectile speed, air targeting, and a visual key.
- Add a tower placement system that owns the built towers, assigns IDs, validates an empty pad and enough money, and returns success or a failure reason. It never mutates money; the caller applies the cost once.
- Add a procedural `tower.archer` visual (wooden watchtower) to the starter registry and visual lab.
- Add a tower view that creates, positions, and disposes placed tower visuals through the registry.
- Expose pad objects from the map view and add a pointer adapter that raycasts pads and reports the clicked pad or a miss.
- Add a HUD build control, placement-mode state, and status feedback for selection, success, occupied pads, insufficient funds, and cancellation.
- Wire the system in `main.ts` with Escape/background cancellation and correct teardown.
- Add unit tests for placement rules, content, pad lookup, and tower view lifecycle.
- No combat, targeting, projectiles, rewards, four-slot shop, tower selection panel, range ring, restart, or audio.

## Capabilities

### New Capabilities

- `tower-placement`: the archer tower definition, built-tower ownership, pad validation, cost and occupancy rules, pad picking, and the placed tower visual.

### Modified Capabilities

- `hud`: add a tower build control, placement-mode indication, and status feedback for placement outcomes.

## Impact

- New `src/content/towers.ts`, `src/game/towerPlacement.ts`, `src/render/visuals/towers.ts`, `src/render/towerView.ts`, and `src/input/padPicker.ts`.
- `src/render/mapView.ts` exposes pad objects; `src/ui/hud.ts` and `src/style.css` gain the build control and actions layout.
- `src/main.ts` composes placement, input, HUD, tower view, and teardown.
- New tests; no new dependencies.

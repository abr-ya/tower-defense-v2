# Proposal

## Why

The map view currently creates its meshes directly, and there is no stable way to resolve a content key to a visual. Before adding props, terrain, towers, and enemies, the render layer needs one registry contract: a typed key, a factory, a visible fallback for unknown keys, and a mandatory disposal path. Without it, every visual feature would invent its own lookup and fallback, and later model swaps would risk touching gameplay code.

## What Changes

- Add `src/render/visuals/types.ts` with the visual key, instance, factory, and registry contracts.
- Add `src/render/visuals/registry.ts` with registration, lookup, key enumeration, duplicate-key rejection, and a visible fallback for unknown keys.
- Add a small procedural starter set (`prop.tree`, `prop.rock`) and a fallback visual to prove the path end to end.
- Add unit tests for registration, independent instances, unknown-key fallback, key listing, and disposal.
- Keep the registry render-only: no simulation, content, or map module imports it or Three.js.
- No palette, material kit, visual lab, decoration layer, or in-game prop placement; those are TD-111, TD-112, and later items.

## Capabilities

### New Capabilities

- `visual-registry`: the render-side visual key registry, factories, fallback behavior, key enumeration, and disposal contract.

### Modified Capabilities

None.

## Impact

- New modules under `src/render/visuals/` and colocated tests.
- No changes to gameplay, map data, HUD, or the loop.
- No new dependencies.
- TD-111 and TD-112 build on this registry; TD-108 and later content consume it.

# Proposal

## Why

TD-608 will introduce the first real Blender → GLB asset pipeline, but the project has not measured what that pipeline costs or how it compares with the current procedural Three.js visuals. TD-600 runs a small, time-boxed boulder spike first, so TD-608 can be scoped with real numbers instead of assumptions.

## What Changes

- Model one small boulder in Blender through MCP to the existing `prop.rock` footprint: radius 1.1, height 1.35, base at ground, flat shaded, Stone `#8A7A66`.
- Export `rock_lowpoly.glb` as a research artifact.
- Add a dev-only comparison in `lab.html`: the existing procedural `prop.rock` alongside the loaded GLB on the same grid, with footprint rings, size, triangle count, and load time.
- Record the exact steps, wall-clock timings, asset metrics, visual observations, and a go/no-go recommendation for TD-608.
- Keep the model out of the game registry, game scene, simulation, and production build.
- Add no dependency: `GLTFLoader` is part of the installed `three` package.

## Capabilities

### New Capabilities

- `asset-research-preview`: a dev-only lab preview that compares a research GLB against its procedural counterpart.

### Modified Capabilities

None.

## Impact

- New research asset under `src/render/visuals/research/`.
- Updates to `src/render/lab.ts`, `lab.html`, and possibly lab styles.
- New research note in `docs/`.
- No changes to `MapDefinition`, routes, pads, spawn, goal, game scene, HUD, simulation, or build inputs.
- No new dependencies.

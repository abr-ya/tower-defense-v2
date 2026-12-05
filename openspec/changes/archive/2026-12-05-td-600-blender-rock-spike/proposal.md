# Proposal

## Why

TD-608 will introduce the first real Blender → GLB asset pipeline, but the project has not measured what that pipeline costs or how it compares with the current procedural Three.js visuals. TD-600 runs a small, time-boxed boulder spike first, so TD-608 can be scoped with real numbers instead of assumptions.

## What Changes

- Model a small boulder in Blender through MCP to the existing `prop.rock` footprint: radius 1.1, height 1.35, base at ground, flat shaded, Stone `#8A7A66`.
- Add an organic A variant from a duplicate of the base, with displacement and decimation, without changing the base.
- Export separate `rock_lowpoly.glb` and `rock_organic.glb` research artifacts and preserve the Blender source for later treatment passes.
- Add a dev-only comparison in `lab.html`: the existing procedural `prop.rock` alongside the loaded variants on the same grid, with footprint rings, size, triangle counts, and load times.
- Record the exact steps, wall-clock timings, asset metrics, visual observations, variant options, and a go/no-go recommendation for TD-608.
- Keep the models out of the game registry, game scene, simulation, and production build.
- Add no dependency: `GLTFLoader` is part of the installed `three` package.

## Capabilities

### New Capabilities

- `asset-research-preview`: a dev-only lab preview that compares a research GLB against its procedural counterpart.

### Modified Capabilities

None.

## Impact

- New research assets under `src/render/visuals/research/`, including the base GLB, the A variant GLB, and the preserved Blender source.
- Updates to `src/render/lab.ts`, `lab.html`, and lab styles.
- New research notes in `docs/`.
- No changes to `MapDefinition`, routes, pads, spawn, goal, game scene, HUD, simulation, or build inputs.
- No new dependencies.

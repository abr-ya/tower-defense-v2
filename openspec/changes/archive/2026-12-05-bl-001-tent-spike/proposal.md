# Proposal

## Why

TD-115 shipped the camp with procedural placeholder props capped at 60 triangles, and a tent is exactly the kind of draped, hand-authored silhouette that kit cannot reach. Before TD-608 proves the GLB pipeline for towers, the parallel asset lab track (`BL-xxx`) accumulates prop research assets and the experience of making them. The tent is the base iteration: it establishes the prop-asset conventions that the later cart and ruin spikes follow.

## What Changes

- Model the camp tent in Blender through MCP within the generic prop footprint (base center, base at `y = 0`, +Z forward, fits radius 1.2 / height ≤ 2.0) and export `tent_base.glb` into `src/render/visuals/research/`.
- Preserve a compressed `.blend` source; the base variant stays immutable after approval.
- Add a dev-only lab row that loads the GLB beside the procedural `prop.tent` on the same grid with a footprint ring, and extend the lab info panel with the tent metrics.
- Record the prop-asset conventions (naming, footprint contract, shared palette) in `docs/BLENDER-ASSETS.md` and a dated research note under `docs/research/blender/`.
- Make no game registry, scene, simulation, or build changes and add no new dependencies.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `asset-research-preview`: broaden the lab preview from the rock comparison to research object previews — the lab SHALL display Blender prop research assets, starting with the tent, beside their procedural counterparts within the generic prop footprint contract. A small research-object preview config is enough; no generic multi-object lab framework is implied.

## Impact

- `src/render/lab.ts`: a small research-object preview config, a new tent entry, and one research table; dev-only, not part of the game page or `dist`.
- New dev-only assets: `src/render/visuals/research/tent_base.glb` and the `tent_variants_source.blend` source.
- `docs/BLENDER-ASSETS.md`: new conventions section, object index rows, and the metrics record; `docs/research/blender/`: dated research report.
- Verification: `npm run check` plus the manual lab check recorded in `docs/VERIFICATION-BACKLOG.md`; no gameplay, map, or unit-test changes expected.

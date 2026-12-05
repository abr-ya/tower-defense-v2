# Tasks

## 1. Prop asset conventions

- [ ] 1.1 Add the "Prop asset conventions" section to `docs/BLENDER-ASSETS.md`: object naming (`tent_base`, `cart_base`, `ruin_base`), the generic prop footprint contract (base center, `y = 0`, `+Z`, radius 1.2, height 2.0), the shared prop palette with hex values, the per-variant GLB and source-chain policy, the procedural (≤ 60) versus research GLB (100–200) triangle budgets, and the research note requirement; verify the section matches the existing guide structure and the `BL-xxx` track is linked in Related items.

## 2. Blender tent asset

- [ ] 2.1 Check the Blender MCP addon status, model the low-poly tent (ridge and end poles, draped flat-shaded cloth, entrance flap, ground stakes) within the generic prop footprint, apply transforms, and verify bounds fit radius 1.2 / height 2.0; verify with a Blender-side bounds readout and a short material-shading preview render.
- [ ] 2.2 Export `tent_base.glb` with Y-up conversion and selected objects only into `src/render/visuals/research/`, save the compressed `tent_variants_source.blend`, and verify both files exist with the documented naming and the export settings are recorded.

## 3. Lab integration

- [ ] 3.1 Add the small research-object preview config to `src/render/lab.ts`: register the tent GLB at local `(3, -6)` beside the procedural `prop.tent`, keep rock variants at `(-3, 6)` and `(3, 6)`, render one research table grouped by object, load with `GLTFLoader`, align the base with `Box3`, add a footprint ring, register loaded resources for disposal, and show tent metrics (vertices, triangles, GLB size, load time); verify the dev lab page loads without console errors.
- [ ] 3.2 Record vertices, triangles, GLB size, bounds, load time, and visual notes in the `docs/BLENDER-ASSETS.md` object index and a dated research note under `docs/research/blender/`; verify the rows follow the metrics template and the measured bounds come from the imported `Box3`.

## 4. Verification and documentation

- [ ] 4.1 Run `npm run check` and `openspec validate bl-001-tent-spike --strict`; verify every command succeeds.
- [ ] 4.2 Confirm the manual lab check: the GLB tent and the procedural tent are comparable at the same grid scale with rings, the imported `Box3` fits radius 1.2 / height 2.0, the stakes stay inside the ring, the game page is unchanged, and `dist` contains no lab page or research asset; record the result as VB-022 in `docs/VERIFICATION-BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, update the `asset-research-preview` Purpose in `openspec/specs/asset-research-preview/spec.md` to cover research object previews, sync and archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark BL-001 done only after the checks and the manual lab check are confirmed.

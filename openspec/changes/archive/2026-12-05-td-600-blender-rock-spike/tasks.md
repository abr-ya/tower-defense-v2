# Tasks

## 1. Blender rock

- [x] 1.1 Build the boulder in Blender through MCP with the documented footprint, Stone material, flat shading, base at the origin, and Y-up GLB export to `src/render/visuals/research/rock_lowpoly.glb`; record in-Blender timings, vertices, triangles, and file size.
- [x] 1.2 Confirm the exported GLB contains only the rock and loads with the expected scale and base.
- [x] 1.3 Create organic variant A from a duplicate of the base, normalize its bounds, export a separate `rock_organic.glb`, and preserve both objects in `rock_variants_source.blend` without changing the base.

## 2. Lab comparison

- [x] 2.1 Add the research GLB import, `GLTFLoader` loading, base alignment, cyan footprint ring, error path, and disposal to `src/render/lab.ts`; verify `npm run typecheck` passes.
- [x] 2.2 Add the comparison heading and metrics table to the lab info panel, comparing the procedural `prop.rock` with the Blender variants; verify the lab renders them.
- [x] 2.3 Make the lab info panel collapsible so it can be hidden to inspect the objects, with the toggle state readable and the lab still usable.
- [x] 2.4 Display the base and organic variant side by side with distinct rings and per-variant metrics.

## 3. Research and verification

- [x] 3.1 Write `docs/research/blender/rock-2026-12-05.md` with exact steps, wall-clock timings, triangle counts, GLB size, load time, visual observations, treatment options, and a go/no-go recommendation for TD-608.
- [x] 3.2 Run `npm run check` and `openspec validate td-600-blender-rock-spike --strict`; verify every command succeeds.
- [x] 3.3 Open `/lab.html` and confirm the procedural rock and Blender variants are visible at the same scale with rings and metrics, no console errors, and the game page unchanged; record the check in `docs/VERIFICATION-BACKLOG.md`.
- [x] 3.4 Verify `dist` contains no lab page or research GLB, and that no game registry, map, scene, or gameplay files changed.
- [x] 3.5 Create `docs/BLENDER-ASSETS.md` as the living Blender asset guide and object index, and link the merged rock report from it.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `asset-research-preview` spec, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-600 done only after the lab check and research note are confirmed.

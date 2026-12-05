# Tasks

## 1. Blender rock

- [ ] 1.1 Build the boulder in Blender through MCP with the documented footprint, Stone material, flat shading, base at the origin, and Y-up GLB export to `src/render/visuals/research/rock_lowpoly.glb`; record in-Blender timings, vertices, triangles, and file size.
- [ ] 1.2 Confirm the exported GLB contains only the rock and loads with the expected scale and base.

## 2. Lab comparison

- [ ] 2.1 Add the research GLB import, `GLTFLoader` loading, base alignment, cyan footprint ring, error path, and disposal to `src/render/lab.ts`; verify `npm run typecheck` passes.
- [ ] 2.2 Add the comparison heading and metrics table to the lab info panel, comparing the procedural `prop.rock` with the Blender GLB; verify the lab renders both.

## 3. Research and verification

- [ ] 3.1 Write `docs/2026-12-05-blender-rock-spike.md` with exact steps, wall-clock timings, triangle counts, GLB size, load time, visual observations, and a go/no-go recommendation for TD-608.
- [ ] 3.2 Run `npm run check` and `openspec validate td-600-blender-rock-spike --strict`; verify every command succeeds.
- [ ] 3.3 Open `/lab.html` and confirm both rocks are visible at the same scale with rings and metrics, no console errors, and the game page unchanged; record the check in `docs/VERIFICATION-BACKLOG.md`.
- [ ] 3.4 Verify `dist` contains no lab page or research GLB, and that no game registry, map, scene, or gameplay files changed.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `asset-research-preview` spec, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-600 done only after the lab check and research note are confirmed.

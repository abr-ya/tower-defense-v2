# Blender MCP session note — 2026-12-03

Scratch note, not an OpenSpec artifact. Safe to delete. No game code, assets, or dependencies were added to the project.

## What we did

- Confirmed Blender MCP availability: Blender 5.3, addon protocol 17, up to date. No premium libraries, generators, or media features are enabled.
- Read the visual project docs: `PROJECT.md`, `ARCHITECTURE.md`, `BACKLOG.md`, `MAP-REFERENCE.md`, `plan-visual-content.md`, `VISUAL-ARCHITECTURE.md`.
- Confirmed the current backlog focus is **TD-108**. MVP visuals are procedural Three.js. The Blender → GLB pipeline is post-MVP and requires a separate approved item (**TD-608**).
- Built a Blender-only alternative boulder for the `prop.rock` key used by the visual lab:
  - 14 vertices / 24 triangles, flat shaded, one Stone material (`#8A7A66`, roughness 1).
  - Footprint radius 1.1, height 1.35, bottom at `z = 0`, +Z forward.
  - Scene includes a 1-unit checker ground and a gold ring at `r = 1.2` as a footprint reference.
- Removed the earlier arbitrary crystal-island demo. Blender was left with the boulder scene.
- Repository: no files changed, no commits, no new dependencies.

## What we were going to render

- A preview of the boulder from the scene camera.
- Then a more complex object: the archer watchtower (`tower.archer`) reference for TD-103 and a future TD-608 swap:
  - timber legs, open platform, ladder, blue conical roof, flag;
  - base radius ≤ 2.4, height 6–8, +Z, origin at the base;
  - ≤ 300 triangles, flat-shaded project palette.
- The TD-108 terrain-shell concept was discussed but deferred.

## Problem hit

- `look` at 900×900, 64 samples, EEVEE did not return within 180 seconds.
- Blender executes commands one at a time on its main thread, so the follow-up `get_scene_info` / `get_addon_status` calls were interrupted while the render was presumably still running.
- The build itself succeeded (printed 24 triangles, engine `BLENDER_EEVEE`). This looks like render latency / main-thread lock, not corrupted scene data.

## Start here tomorrow

1. In Blender, press `Esc` if a render is still running, then ping `get_addon_status` and `get_scene_info`.
2. Re-render cheaply: 512–640 px, 16–32 samples, no ray tracing. Check the silhouette with `look` using `shading: "material"` first, then render one final frame.
3. Review the boulder against the lab contract: silhouette, inside the `r = 1.2` ring, height 1–2, ≤ 60 triangles, one Stone material, flat shading.
4. Decide whether it stays a Blender-only reference or becomes part of a future asset-pipeline proposal (TD-608). Do not modify `src/render/visuals/procedural.ts` or add GLB assets without an approved OpenSpec change.
5. The next scheduled backlog item remains **TD-108** in `docs/BACKLOG.md`.

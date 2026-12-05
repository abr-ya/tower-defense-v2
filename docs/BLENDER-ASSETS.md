# Blender Assets

Status: living guide for Blender-authored assets. It records the workflow, conventions, and object inventory. Research reports live under [`research/blender/`](research/blender/).

The MVP uses procedural Three.js visuals. Blender assets are research-only until TD-608 proves the loader, fallback, and scale/muzzle contracts.

## When to use Blender

Use Blender when the asset needs:

- a unique silhouette or hand-authored detail that is awkward to express procedurally;
- a muzzle, attachment point, or animation contract that must be authored precisely;
- a textured or sculpted look that the procedural kit cannot reach.

Use procedural Three.js when the asset is a simple primitive, repeated many times, or must stay cheap and synchronous.

## Folder and naming

```text
src/render/visuals/research/
  rock_lowpoly.glb          base research asset
  rock_organic.glb          variant A
  rock_variants_source.blend
```

Rules:

- One GLB per treatment; never overwrite the base.
- Keep a compressed `.blend` source for the current variant chain.
- Prefix research assets with the object name and suffix variants with the treatment: `rock_base`, `rock_organic`, `rock_organic_moss`.
- Research assets are imported only by dev-only lab code, never by the game composition.

## Variant policy

- Base asset stays immutable after its first approved export.
- Each treatment is a separate GLB built from the previous source.
- The source `.blend` contains the current variant chain so a later treatment can continue without rebuilding earlier stages.
- Lab entries for all variants stay visible side by side.

## Export settings

- Format: GLB.
- Y-up conversion enabled.
- Export selected object only; no cameras, lights, or unrelated scene content.
- Apply rotation and scale before export.
- Origin at the base center, base at `y = 0`, forward `+Z`.
- Flat shading for the current low-poly style.
- Keep the documented footprint: rock radius 1.1–1.2, height 1.35; tree height 5–9; tower radius 2.4.

## Lab-only vs shipping

- Lab preview is dev-only and must not appear in `dist`.
- Shipping requires the TD-608 loader/factory/fallback path and an approved dependency.
- The game registry, map data, and simulation stay free of Three.js and Blender imports outside `src/render/`.

## Metrics template

Record for every object and variant:

| Metric | Value |
| --- | --- |
| Blender script time | |
| Vertices | |
| Triangles | |
| GLB size | |
| Bounds (X × Y × Z) | |
| Lab load time | |
| Material / texture | |
| Visual notes | |

## Practical notes

- Blender runs commands on its main thread. A long render can block follow-up MCP calls.
- The first session hit a `look` timeout at 900×900 / 64 EEVEE samples (180 s). Use 512–640 px and 16–32 samples, and check `shading: "material"` before a final render.
- The addon protocol can lag the server. Check `get_addon_status` and update with `uvx mcp-for-blender install-addon` before a long session.
- Preview renders and lab checks are not part of the game build; keep lab assets out of `dist`.

## Planned objects

### Archer tower

Reference for TD-103 and the TD-608 swap proof:

- timber legs, open platform, ladder, blue conical roof, flag;
- base radius ≤ 2.4, height 6–8, origin at the base, forward `+Z`;
- ≤ 300 triangles, flat-shaded project palette;
- the muzzle and aim contract must match the procedural tower before the swap.

## Object index

| Object | Variants | Status | Source | Report |
| --- | --- | --- | --- | --- |
| Rock | base, A organic | Lab comparison | `rock_variants_source.blend` | [`rock-2026-12-05.md`](research/blender/rock-2026-12-05.md) |
| Rock | C moss/weathering | Planned separate iteration | same source | [`rock-2026-12-05.md`](research/blender/rock-2026-12-05.md) |
| Tree | — | Planned, procedural first | — | — |
| Archer tower | — | TD-608 swap proof | — | — |

## Research iterations

- **Rock base + A** — complete in TD-600; base and A are separate GLBs with a preserved source.
- **Rock C** — planned as a separate research iteration, not part of TD-600: duplicate A, add moss/weathering through vertex colors or a second material, export `rock_organic_moss.glb`, keep base and A unchanged, and add a new lab row. Agent-assisted estimate: 5–15 minutes; human estimate: 30–60 minutes. No new capability; the lab preview capability already covers it.
- **Archer tower** — TD-608, with loader, fallback, muzzle, aim, scale, and footprint proof.

## Workflow checklist

1. Confirm the footprint, pivot, forward axis, and material palette.
2. Create or duplicate the object in Blender; keep the base untouched.
3. Apply transforms and align the base to `y = 0`.
4. Export selected GLB with Y-up and no cameras/lights.
5. Save the compressed `.blend` source.
6. Add the variant to the dev-only lab with a ring and metrics row.
7. Record timings, counts, size, load time, and visual notes in a dated report.
8. Verify `npm run check`, the lab check, and that `dist` has no lab or research asset.
9. Update this index and the report link.

## Related items

- TD-600: Blender rock spike and lab preview.
- TD-608: GLB asset pipeline and swapability proof.
- TD-606: final art and environment polish.
- BL-001..BL-003: parallel asset lab track for the camp props (tent, cart, ruin), defined in `docs/BACKLOG.md`.

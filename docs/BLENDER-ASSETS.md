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
  tent_base.glb             BL-001 base research asset
  tent_variants_source.blend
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
- Keep the documented footprint: rock radius 1.1–1.2, height 1.35; prop radius 1.2, height 2.0; tree height 5–9; tower radius 2.4.

## Prop asset conventions

These are the shared rules for BL-001 and later camp prop spikes:

- Object names: `tent_base`, later `cart_base`, `ruin_base`; source files keep the chain: `tent_variants_source.blend`.
- Generic prop footprint: origin at the base center, base at `y = 0`, forward `+Z`, extents within radius 1.2 and height 2.0.
- Bounds are measured from the imported `Box3`; ground stakes and poles must stay inside the radius ring even when the cloth is narrower.
- Shared prop tones: canvas `#C9B79A`, canvas shade `#8A4A3A`, wood `#7A4A2C`, stakes `#5A3620`.
- Triangle budgets: procedural props ≤ 60; research GLB props 100–200.
- Every base GLB is immutable and gets a lab row with a footprint ring and metrics.
- Every spike records a dated report under `docs/research/blender/`.

## Session safety

- Save and export the GLB before any optional preview render.
- Treat the Three.js lab as the primary visual preview; avoid long `look` renders for research assets.
- If a preview is unavoidable: 512–640 px, 16–32 samples, `shading: "material"`, and make it the last MCP step.
- One short operation per MCP call: model, print metrics, export, save. Do not combine export and render.
- Check the addon status before a session. If Blender stops responding for more than two minutes, keep the saved `.blend`, restart Blender, and restart the MCP server; do not wait on a stuck render.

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
| Tent | base | Lab comparison | `tent_variants_source.blend` | [`tent-2026-12-05.md`](research/blender/tent-2026-12-05.md) |
| Tree | — | Planned, procedural first | — | — |
| Archer tower | — | TD-608 swap proof | — | — |

## Latest metrics

| Object | Variant | Triangles | GLB | Bounds (X × Y × Z) | Lab load | Report |
| --- | --- | --- | --- | --- | --- | --- |
| Rock | base | 20 | 3.2 KB | 1.88 × 1.35 × 1.80 | 90 ms | [`rock`](research/blender/rock-2026-12-05.md) |
| Rock | A organic | 168 | 16.7 KB | 1.88 × 1.35 × 1.80 | 281 ms | [`rock`](research/blender/rock-2026-12-05.md) |
| Tent | base | 127 | 12.3 KB | 2.20 × 1.56 × 1.60 | 89 ms | [`tent`](research/blender/tent-2026-12-05.md) |

## Research iterations

- **Rock base + A** — complete in TD-600; base and A are separate GLBs with a preserved source.
- **Rock C** — planned as a separate research iteration, not part of TD-600: duplicate A, add moss/weathering through vertex colors or a second material, export `rock_organic_moss.glb`, keep base and A unchanged, and add a new lab row. Agent-assisted estimate: 5–15 minutes; human estimate: 30–60 minutes. No new capability; the lab preview capability already covers it.
- **Tent base** — complete in BL-001; 127 triangles, 12.3 KB, fits radius 1.1 / height 1.56, lab load 89 ms. It establishes the prop-asset conventions for BL-002/BL-003.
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

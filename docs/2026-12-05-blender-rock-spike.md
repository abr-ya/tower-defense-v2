# Blender vs Procedural Rock Spike — 2026-12-05

Status: research note for TD-600. The comparison is dev-only; the rock is not wired into the game registry, game scene, simulation, or production build.

## Question

How much time and effort does a Blender → GLB asset take compared with the existing procedural Three.js visual, and should the project adopt the pipeline before TD-608?

## Scope

- One small boulder authored in Blender 5.3 through the MCP connection.
- Same role, footprint, and scale as `prop.rock`: radius 1.1–1.2, height 1.35, base at ground, Stone `#8A7A66`.
- Side-by-side comparison in `/lab.html` against the existing procedural `prop.rock`.
- Metrics for authoring, export, loading, geometry, and visual result.
- No game integration, no new dependency, no shipping asset.

## Steps and timings

| Step | Result | Time |
| --- | --- | --- |
| Check Blender addon | Blender 5.3, addon 2.1, protocol 17 (server expects 18), telemetry off | < 1 s |
| Clear scene and create ico-sphere boulder | 12 vertices, 20 triangles, flat shaded | included below |
| Scale, rotate, apply, base at z = 0 | 1.88 × 1.81 × 1.35 world units | included below |
| Stone material | Principled, `#8A7A66`, roughness 1, metallic 0 | included below |
| Export selected GLB | 3,216 bytes, Y-up, no cameras/lights | 0.057 s export |
| Whole Blender script | Modeling + material + export | **0.658 s** |
| Lab integration | GLTFLoader, placement, ring, metrics table | ~1 minute |
| End-to-end after planning commit | Blender + lab edit + screenshot | **~1.7 minutes** |

The end-to-end time is agent-assisted and excludes the earlier OpenSpec planning package. It shows the mechanics are fast; it does not represent a hand-authored production asset.

## Metrics

| Metric | Three.js procedural | Blender GLB |
| --- | --- | --- |
| Triangles | 20 | 20 |
| Vertices | 12 | 12 |
| Size (X × Y × Z) | 1.70 × 1.28 × 1.70 | 1.88 × 1.35 × 1.80 |
| Load | Synchronous factory | 94 ms in the headless lab |
| Asset size | 0 bytes (code) | 3,216 bytes GLB |
| Material | Shared flat stone | Principled stone, roughness 1 |
| Source | `src/render/visuals/procedural.ts` | Blender scene + GLB export |

The procedural rock is the existing registry visual, not a new matching model. Both use the same 1.2 footprint ring and are compared at the same grid scale.

## Visual observations

- The Blender rock reads slightly taller and rounder because it uses the documented 1.35 height and a 17° rotation; the procedural rock is flattened to about 1.28.
- Both are convincingly low-poly at gameplay scale. The Blender model does not add visual value on a rock of this size.
- The Blender GLB sits correctly on the ground after base alignment; no scale or pivot correction was needed beyond `Box3.min.y`.
- The procedural version is visually consistent with the shared kit and needs no asset loading.

## What this proves

- A small Blender model can be authored, exported, loaded, placed, and disposed quickly.
- GLB loading is fast enough for a small prop in the dev lab.
- The real cost is not modeling: it is the loader path, asset conventions, fallback, licensing, and long-term maintenance.
- A rock does not justify the pipeline. The value appears on unique or complex assets: castle parts, towers with muzzle contracts, characters, hand-painted details, or models that are impractical to express procedurally.

## Risks and follow-ups

- The Blender addon protocol is 17 while the server expects 18. Run `uvx mcp-for-blender install-addon`, then restart or re-enable the addon before TD-608.
- GLB loading is asynchronous; the game needs a loading state and a procedural fallback. TD-608 already requires both.
- The lab asset is imported only by `lab.ts`, and `dist` contains no lab page or GLB. Keep it that way for the spike.
- The comparison does not test animation, rigging, textures, LODs, muzzle points, or aim direction.

## Recommendation

**No-go for shipping Blender assets in the MVP.** Keep procedural Three.js visuals for TD-115 and the P0 core. Keep the lab comparison as a development aid and reference.

**Proceed with TD-608 as planned.** The decisive test is the archer tower: loader, fallback, muzzle point, aim direction, scale, and footprint must match the procedural tower. If that proof passes and the visual gain is real, adopt the pipeline for later content. If it fails, the project loses little.

The research rock remains at `src/render/visuals/research/rock_lowpoly.glb` and is visible only in `/lab.html`.

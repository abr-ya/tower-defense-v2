# Design

## Context

TD-600 established the Blender-to-GLB research loop (MCP modeling, dev-only lab preview, metrics, dated report) for the rock. TD-115 shipped the procedural camp, including a ≤ 60-triangle placeholder `prop.tent` in the generic prop footprint (radius 1.2, height 1–2, base center, +Z forward). BL-001 is the first item of the parallel asset lab track: a hand-authored tent, plus the prop-asset conventions the later cart and ruin spikes reuse. See proposal.md for motivation and the spec delta for the behavioral contract.

## Goals / Non-Goals

**Goals:**

- A low-poly tent with a silhouette the procedural kit cannot reach: draped cloth over a ridge pole, a readable entrance, ground stakes.
- The prop-asset conventions written down once in `docs/BLENDER-ASSETS.md` so BL-002/BL-003 are pattern repeats.
- A lab row comparing the GLB tent with the procedural `prop.tent` on the same grid and ring, with metrics in the info panel.
- Full adherence to the existing research-asset rules: base immutable, compressed `.blend` source, dev-only scope.

**Non-Goals:**

- Any change to the game registry, map, simulation, gameplay page, or `dist`.
- Replacing the procedural `prop.tent` — that swap remains TD-608 territory.
- Textures, skeletal animation, or normal-mapped fabric; flat-shaded low poly only.
- Variants beyond the base treatment; later treatments are separate iterations.
- A generic multi-object lab framework; the lab stays a simple research page (no speculative refactor of `lab.ts`).

## Decisions

### Tent modeling approach

Model through Blender MCP following `docs/BLENDER-ASSETS.md` practical notes: short previews at 512–640 px and 16–32 EEVEE samples, `shading: "material"` for the final render, and an addon status check before the session.

The tent is built from:

- a ridge pole and two end poles (thin cylinders);
- a draped cloth: a subdivided low-poly plane pulled over the ridge, with a few vertices displaced to suggest sag, flat-shaded;
- an entrance flap and 2–3 ground stakes for readability at gameplay-camera distance.

Triangle budget target: 100–200 triangles. This keeps the asset consistent with the low-poly rock style and cheap to load; the 60-triangle cap applies to procedural props, not research GLBs. Colors come from the project palette (stone/canvas tones already used by the kit) with flat shading; the exact hex values are recorded in the conventions section as part of this change.

Alternative considered: a simple two-plane A-frame, which would be quicker but would not demonstrate anything the procedural kit cannot already do.

### Footprint contract

The tent fits the generic prop footprint: origin at the base center, base at `y = 0`, forward `+Z`, extents within radius 1.2 and height 2.0. Transforms are applied before export, Y-up conversion enabled, selected objects only, no cameras or lights.

Bounds are measured from the imported geometry with a `Box3`, not from a hardcoded size. Ground stakes must stay inside the radius 1.2 ring even when the cloth is narrower. If the draped shape cannot fit the contract, the research note records the failure and the footprint implication instead of silently rescaling it in the lab.

### Naming and source handling

- `src/render/visuals/research/tent_base.glb` — the base treatment, immutable after approval.
- `src/render/visuals/research/tent_variants_source.blend` — compressed source holding the variant chain, mirroring `rock_variants_source.blend`.

### Lab integration

Add a small research-object preview config inside `src/render/lab.ts`; do not build a generic multi-object framework. Each entry names the object, its procedural key, and one or more GLB variants with a label, URL, grid position, and ring colour. One research table groups the rows by object and shows triangles, bounds, size, and load time.

Placement with the current seven-key registry grid:

- rock variants stay at the existing front positions `(-3, 6)` and `(3, 6)`;
- the tent GLB goes at `(3, -6)`, next to the procedural `prop.tent` at `(6, -6)`; the procedural tent is visible when the info panel is collapsed;
- all positions are in the existing lab group's local coordinates, so the current `x = -3` group offset still applies.

The tent row follows the existing rock row pattern: import by URL, load with `GLTFLoader`, align the base with `Box3`, add a cyan footprint ring, register resources for disposal, and update the metrics row. No restructuring of the lab page beyond this small config.

### Conventions section

`docs/BLENDER-ASSETS.md` gains a "Prop asset conventions" section covering: object names and treatments (`tent_base`, later `cart_base`, `ruin_base`), the generic prop footprint contract, the shared prop palette with hex values, the per-variant GLB and source-chain policy, the procedural versus research triangle budgets (≤ 60 procedural, 100–200 research GLB), and the research note requirement. The object index and the research iterations list are updated in the same change.

## Risks / Trade-offs

- **Blender session hangs or times out** → use the documented preview sizes and sample counts, check `get_addon_status` first, and time-box the session; an unfinished spike is a valid outcome with recorded learnings.
- **Tent silhouette fails the footprint** → verify bounds after import and rescale in Blender, not in the lab; if the draped shape cannot fit radius 1.2 / height 2.0, record the failure and the footprint implication for the camp layout.
- **MCP main-thread blocking** → avoid long renders between MCP calls; do modeling and cheap previews first, final render last.
- **Lab page gets crowded** → add only the tent row and keep metrics in the collapsible info panel; the tent preview sits in the free cell beside the procedural tent.
- **The small config turns into a framework** → keep it to object/variant entries and one table; BL-002/BL-003 should only add entries, not new lab architecture.
- **Disposal leaks** → register every loaded GLB resource with the existing disposables list.

## Migration Plan

Fully additive: a new GLB, a new `.blend`, one lab row, and documentation. Rollback is removing the lab entry and the new research files. No data migration, no game-path changes.

## Open Questions

None.

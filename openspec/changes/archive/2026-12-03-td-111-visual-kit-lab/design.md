# Design

## Context

See `proposal.md` for motivation. TD-110 provides `src/render/visuals/registry.ts`, `types.ts`, and two starter procedural props. `src/render/mapView.ts` still creates materials and colors inline. The visual content plan already defines the palette, footprints, and lab rules; this change implements them.

## Goals / Non-Goals

**Goals:**

- One palette and one small material-recipe set for all procedural visuals and map surfaces.
- One typed footprint table with a key resolver.
- Starter tree and rock that fit their documented bounds.
- A dev-only lab that renders and lists every registered key.
- Tests for the kit, footprints, bounds, and lab isolation.

**Non-Goals:**

- New visual keys, terrain, water, castle, forest, or decoration anchors (TD-108, TD-112–TD-115).
- Tower or enemy category visuals (TD-102/TD-103).
- Shared-material instancing or draw-call optimization beyond the palette/material recipes.
- Player-facing menus or production access to the lab.

## Decisions

### Palette plus material recipes, not shared material instances

`kit.ts` exposes named palette colors and factory functions for matte, flat-shaded, and unlit materials. Each visual still creates its own material instance from a recipe, so the existing `dispose()` contract remains correct: disposing one visual cannot dispose a material used by another. Shared material instances would require a separate lifetime and teardown path before there is a performance need. The palette keeps the set small and consistent.

### Footprints as typed data mirrored from the content plan

`footprints.ts` defines a `VisualFootprint` record for road, pad, tower, enemy, tree, rock, prop, and grass. `getFootprintForVisualKey` resolves exact starter keys first and then falls back to category prefixes (`tower.`, `enemy.`, `prop.`). The values mirror `docs/plan-visual-content.md`; a test checks the ranges and the starter visuals' actual bounds. This keeps the table inspectable by the lab and by future content validation.

### Update the map and starter props to the kit

`mapView.ts` keeps its geometry but takes colors and material recipes from `kit.ts`; spawn and goal rings use the unlit recipe. The starter tree grows to a 5–9 unit height and a 2-unit canopy radius; the starter rock sits within a 1–2 unit height and 1.2-unit radius. Both keep their base at ground level. Visual appearance stays close to the current placeholder look.

### Lab as a separate dev-only HTML entry

Add `lab.html` with its own canvas and a DOM info panel, plus `src/render/lab.ts`. Vite serves the page in development but the production build keeps `index.html` as its only entry, so `lab.html` is not copied to `dist`. The page is not linked from `index.html`. The lab uses `createViewport` for the scene foundation and `createStarterVisualRegistry` for content, so there is no second visual render path.

### Lab layout and readout

Place registered keys on a 1-unit `GridHelper` in a centered grid, with a footprint ring at each cell and a 1-unit scale pole at the origin. A DOM table lists key, category, footprint radius or width, height range, pivot, and forward axis. The 3D scene shows silhouette and scale; the table makes the written convention visible without needing 3D text.

### Lab disposal and isolation

Track every visual, ring, pole, and grid resource created by the lab and dispose them on HMR teardown before disposing the viewport. A source test asserts that `src/render/lab.ts` does not import `src/game`, `src/map`, or `src/ui`.

## Risks / Trade-offs

- **Per-instance materials still cost draw resources** → the kit limits recipes and colors; shared material instances remain a later optimization.
- **Footprint data can drift from the content plan** → one typed table, an explicit resolver, and bounds tests for starter visuals.
- **The lab can look different from the game camera** → the lab is for silhouette/pivot/scale review; the game screenshot remains the final readability check.
- **`lab.html` could leak into the production build** → keep the default Vite single-entry build and verify `dist/lab.html` is absent.
- **Lab-only objects can leak on HMR** → centralize lab disposal and verify a reload leaves one canvas and no console errors.

## Migration Plan

No data migration. Palette and footprint modules are additive; map and starter visuals are refactored in place. To roll back, restore the previous inline materials and remove the lab entry.

## Open Questions

None.

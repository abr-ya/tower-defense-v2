# Design

## Context

See `proposal.md` for motivation and `specs/map-terrain/spec.md` for the behavior contract. `src/render/mapView.ts` currently draws a flat base plane, a flat ground plane, the road, pads, and endpoint markers. TD-108 replaces only the flat ground with a static island terrain shell; the road, pads, markers, map data, and simulation stay unchanged.

## Goals / Non-Goals

**Goals:**

- An island meadow top with cliff sides around the playable bounds.
- Ground patches and two low meadow terraces outside the route and pad clearance.
- Instanced cliff rocks around the island edge.
- Shared geometry and reliable disposal.
- Keep the road, four pads, spawn, and goal visible and unobstructed.

**Non-Goals:**

- River, waterfall, bridge, castle gate, stairs, forest, or camp props (TD-113–TD-115).
- Gameplay terrain, collision, pathing, elevation changes, or camera changes.
- Textures, external models, or Blender/GLB assets.
- Changes to `MapDefinition`, routes, pads, spawn, goal, HUD, or simulation.

## Decisions

### Island outline and cliff skirt

Build a chamfered octagon from the map bounds plus a small margin, so the road, pads, spawn, and goal stay well inside the silhouette. The top is a `ShapeGeometry` at `y = 0`; the cliff is a custom quad skirt from the same outline down to `y = -2.4`. A second darker lower band gives the cliff depth without textures. The bottom stays open because the gameplay camera never sees it.

### Shared and instanced detail

Ground patches share one low-poly circle geometry and two grass materials. The two low terraces share one eight-sided cylinder geometry with a cliff side and grass top. Cliff rocks use one `InstancedMesh` with an icosahedron geometry, deterministic transforms, and a shared cliff material. This keeps draw calls and geometry duplication low while satisfying the reference's repeated rock detail.

### Deterministic placement

Rock transforms, patch scales, and terrace positions are fixed or derived from a small deterministic hash. No `Math.random` is used, so screenshots and tests are repeatable. Rocks stay on the island perimeter, and terraces sit in far corners away from the route and pads.

### Integrate through the map view

`createMapView` creates the terrain shell and adds its group under the existing map group, then disposes it with the map. The flat base and ground planes are removed. Road, pads, and markers keep their current geometry and heights: road at `0.02`, pads at `0.06`, markers at `0.03`, all above the terrain top at `0`.

### Extend the shared palette

Add reference-derived grass, cliff, and moss colors to `kit.ts`. Terrain materials still come from the shared matte and flat-shaded recipes, so the visual kit remains the single source of colors and material behavior.

## Risks / Trade-offs

- **The island silhouette could clip the camera framing** → use a small margin outside the map bounds and verify the gameplay screenshot; the camera already frames the bounds with margin.
- **Cliff rocks could overlap the spawn or goal** → keep rocks on the perimeter and verify the screenshot; the route endpoints sit several units inside the edge.
- **Ground patches could z-fight with the road** → patches sit at `0.015`, below the road at `0.02` and pads at `0.06`.
- **Instanced resources can leak** → track the instanced mesh, geometry, and material in the terrain disposal path and test disposal.
- **The shell can look flat without textures** → use two cliff bands, grass variation, and instanced rocks; keep the scope procedural.

## Migration Plan

No data migration. The terrain shell is additive to the map view and replaces two flat planes. To roll back, restore the previous base and ground planes and remove the terrain module.

## Open Questions

None.

# Design

## Context

TD-112 added a decoration layer with three anchors, but nothing renders it yet. The meadow edges are empty, while the reference frames the play area with dense pines, boulders, and a small camp. TD-115 adds the prop content, the anchors, and the map-view renderer. The simulation and `MapDefinition` stay untouched.

## Goals / Non-Goals

**Goals:**

- Procedural pines, boulders, tents, fences, carts, lamps, and ruined arches with distinct silhouettes.
- A populated decoration layer that frames the meadow without hiding the road, pads, spawn, goal, river, or castle gate.
- Instanced pines and boulders; registry-resolved unique camp props.
- Shared materials, low triangle counts, and disposal with the map view.
- Tests for prop footprints, anchors, instancing, and teardown.

**Non-Goals:**

- Collision, pathing, slow zones, or any gameplay rule.
- Changing routes, pads, spawn, goal, `MapDefinition`, HUD, or simulation.
- New dependencies, textures, GLB assets, or the Blender pipeline.
- The second lane, castle system, or full terrain heightfield.
- Final art polish; this is a readable placeholder layer.

## Decisions

### Prop factories and shared parts

Add `src/render/visuals/props.ts` with:

- `createPineParts()`: a pre-translated trunk cylinder and canopy cone, both within the 2.0 footprint and 5–9 height range.
- `createRockParts()`: the existing flattened icosahedron, 20 triangles.
- Factories for `prop.tent`, `prop.fence`, `prop.cart`, `prop.lamp`, and `prop.ruin`, each built from the shared kit and kept at or below 60 triangles.

`src/render/visuals/procedural.ts` imports the factories, registers the new keys, and keeps the starter registry as the single place where prop keys resolve. `STARTER_VISUAL_KEYS` becomes: tree, rock, tent, fence, cart, lamp, ruin.

All new props use the generic `prop` footprint: radius 1.2, height 1–2, base center, +Z forward. The tent, cart, fence, lamp, and ruin are sized to fit that contract so the existing footprint tests keep working.

### Decoration layout

Populate `PROTOTYPE_DECORATIONS` with roughly:

- 28–32 pines in clusters along the left and top edges;
- 5–7 boulders near the forest and cliff edges;
- 2 tents, 3 fence segments, 1 cart, 2 lamps, and 1 ruined arch in a small camp on the lower-left meadow.

Anchors carry position, rotation, scale, and a deterministic seed where useful. They are placed by hand and validated against clearances rather than generated at runtime.

Clearance rules:

- route distance ≥ 3.5 units (road half-width plus prop radius);
- pad distance ≥ 2.4 + 1.2 + 0.4;
- spawn and goal distance ≥ 3.0;
- outside the river band plus a margin and outside the castle gate footprint.

The map layer stays plain TypeScript; the render-side test can use the water and gate helpers for the river/gate checks.

### Instanced decoration renderer

Add `src/render/decorationsView.ts`:

- Partition anchors by `visualKey`.
- Build one `InstancedMesh` for pine trunks, one for pine canopies, and one for rocks. Each instance receives the anchor position, Y rotation, and scale through a dummy `Object3D`.
- Resolve all other keys through the registry, set the transform on the visual root, and add it to the decoration group.
- Track instanced geometries/materials and registered visual instances for disposal.

The renderer does not know gameplay; it only consumes the decoration layer and the registry.

### Map view integration

`createMapView(scene, map, decorations?)` accepts an optional decoration layer, creates the decoration view when present, adds its group to the map group, and disposes it with the map. `src/main.ts` passes `PROTOTYPE_DECORATIONS`; tests can pass the prototype layer or omit it.

### Budgets and readability

- Prop triangle budget: ≤ 60 each.
- Instanced pines: 2 draw calls; rocks: 1 draw call.
- Camp props: a handful of registry visuals with shared kit materials.
- Props stay outside the play surface and keep a silhouette contrast against the grass.

## Risks / Trade-offs

- **Anchors may overlap the road or pads** → clearance test plus gameplay-camera screenshot; adjust positions rather than shrinking the play area.
- **Instancing transforms may put props below or above the ground** → build parts with their base at `y = 0` and compose matrices from the ground up; verify the screenshot.
- **Refactoring tree/rock factories may break the lab or footprint tests** → keep the keys and dimensions stable and update tests only for the expanded key list.
- **Many camp meshes may increase draw calls** → use shared geometries/materials and keep the camp count small; measure the frame rate.
- **Props may hide the castle gate or river mouth** → keep the camp on the lower-left and the forest on the left/top edges; verify the screenshot.
- **Generic prop footprint is tight for tents/carts** → size the visuals within radius 1.2 and height 2.0; the existing footprint test enforces it.

## Migration Plan

No data migration. The new keys and renderer are additive. To roll back, remove the decoration view, the new anchors, and the new prop registrations.

## Open Questions

None.

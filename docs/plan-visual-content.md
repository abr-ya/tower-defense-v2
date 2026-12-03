# Visual Content Plan (Post-MVP Roadmap)

**Status:** planning document only. This is not an approved implementation commitment and does not change the backlog order.
**Date:** 2026-12-03
**Scope:** map props, enemies, towers, projectiles, and visual effects.

## Purpose

Describe how visual content is authored for the MVP, how later visual upgrades can replace it without changing simulation rules, and which improvement paths are available after the MVP.

The backlog remains the source of truth for *when* work happens. This document explains *how* the visual layer is meant to evolve.

## Principles

1. **Working mechanics before visual polish.** The MVP proves movement, placement, combat, waves, and economy with simple geometry.
2. **The simulation never imports Three.js.** Enemy, tower, projectile, wave, and economy logic stay plain TypeScript.
3. **Content is data.** Stats and visual identity live in typed definitions, not in scattered conditionals.
4. **Visuals are adapters.** Meshes, materials, animations, and effects observe simulation state and events; they never decide gameplay outcomes.
5. **Placeholders are expected.** A placeholder is acceptable while the mechanic is being proven; readability is not.
6. **No external asset pipeline for the MVP.** Blender and GLB assets are a post-MVP option, not a prerequisite.

## Current baseline

- TD-101 renders the prototype map with procedural Three.js geometry: ground, road ribbon, four pads, spawn and goal rings.
- The HUD is DOM/CSS and reads the game-state store.
- There is no visual registry, no asset loader, and no Blender pipeline yet.
- `visualKey` is part of the planned enemy and tower data contracts, but it is not implemented as a renderer lookup.
- Map data currently contains bounds, routes, spawn, goal, pads, and road width. Decoration anchors do not exist yet; TD-108 is the planned place to add them.

## MVP content approach

### Authoring

- Build map ground, road, pads, markers, and props from **procedural primitives** in `src/render/`.
- Build enemies and towers from simple shapes (boxes, cylinders, cones, spheres) sized to their gameplay footprint.
- Use shared geometry, materials, and instancing for repeated props.
- Use flat colors and a small palette derived from `docs/MAP-REFERENCE.md`; textures are optional and not required for the MVP.
- Keep the map composition data-driven: routes, pads, and prop anchors are data; the renderer chooses how to draw them.

### Identity and data

- Enemy and tower definitions carry a `visualKey` such as `enemy.orc` or `tower.archer`.
- Map props carry a `kind` or `visualKey` plus position, rotation, scale, and an optional seed.
- Simulation code reads stats and gameplay fields only; it never reads a mesh, material, or asset path.
- Renderer code resolves keys to visuals. A missing key falls back to a clearly visible placeholder rather than failing silently.

### Gameplay footprint

Each visual has a footprint that must match its gameplay contract:

- enemy body width and height, but not its collision or route progress;
- tower base radius, but not its range or targeting;
- pad radius, but not placement validity;
- prop footprint, but not walkable area or tower pads.

The footprint is a visual convention backed by data or shared constants. Changing a model must not change range, speed, health, cost, damage, or placement rules.

## Separation contract

```
simulation (plain TS)
    -> state snapshot / gameplay events
    -> visual adapters (Three.js)
         -> visual registry -> procedural factory or GLB instance
content definitions (stats + visualKey)
map data (routes, pads, prop anchors)
```

Proposed interfaces for the render layer (not implemented yet):

```ts
type VisualKey = string;

interface VisualInstance {
  object: THREE.Object3D;
  update?(state: VisualState, deltaSeconds: number): void;
  dispose(): void;
}

interface VisualFactory {
  create(key: VisualKey, options?: VisualOptions): VisualInstance;
}

interface PropAnchor {
  key: VisualKey;
  position: { x: number; z: number };
  rotationY?: number;
  scale?: number;
  seed?: number;
}
```

Rules:

- The simulation, content definitions, and map data contain no Three.js types.
- The registry lives in `src/render/` and is the only place that maps keys to models.
- Views receive state snapshots or events; they do not mutate simulation state.
- Disposal is part of the contract: every view releases geometry, materials, textures, and listeners.
- A visual swap changes the factory behind a key, not the simulation call site.

## How post-MVP upgrades avoid breaking mechanics

1. **Stable keys.** `enemy.orc`, `tower.archer`, `prop.tent` remain the contract. The implementation behind a key can change from a cone to a GLB model.
2. **One adapter boundary.** Simulation and content never import render modules. Visual changes cannot reach combat or economy code.
3. **Footprint conventions.** Model scale, pivot, and orientation are fixed per content category. A new model that does not match the footprint is rejected in review or content validation.
4. **Fallback visuals.** Missing or broken assets render a placeholder, so gameplay remains testable.
5. **Simulation tests are visual-agnostic.** Path progress, targeting, damage, rewards, leaks, and waves are tested without a renderer. A visual swap must not require changing those tests.
6. **Visual smoke checks.** Each visual change is checked in the browser for silhouette, readability, scale, animation timing, and frame rate.
7. **Version keys only when the gameplay silhouette changes.** If a new model needs a different footprint, treat it as a content change, not a silent asset swap.

## Post-MVP improvement paths

| Path | What changes | Why it is safe | Prerequisite |
| --- | --- | --- | --- |
| Procedural polish | Better primitives, materials, color variation, instancing, shadows | Same keys and footprints | TD-108, TD-404 |
| External models | Blender → GLB → loader; scale, pivot, and orientation conventions | Registry swaps the factory behind a key | New asset-pipeline backlog item |
| Animation | Walk, attack, death, recoil, gate feedback via animation mixers | Views read gameplay events; simulation unchanged | TD-603 |
| Visual effects | Projectile trails, impacts, ice, fire, smoke, pooled effects | Effects subscribe to combat events | TD-602, TD-504 |
| Environment art | Forest, cliffs, river, bridge, castle, props | Map anchors and decoration data stay separate from routes/pads | TD-404, TD-606 |
| Lighting and atmosphere | Day/sunset/night, torches, local lights | Lighting adapter reads phase; no combat rules | TD-501–TD-505 |
| Audio polish | Distinct cues, ambience, music | Audio is event-driven and cannot influence simulation | TD-601 |
| UI polish | HUD, overlays, tower panel, settings | UI reads state and dispatches actions | TD-604 |

### Blender and GLB path

Blender is an authoring tool, not a runtime dependency. If the project adopts it later:

- export GLB, not `.blend`, as the runtime asset;
- fix scale, pivot, forward axis, and material conventions per category;
- use `GLTFLoader` and, if needed, mesh compression;
- keep a procedural fallback for missing assets;
- track source files, licenses, and versioning;
- add an asset-pipeline backlog item before introducing the dependency.

Do not start the pipeline until the MVP loop is accepted and the required silhouettes are stable.

## Mapping to the backlog

| Backlog item | Visual content role |
| --- | --- |
| TD-101 | Procedural ground, road, pads, spawn/goal |
| TD-108 | Procedural reference dressing: bridge, gate, river, cliffs, forest, camp props |
| TD-103 | Procedural archer tower and placement feedback |
| TD-201–TD-204 | Enemy definitions and placeholder enemy visuals |
| TD-302–TD-305 | Four tower silhouettes and distinct tower identities |
| TD-404 | Environment decoration and instancing |
| TD-603 | Animation pass |
| TD-606 | Final art and environment polish |

There is no backlog item for an external asset pipeline yet. Adding one requires a separate proposal and approval.

## Risks and trade-offs

- **Visual footprint drifts from gameplay footprint** → fixed scale/pivot conventions and content validation.
- **Key sprawl** → keep a small typed key set; validate that every definition resolves to a visual.
- **Asset pipeline adds cost and complexity** → defer until the MVP is accepted; keep procedural fallbacks.
- **Performance drops with detailed models** → instancing, shared materials, LOD, and a bounded prop/light budget.
- **Visual swaps accidentally change behavior** → simulation tests remain renderer-free; review every swap for footprint changes.
- **Licensing and source control** → record asset sources and licenses before committing external models.

## Definition of done for a visual upgrade

- The same `visualKey` is used, or a documented content change explains the new footprint.
- Simulation code and tests are unchanged.
- The model matches the gameplay footprint and remains readable at the default camera.
- Geometry, materials, textures, and listeners are disposed correctly.
- The visual smoke check and performance budget pass.
- No new dependency or asset pipeline is introduced without an approved backlog item.

## Open decisions

1. When to start the Blender/GLB pipeline (after TD-107 is the recommended earliest point).
2. Whether procedural visuals remain a permanent fallback or a temporary stage.
3. Target polygon and texture budgets per enemy, tower, and prop.
4. Asset source, licensing, and versioning policy.
5. Whether map decoration anchors belong in `MapDefinition` or a separate decoration layer.

## Non-goals

- A runtime level editor or asset browser.
- Gameplay rules implemented in the renderer.
- A general-purpose engine or ECS.
- External art assets before the MVP loop is accepted.

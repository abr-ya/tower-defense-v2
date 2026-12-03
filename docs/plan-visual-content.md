# Visual Content Plan

**Status:** planning document. The backlog defines the order and scope of work; this document defines how visual content is authored for this project. The rules and contracts behind the visual layer live in [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md); this document holds the content — keys, palette, footprints, budgets, and the order of work. TD-110–TD-112 implement the foundation described below — the key registry, the palette, the footprints, the decoration layer, and the visual lab.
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
7. **Procedural visuals are permanent.** They stay as placeholders, fallbacks, and test implementations even after GLB assets arrive.

## Current baseline

- TD-101 (done) renders the prototype map with procedural Three.js geometry: ground, road ribbon, four pads, spawn and goal rings.
- The HUD is DOM/CSS and reads the game-state store.
- There is no visual registry, no asset loader, and no Blender pipeline yet.
- `visualKey` is part of the planned enemy and tower data contracts, but it is not implemented as a renderer lookup.
- Map data currently contains bounds, routes, spawn, goal, pads, and road width. Decoration anchors do not exist yet; TD-112 adds them as a separate layer, while TD-110 and TD-111 provide the registry, palette, footprints, and visual lab.

## MVP content approach

### Authoring

- Build map ground, road, pads, markers, and props from **procedural primitives** in `src/render/`.
- Build enemies and towers from simple shapes (boxes, cylinders, cones, spheres) sized to their gameplay footprint.
- Use shared geometry, materials, and instancing for repeated props.
- Use flat colors and a small palette derived from `docs/MAP-REFERENCE.md`; textures are optional and not required for the MVP.
- Keep the map composition data-driven: routes, pads, and prop anchors are data; the renderer chooses how to draw them.

The **Authoring workflow** section below turns these rules into a step-by-step recipe with a kit, a palette, footprints, and budgets.

### Identity and data

- Enemy and tower definitions carry a `visualKey` such as `enemy.orc` or `tower.archer`.
- Map props carry a `kind` or `visualKey` plus position, rotation, scale, and an optional seed.
- Simulation code reads stats and gameplay fields only; it never reads a mesh, material, or asset path.
- Renderer code resolves keys to visuals. A missing key falls back to a clearly visible placeholder rather than failing silently.
- The generic registry layer covers every key. A per-category interface (`TowerVisual`, `EnemyVisual`) is added only when a feature needs it, and lands with that feature rather than ahead of it.
- A visual may also expose named attachment points. Which key needs which point is fixed here:

| Key | Required attachment points |
| --- | --- |
| `tower.archer`, `tower.catapult`, `tower.ice_mage`, `tower.ballista` | `muzzle`, `aim_target`, `ground` |
| `enemy.orc`, `enemy.goblin`, `enemy.armored_orc` | `ground`, `health_bar`, `aim_target` |
| `enemy.wyvern`, `enemy.ogre_chieftain` | `ground`, `health_bar` |
| `prop.*` | none |

The point names and the rules for external assets are in [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) §7.

### Gameplay footprint

Each visual has a footprint that must match its gameplay contract:

- enemy body width and height, but not its collision or route progress;
- tower base radius, but not its range or targeting;
- pad radius, but not placement validity;
- prop footprint, but not walkable area or tower pads.

The footprint is a visual convention backed by data or shared constants. Changing a model must not change range, speed, health, cost, damage, or placement rules. The normative rule lives in [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) §8; the concrete numbers live in the footprints and scale table below.

## Authoring workflow

Every visual in the game — a tower, an enemy, a prop, a piece of the road — is authored the same way: the same recipe, the same kit, the same palette, the same footprint rules. That consistency is what makes placeholder geometry read as one coherent game instead of a pile of unrelated shapes.

### How to author one visual

| # | Step | What to do | Where it shows up |
| --- | --- | --- | --- |
| 1 | Contract | Pick the `visualKey` and write down the footprint: base radius or width, height, pivot, forward axis. | Footprint table below, key list in the registry |
| 2 | Kit | Build the shape only from the primitives in the kit. A shape outside the kit needs an explicit review decision. | Kit table below |
| 3 | Palette | Take colors and materials from the shared sets only. A new color is added to the palette first. | Palette and material tables below |
| 4 | Register | Add the key to the registry with a factory and a visible fallback. | `src/render/visuals/registry.ts` |
| 5 | Lab | Check silhouette, scale against the grid, pivot, and that nothing is hollow or clipped. | Visual lab page |
| 6 | Game | Check readability at the gameplay camera: the silhouette is distinguishable, the prop hides neither the lane nor the pads, contrast against the ground is enough. | Screenshot at the gameplay camera |
| 7 | Record | Fill the visual checklist, add a manual check to `docs/VERIFICATION-BACKLOG.md`, keep a baseline screenshot. | Verification backlog |

### Kit

| Primitive | Typical use |
| --- | --- |
| `box` | Trunk, ruins, walls, cart, crates, tent bodies |
| `cone` | Pine canopy, tent roof, tower roof, spire |
| `cylinder` | Tower base, pillar, barrel, tree trunk, well |
| `sphere` | Boulder, bush, head, boulder cluster |
| `capsule` | Enemy body, torso, limb stubs |
| `torus` | Wheel rim, barrel hoop, ring marker |
| `plane` | Ground patch, grass tuft, water surface, shadow blob |

Worked examples: a pine is a cylinder trunk plus a cone canopy; a watchtower is a cylinder base, a box platform, a cone roof, and a plane shadow; an orc is a capsule body, a sphere head, and a box shield.

### Palette and materials

| Role | Color intent | Notes |
| --- | --- | --- |
| Grass ground | Two green tones | The two tones separate terraces and ground patches |
| Road sand | Light warm grey | Must stay clearly lighter than grass |
| Road edge | Slightly darker sand | Reads as a border without an outline |
| Stone | Desaturated grey | Ruins, boulders, castle |
| Wood | Warm brown | Trunks, fences, cart, tower frame |
| Foliage | Two greens, darker than grass | Trees and bushes must differ from the ground |
| Accent | One saturated color | Enemy team color, banners, warning feedback |

Materials: a small fixed set — matte (roughness 1, no specular) and flat shading for low-poly shapes. Textures are optional and never required for readability.

Rules: no colors outside the palette; no per-visual materials; no material that hides a silhouette (no heavy transparency); the accent color is reserved so it stays meaningful.

### Footprints and scale

| Category | Footprint | Height | Pivot | Forward |
| --- | --- | --- | --- | --- |
| Road | `map.roadWidth` (4.2) | — | ground | route direction |
| Tower pad | radius 2.4 | — | ground | — |
| Tower | base radius ≤ pad radius | 6–8 | base center | +Z |
| Enemy | body width ~1.0 | 1.8–2.5 | feet | route direction |
| Tree | canopy radius 1.2–2.0 | 5–9 | base center | +Z |
| Bush, rock | radius 0.6–1.2 | 1–2 | base center | +Z |
| Grass tuft | radius 0.4 | 0.3 | base center | +Z |

These numbers are visual conventions, not gameplay rules. A visual that violates them is a content change, never a silent swap.

### Budgets

| Budget | MVP value |
| --- | --- |
| Triangles per tower or enemy | ≤ 300 |
| Triangles per prop | ≤ 60 |
| Instances per prop type | ≤ 300 |
| Draw calls in the map view | ≤ 40 |
| Shared materials | ≤ 10 |

### What makes an MVP visual acceptable

- Its silhouette is distinguishable from the other visuals in the same category at the gameplay camera.
- Its footprint matches the table above, and it sits on the ground rather than floating or sinking.
- Its color comes from the palette and contrasts with the ground behind it.
- It covers neither the road, a pad, the spawn, nor the goal.
- Repeated props use instancing or shared geometry.
- It is created and disposed without leaks.
- It is readable at the default camera without zooming in.

## Visual lab

A dev-only page renders every registered key on a grid with a footprint ring and a scale reference, so a silhouette can be judged without playing a wave.

Rules: the lab uses the same registry and the same factories as the game, so there is never a second render path; the lab is not reachable in the normal game flow; the lab never touches simulation state.

Purpose: a bad pivot, an oversized tree, or a color that disappears into the grass is cheap to fix in the lab and expensive to find during a wave.

## Separation contract

```
simulation (plain TS)
    -> state snapshot / gameplay events
    -> visual adapters (Three.js)
         -> visual registry -> procedural factory or GLB instance
content definitions (stats + visualKey)
map data (routes, pads, spawn, goal)
decoration layer (prop anchors, visualKey)
```

Proposed interfaces for the render layer. TD-110–TD-111 implement this contract in `src/render/visuals/`. The interface shapes, the factory rules, and the split between the generic registry layer and the per-category layers are defined once in [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) §3–§5, so this plan does not restate them.

The registry layer resolves a key to a visual; the category layers (`TowerVisual`, `EnemyVisual`, `EnvironmentVisual`) arrive with their first consumer — TD-102 for the enemy, TD-103 and TD-104 for the tower. A prop anchor is pure data and stays in the map's decoration layer:

```ts
interface PropAnchor {
  key: VisualKey;
  position: { x: number; z: number };
  rotationY?: number;
  scale?: number;
  seed?: number;
}
```

## How post-MVP upgrades avoid breaking mechanics

The upgrade rules are defined once in [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) §9 and apply to every class in the ladder below: stable keys, one adapter boundary, fixed footprints, visible fallbacks, renderer-free simulation tests, a visual smoke check per change, and a versioned key whenever a silhouette changes.

A visual swap changes the factory behind a key, never the simulation call site.

### Placeholder to final ladder

Each content class has an MVP placeholder that is reviewed on its own and a later target that replaces it behind the same key.

| Key | MVP placeholder | Later target | Never changes without a content change |
| --- | --- | --- | --- |
| `tower.archer` | Cylinder base, box platform, cone roof, capsule archer | Stylized timber watchtower, textured | Key, footprint, pivot, forward axis |
| `tower.catapult` | Wide box frame, cylinder arm | Timber siege engine with animation | Key, footprint, pivot, forward axis |
| `enemy.orc` | Capsule body, sphere head, box shield | Rigged humanoid with a walk cycle | Key, footprint, pivot, forward axis |
| `enemy.goblin` | Smaller capsule with a different accent | Rigged humanoid, faster silhouette | Key, footprint, pivot, forward axis |
| `enemy.wyvern` | Wide box body, cone wings | Flying rig with wing animation | Key, footprint, pivot, forward axis |
| `prop.pine` | Cylinder trunk, cone canopy, instanced | Layered canopy with per-instance variation | Key, footprint, pivot, forward axis |
| `prop.rock` | Rotated sphere or box | Irregular boulder with texture | Key, footprint, pivot, forward axis |
| `prop.tent` | Box body, cone roof | Cloth tent with a banner | Key, footprint, pivot, forward axis |
| `road` | Ribbon mesh with a sand band | Worn edges, stones, wheel ruts | Key, width, route alignment |
| `grass` | Flat plane patch | Instanced tufts | Key, footprint |

The placeholder is a finished asset for the MVP: it is reviewed against the checklist above and looked at in the lab on its own. The later target is a swap behind the same key, so no gameplay code, map data, or test changes.

## Post-MVP improvement paths

| Path | What changes | Why it is safe | Prerequisite |
| --- | --- | --- | --- |
| Procedural polish | Better primitives, materials, color variation, instancing, shadows | Same keys and footprints | TD-108–TD-115, TD-404 |
| External models | Blender → GLB → loader; scale, pivot, and orientation conventions | Registry swaps the factory behind a key | New asset-pipeline backlog item |
| Animation | Walk, attack, death, recoil, gate feedback via animation mixers | Views read gameplay events; simulation unchanged | TD-603 |
| Visual effects | Projectile trails, impacts, ice, fire, smoke, pooled effects | Effects subscribe to combat events | TD-602, TD-504 |
| Environment art | Forest, cliffs, river, bridge, castle, props | Map anchors and decoration data stay separate from routes/pads | TD-404, TD-606 |
| Lighting and atmosphere | Day/sunset/night, torches, local lights | Lighting adapter reads phase; no combat rules | TD-501–TD-505 |
| Visual variants and player choice | A second appearance per type, a preview and selection screen, a saved preference | All variants share one visual interface; a selection changes appearance only | TD-608 and a new backlog item for the selection screen |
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
| TD-110 | Visual key registry and fallback |
| TD-111 | Palette, material kit, footprints, and the visual lab |
| TD-112 | Separate decoration layer in map data |
| TD-108 | Reference terrain shell: terraces, cliffs, island silhouette |
| TD-113 | River, waterfall, and stone bridge |
| TD-114 | Castle gate, stairs, banners, and torches |
| TD-115 | Forest and camp props |
| TD-103 | Procedural archer tower and placement feedback |
| TD-201–TD-204 | Enemy definitions and placeholder enemy visuals |
| TD-302–TD-305 | Four tower silhouettes and distinct tower identities |
| TD-404 | Environment decoration and instancing |
| TD-603 | Animation pass |
| TD-606 | Final art and environment polish |
| TD-608 | GLB asset pipeline and the swapability proof for one tower |

TD-608 is the first item that may introduce an external asset pipeline. Adding the dependency itself still requires a separate proposal and approval.

## Risks and trade-offs

- **Visual footprint drifts from gameplay footprint** → fixed scale/pivot conventions and content validation.
- **Key sprawl** → keep a small typed key set; validate that every definition resolves to a visual.
- **Asset pipeline adds cost and complexity** → defer until the MVP is accepted; keep procedural fallbacks.
- **Performance drops with detailed models** → instancing, shared materials, LOD, and a bounded prop/light budget.
- **Visual swaps accidentally change behavior** → simulation tests remain renderer-free; review every swap for footprint changes.
- **Licensing and source control** → record asset sources and licenses before committing external models.

## Definition of done for a visual upgrade

See [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) §12. In short: the same key, unchanged simulation and tests, a matching footprint, correct disposal, a passed smoke check and budget, and no new dependency without an approved backlog item.

## Open decisions

1. When to start the Blender/GLB pipeline (after TD-107 is the recommended earliest point).
2. Asset source, licensing, and versioning policy.

Decisions closed by the visual-foundation items TD-110–TD-112:

- Target polygon and texture budgets per enemy, tower, and prop — see the budgets table above; implemented with TD-111.
- Whether map decoration anchors belong in `MapDefinition` or a separate decoration layer — a separate decoration layer, so the gameplay map definition stays about routes, pads, spawn, and goal; implemented with TD-112.

Decisions closed by the visual architecture:

- Procedural visuals remain a permanent fallback, not a temporary stage — see principle 7 and [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) §13.

## Non-goals

- Gameplay rules implemented in the renderer.
- A general-purpose engine or ECS.
- External art assets before the MVP loop is accepted.
- Architectural over-engineering — see [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) §13.

## Related documents

- [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) — the rules and contracts of the visual layer: separation, interfaces, factories, variants, asset conventions, stages, and readiness criteria.
- [`ARCHITECTURE.md`](ARCHITECTURE.md) — module boundaries and data contracts for the whole project.
- [`BACKLOG.md`](BACKLOG.md) — the delivery order this plan serves.

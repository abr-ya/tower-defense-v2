# Design

## Context

TD-108 built the static island terrain in `src/render/terrain.ts`: a meadow top from a chamfered octagon, a two-band cliff skirt, ground patches, terraces, and instanced perimeter rocks. `src/render/mapView.ts` adds the road ribbon, pads, and endpoint markers. TD-113 carves a visual river corridor through the lower-right meadow and adds a bridge at the route crossing. Gameplay data and simulation stay untouched.

Reference data from `docs/MAP-REFERENCE.md`: river width 5–7, water surface at −3, bridge length ~14, and the river runs through the lower-right gorge under the bridge. The current island cliff depth is 2.4, so this slice uses a 1.2-deep channel feeding a 2.4-deep waterfall over the island edge instead of the full −3 gorge.

## Goals / Non-Goals

**Goals:**

- A river corridor across the lower-right meadow with a receded water surface, bank walls, and an open channel in the terrain top.
- A waterfall at the downstream island edge and light foam detail.
- A stone bridge centered where the route crosses the river, with deck, planks, rails, posts, abutments, and a shallow arch.
- Static or cheaply animated water with disposal through the map view.
- Keep the road, four pads, spawn, and goal readable and unobstructed.

**Non-Goals:**

- River gameplay, collision, pathing, slow zones, or a second road.
- Castle gate, forest, camp props, or the second lane (TD-114, TD-115, TD-402+).
- Changes to `MapDefinition`, routes, pads, spawn, goal, HUD, or simulation.
- Textures, external models, Blender/GLB assets, or new dependencies.
- Full terrain heightfield work.

## Decisions

### Render-side river definition

The river is visual map dressing, so it lives in `src/render/water.ts` as a fixed `RIVER` config: a centerline whose endpoints sit just outside the island, width 6, water at −1.2, bed and waterfall bottom at −2.4, plus foam speed. `terrain.ts` imports only the cut helpers, not the water meshes. `MapDefinition` stays about bounds, routes, pads, spawn, and goal.

### Convex clipping for the channel

The island octagon is convex, so the land on each side of the river is the octagon clipped by one offset bank line. A small Sutherland–Hodgman helper clips the outline against each bank line and returns an ordered polygon. The channel gap between the two clipped polygons is the water polygon. The helper also returns the two bank edges and the downstream mouth edge, so terrain and water share one source of truth.

### Terrain split and bank walls

`createTerrainShell` builds two meadow-top meshes from the clipped polygons and names them `terrain-top-main` and `terrain-top-bank`. The outer cliff skirt is built from polygon edges that are not bank edges, keeping the existing two-band look. Bank edges get their own cliff wall from `y = 0` down to the water level. Perimeter rocks skip transforms within the river band plus a small margin, so no rock floats over the water.

### Water, foam, and waterfall

The water surface is a single double-sided quad at `y = −1.2` using the shared water color. Two narrow foam bands sit slightly above the surface near the banks. The downstream mouth edge gets a vertical waterfall quad from the water level to the island cliff bottom, with three thin foam strips that scroll downward and wrap. Foam materials are unlit so they stay readable without extra lights.

### Bridge from the route crossing

`water.ts` finds the route segment that crosses the river centerline and computes the road direction there. It intersects the road line with both bank lines to size the deck, then adds a small abutment margin. The deck is a stone box along the road, with a wood plank strip on top, two stone side rails, four posts, two abutments, and one shallow arch made from a scaled half-torus under the deck. Everything uses the shared matte/flat material recipes and is parented under the map group. If no crossing exists, the bridge is skipped instead of throwing.

### Animation and disposal

`MapView` gains `update(deltaSeconds)`, which the main composition calls from the loop update. Water update only moves the existing waterfall foam strips; it allocates nothing per frame. Every geometry and material is tracked by the water feature and disposed with the map view.

### Palette

Add river colors from the visual plan to `kit.ts`: water `#4FB6D8`, light water `#66D6E8`, deep water `#2A6FA8`, foam `#E4FAFF`, and a wood plank tone `#C77B30`. Bridge stone reuses the existing stone and light rim colors.

## Risks / Trade-offs

- **Clipping seams or gaps** → use an epsilon in the half-plane test, build both tops from the same clipped polygons, and verify the screenshot.
- **Bridge hides the road or pads** → size the deck from the actual crossing and keep pads outside the channel; verify the screenshot.
- **Rocks float over the river mouth** → skip perimeter transforms near the river band and cover it with a terrain test.
- **Water or waterfall is hard to read from the camera** → use double-sided materials, two water tones, foam bands, and a waterfall at the near/south edge.
- **Water animation leaks or costs frames** → move a fixed set of foam strips, never allocate in `update`, and dispose all resources.
- **Terrain top split changes existing tests** → rename tops explicitly and update the terrain tests with the new object names.

## Migration Plan

No data migration. The river is additive render dressing; the terrain top is rebuilt from the same outline with a channel cut. To roll back, restore the single-top terrain build and remove the water module and bridge integration.

## Open Questions

None.

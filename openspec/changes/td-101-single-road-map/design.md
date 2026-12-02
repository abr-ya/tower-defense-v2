# Design

## Context

See `proposal.md` for motivation and `specs/map/spec.md` for the behavior contract.

`src/render/viewport.ts` currently owns the renderer, camera, lights, and a placeholder 40×40 ground with a grid. `src/main.ts` has no map data or map rendering. The reference slice in `docs/MAP-REFERENCE.md` gives the target composition: an 80×45 meadow, one winding lane from the lower-right spawn to the castle-side goal, and four pads. TD-108 will add the bridge, gate, river, cliffs, forest, and props; TD-101 must leave room for that dressing without depending on it.

The map module must stay plain TypeScript and contain no Three.js types. Rendering and camera behavior live in `src/render/`.

## Goals / Non-Goals

**Goals**

- One authoritative map definition for route, spawn, goal, and pads.
- Distance-based route sampling ready for TD-102 enemy movement.
- A readable first battlefield: ground, road, four pads, spawn and goal.
- Camera framing that shows the whole map and survives resize.

**Non-Goals**

- Enemy, tower, input, wave, or economy behavior.
- River, bridge, castle, cliffs, trees, or other reference dressing (TD-108).
- Multiple routes or lane assignment (TD-401).
- Textures, shadows, or advanced materials.

## Decisions

### 1. Centered 80×45 map coordinates

Map data uses world coordinates centered on the origin: `x` from −40 to 40 and `z` from −22.5 to 22.5. This keeps the camera target at `(0, 0, 0)` and avoids translating every mesh or sample.

Route waypoints (x, z):

```
(39, 17) spawn
(25, 15.5)
(14, 9.5)   bridge area in TD-108
(7.5, 8.5)
(0, 10.5)
(-10, 9.5)
(-16, 10)
(-18, 7.5)
(-16, 4.5)
(-11, 2.5)
(-4, 2)
(4, 3)
(10, 2)
(12, -1)
(11, -4)
(14, -5.5)
(20, -6)
(24, -8)
(29, -9.5)
(32, -11) goal
```

Four MVP pads (P1, P3, P4, P5 from the reference; P2 waits for TD-403):

| Pad | Position | Radius |
| --- | --- | --- |
| P1 | (−16, −1.5) | 2.4 |
| P3 | (16.5, −2.5) | 2.4 |
| P4 | (−8, 7) | 2.4 |
| P5 | (−16, 13) | 2.4 |

The route is deliberately read as an S-curve: spawn on the right, a long sweep left, a loop around P4, then a return east and north to the goal. The shape matches the reference composition without drawing the bridge or gate yet.

### 2. Pure map types and distance sampling

`src/map/types.ts` defines `WorldPoint`, `MapBounds`, `WaypointRoute`, `TowerPad`, and `MapDefinition`. `src/map/route.ts` provides:

```ts
getRouteLength(route: WaypointRoute): number
sampleRoute(route: WaypointRoute, distance: number): RouteSample
```

- `RouteSample` contains a new `position`, a normalized `direction`, and the clamped `distance`.
- The sample walks segments by cumulative length, interpolates the position, and returns the segment direction.
- At an exact interior waypoint the outgoing segment direction wins; at the end the last segment direction is used.
- Negative or oversized distances clamp to the first or last point.
- Zero-length segments are skipped so a duplicated waypoint cannot produce a NaN direction.
- Sampling allocates a small result object per call. With fewer than twenty waypoints and a bounded enemy count this is not a hot-path problem; if profiling later shows churn, the API can move to a reusable output object without changing the map data.

Why not precompute a sampler object now: no caller needs it yet, and the pure functions are easier to test and reuse.

### 3. Split the viewport and the map view

- `viewport.ts` keeps the renderer, camera, lights, resize, and disposal. It no longer creates ground or a grid. It accepts `mapBounds` and fits the camera to them.
- `mapView.ts` receives the scene and `MapDefinition`, builds a group with the ground, road, pads, and endpoint markers, and exposes `dispose()`.

Why: the placeholder ground belonged to TD-002; the real ground belongs to the map. Splitting keeps map geometry and map data together and prevents two grounds from z-fighting. The simulation still never imports Three.js.

`viewport.scene` is exposed only to the composition root in `main.ts`, which passes it to `mapView`. No map or simulation module sees Three.js types.

### 4. Road as a flat ribbon

The road is a triangle strip built from the route:

- For each waypoint, compute the averaged adjacent direction and a perpendicular offset of half the road width.
- Emit a left and a right vertex at `y = 0.02`.
- Connect consecutive pairs with two triangles.
- Draw a wider darker strip underneath at `y = 0.01` as a stone edge; the sand road sits on top.
- Road width 4.2, edge width 4.9.

Why a ribbon instead of extruded shapes or textures: it is deterministic, follows the sampled route exactly, and needs no assets. Tight bends can pinch the miter; the chosen route keeps bend radii large, and the visual check covers it. If a later route has a hairpin, the builder can fall back to segment normals.

### 5. Pad and endpoint presentation

- Pad body: shared `CylinderGeometry(2.4, 2.4, 0.12, 32)` with a dirt material.
- Pad rim: shared `TorusGeometry(2.4, 0.14, 8, 40)` rotated flat onto the ground.
- Spawn marker: cyan flat ring; goal marker: larger gold ring.
- Ground: playable plane at `y = 0` with a slightly larger dark-green base plane below it, so the map edge reads as an island rather than a floating rectangle.

All geometries and materials are shared where possible and disposed once.

### 6. Camera fitting

A perspective camera with FOV 50 and a 55° pitch frames the map. The distance is derived from the bounds and aspect:

```
verticalDistance   = depth / (2 * tan(fov / 2))
horizontalDistance = width / (2 * tan(fov / 2) * aspect)
distance           = max(verticalDistance, horizontalDistance) * margin
position           = (0, sin(pitch) * distance, cos(pitch) * distance)
```

`margin` is 1.15. The camera refits after every resize, which keeps the whole map visible on desktop and portrait windows; portrait shows the map smaller rather than cropping it.

### 7. Verification

- Unit tests cover route length, start/mid/corner/end sampling, clamping, and zero-length segments.
- Map tests cover one route, four unique pads, spawn/goal endpoints, bounds containment, and non-overlapping pads.
- The manual browser check (`VB-014`) covers road shape, pad visibility, camera framing, resize, and console cleanliness.

## Risks / Trade-offs

- **Road ribbon pinches on sharp bends** → keep the route smooth; the manual check catches artifacts. A fallback to segment normals is a small follow-up if needed.
- **Pads look detached from the road** → positions are on the shoulder within roughly 3–7 units of the route; adjust after the first screenshot.
- **Portrait camera pulls far back** → the map stays fully visible but smaller; gameplay input is not in scope yet.
- **Removing the TD-002 grid changes the familiar scene** → the map ground and road replace the placeholder; the lighting and depth remain.
- **Map data and renderer drift** → the map view consumes only `MapDefinition`, and map tests enforce the contract.

## Migration Plan

The placeholder ground and grid leave `viewport.ts`; the map view replaces them. No persisted data or external API changes. Reverting the change restores the TD-002 ground.

## Open Questions

None. Road shape and pad distances are tuning values; the spec fixes the contract, the visual check fixes readability.

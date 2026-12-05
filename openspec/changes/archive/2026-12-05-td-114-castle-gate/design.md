# Design

## Context

The prototype route ends at `map.goal`, currently a gold ring on open grass. The reference shows a castle gate with a raised stone platform, stairs, two towers, a gate wall, an arched wooden door, blue banners, and torches. TD-114 adds that landmark as a render-only feature. It must not change `MapDefinition`, the route, the pads, the goal marker, or the simulation.

## Goals / Non-Goals

**Goals:**

- A recognizable castle gate at the route destination, derived from the goal and the final route segment.
- A platform, steps, towers, gate wall, arched doorway, wooden doors, side walls, crenellations, banners, and torches.
- Banners in reference blue with gold trim; torches emissive only.
- Keep the gold goal ring and the last road segment visible in front of the stairs.
- Shared geometry for repeated blocks and reliable disposal.

**Non-Goals:**

- Victory logic, gate health, damage, collision, pathing, or any castle system.
- Dynamic lights, shadows, post-processing, or textures.
- Moving the goal, changing map bounds, or changing `MapDefinition`.
- Full castle walls, courtyard, second gate, or the TD-402 castle terrain.
- Forest, camp props, or the second lane.

## Decisions

### Placement from the route

`createCastleGate(map)` reads the final route segment, normalizes the travel direction, and places the gate center `GATE_OFFSET = 6.6` units beyond the goal along that direction. Its local `+Z` axis faces back toward the approaching road, so the stairs, doors, and banners face the player. If the route is missing, a fixed fallback direction is used and the gate is still created. No goal or map coordinates are stored in the module.

The offset leaves the goal ring clear: the stairs end about 4 units beyond the goal, while the ring radius is 2.1.

### Gate composition

The gate group uses a local coordinate system with `+Z` as the front:

- A stone platform `13 × 0.5 × 4.4` with four shallow steps descending toward the goal.
- Two towers at `x = ±3.9`, `2.0` wide, `2.2` deep, `5.0` tall above the platform.
- A gate wall between the towers with closed wooden double doors and a decorative arch of seven rotated stone blocks.
- Short side walls with crenellations, plus crenellations on both towers.
- Two blue banners with gold top bars and a gold emblem on the tower fronts.
- Two torches beside the doors: stone brackets and unlit flame meshes.

All dimensions are in world units and chosen for the 80 × 45 prototype map: the gate is roughly 12 wide and 6 tall, so it reads as a landmark without covering the road or pads.

### Materials and palette

Reuse the shared stone, light stone, dark stone, wood, and goal-gold colors. Add two palette entries: a royal banner blue and a warm torch flame. Banner cloth, gold trim, and flames use the existing matte/flat/unlit recipes. Flames use `MATERIALS.unlit`, so no light is added to the scene.

### Shared geometry and disposal

Crenellations, arch blocks, steps, and torch flames share one geometry per type. Towers, walls, platform, and banners are single meshes. Every geometry and material is tracked by the gate feature and disposed with the map view; the group is removed from its parent.

### Integration

`createMapView` creates the gate group and adds it under the existing map group, next to the terrain and water features. The gate adds no update work, so `MapView.update` stays dedicated to the water animation.

## Risks / Trade-offs

- **The gate may sit close to the top-right camera edge** → place it beyond the goal along the route, keep height at 6, and verify the gameplay screenshot; the camera already frames the map with margin.
- **The gate may hide the goal ring** → the 6.6 offset keeps the ring and a short road stub in front of the stairs; add a test and a screenshot check.
- **The gate may overlap perimeter rocks or ground patches** → it sits inside the island near the goal, away from the pad ring; verify the screenshot.
- **Torches may look dull without bloom** → use a bright unlit flame and a dark bracket; post-processing is out of scope.
- **Many small blocks increase draw calls** → share geometries and materials; the total block count stays modest.
- **A future map may not have a final segment** → fall back to a fixed direction and still create the gate.

## Migration Plan

No data migration. The gate is additive render dressing. To roll back, remove the gate module and the map view integration.

## Open Questions

None.

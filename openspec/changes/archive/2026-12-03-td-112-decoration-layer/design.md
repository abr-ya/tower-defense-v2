# Design

## Context

See `proposal.md` for motivation and `specs/map-decorations/spec.md` for the behavior contract. The map currently exposes bounds, one route, pads, spawn, goal, and road width as pure data. The visual kit and registry exist, but nothing describes where props belong. This change adds the data layer only.

## Goals / Non-Goals

**Goals:**

- A decoration layer bound to a map, separate from `MapDefinition`.
- Typed anchors with visual key, position, and optional rotation, scale, and seed.
- A validator that reports all issues against a known-key set and map bounds.
- A small prototype layer with tree and rock anchors.
- Tests and a no-Three.js boundary check.

**Non-Goals:**

- Rendering decoration meshes or instancing (TD-108, TD-115).
- Collision, pathing, placement clearance, or gameplay effects.
- A level editor or runtime content loading.
- Changes to `MapDefinition`, routes, pads, spawn, goal, or HUD.

## Decisions

### Separate layer, not a MapDefinition field

`MapDefinition` stays about gameplay: bounds, road width, routes, spawn, goal, and pads. `DecorationLayer` carries `mapId` plus anchors and lives in a separate module. This keeps gameplay tests and map consumers independent from visual content and matches the visual architecture's separation contract.

### Minimal anchor contract

```ts
interface DecorationAnchor {
  visualKey: string;
  position: WorldPoint;
  rotationY?: number;
  scale?: number;
  seed?: number;
}
```

`position` uses the existing `WorldPoint` (`x`, `z`); the ground plane supplies `y`. `visualKey` stays a string because unknown keys must be detectable by validation, not rejected by the type system. `seed` is an optional finite number reserved for deterministic variation; TD-112 does not interpret it.

### Validator accepts map and known keys

`validateDecorationLayer(layer, { map, knownVisualKeys })` returns an array of `{ path, message }` issues. It does not import the render registry; the caller supplies the known-key set. This keeps the map layer free of Three.js and lets tests use a small literal set. The validator checks:

- layer map id against the map;
- non-empty and known `visualKey`;
- finite position, rotation, and seed;
- positive finite scale;
- position inside the map bounds, using the same centered-bounds assumption as the map spec.

It reports every issue instead of throwing on the first one so future content tooling can show a complete list.

### Prototype layer with safe sample anchors

`PROTOTYPE_DECORATIONS` binds to `PROTOTYPE_MAP.id` and contains two trees and one rock in the far corners, away from the route and pads. They are data only; the game scene does not consume them yet. TD-108 and TD-115 will render and refine the placements. Keeping a few anchors makes the contract concrete and gives the next visual item a starting point.

### No Three.js in decoration data

`decorations.ts` and `prototypeDecorations.ts` import only map types and validation helpers. A source test uses `import.meta.glob` to assert that neither module imports `three`.

## Risks / Trade-offs

- **Prototype anchors may move during terrain work** → they are sample data; TD-108/TD-115 may replace them, and validation catches only contract errors, not art direction.
- **Known-key validation depends on the caller** → the render consumer passes the registry key set; tests use the starter set. A missing key cannot silently pass when the caller supplies the real set.
- **Bounds validation assumes centered map bounds** → this is already the map spec and renderer convention.
- **Seed semantics are deferred** → the field is finite-checked and reserved; it does not affect placement in this item.
- **No duplicate-anchor check** → identical anchors are unlikely and can be added with the first content-validation item if needed.

## Migration Plan

No data migration. The layer is additive and nothing renders it yet. To roll back, remove the decoration modules and prototype data; `MapDefinition` and the game view are unchanged.

## Open Questions

None.

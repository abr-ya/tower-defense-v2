# Design

## Context

See `proposal.md` for motivation and `specs/visual-registry/spec.md` for the behavior contract.

`src/render/mapView.ts` currently constructs meshes directly and `src/main.ts` composes the viewport, map view, HUD, and loop. There is no registry, no key catalog, and no fallback path. The visual architecture defines the intended contracts in `docs/VISUAL-ARCHITECTURE.md`; this change implements only the generic registry layer and a starter proof, not the palette, lab, or decoration layer.

## Goals / Non-Goals

**Goals**

- One render-side key-to-factory path with explicit registration.
- A visible fallback that makes a missing key obvious during development.
- Independent instances with a mandatory disposal method.
- Tests that prove the contract without a browser.

**Non-Goals**

- Palette, shared material kit, footprint conventions, and the visual lab (TD-111).
- Decoration anchors or map data changes (TD-112).
- Placing props in the game scene, terrain, water, castle, or forest (TD-108–TD-115).
- Enemy/tower category interfaces (TD-102/TD-103).

## Decisions

### 1. Registry API

```ts
export type VisualKey = string;

export interface VisualInstance {
  object: Object3D;
  dispose(): void;
}

export type VisualFactory = () => VisualInstance;

export interface VisualRegistry {
  register(key: VisualKey, factory: VisualFactory): void;
  has(key: VisualKey): boolean;
  keys(): VisualKey[];
  create(key: VisualKey): VisualInstance;
}
```

- `VisualKey` stays a string at runtime because map and content data may carry unknown keys; the starter catalog (`STARTER_VISUAL_KEYS`) provides typed constants for known content.
- `register` throws on a duplicate key. Silent replacement hides content conflicts.
- `keys()` returns the registered keys in registration order for the future visual lab.
- `create` does not add the object to a scene; callers own placement and disposal.
- A registry instance owns only the key-to-factory map, not the visuals it creates. This keeps scene ownership in the caller and avoids a hidden global lifecycle.

### 2. Visible, unlit fallback

An unknown key returns a fallback instance:

- a small bright magenta box with a `MeshBasicMaterial`, unlit so it remains visible in any lighting;
- `object.userData.visualFallback = true` so tests and the future lab can identify it;
- the same disposal contract as any other visual.

Why not throw: a missing visual should be obvious in the scene but should not crash the game. Why not silently return an empty object: a missing key would be invisible and expensive to diagnose.

### 3. Procedural starter keys

Register two starter factories to prove the path end to end:

- `prop.tree` — cylinder trunk + cone canopy;
- `prop.rock` — low-poly icosahedron.

They are intentionally simple. TD-111 will introduce the shared palette, material kit, and footprints; these starters will be moved onto that kit. TD-110 does not place them in the map, so the game view is unchanged.

Each factory creates fresh geometry and materials and disposes both:

```ts
function createTreeVisual(): VisualInstance {
  // build group, track geometry/material, return { object, dispose }
}
```

Shared geometry across instances is a later optimization; with two starter keys and no scene placement it would add ownership complexity without a current need.

### 4. Test strategy

Unit tests run in Node with Three.js types and objects but no WebGL:

- registry: register/lookup, key listing, duplicate rejection;
- resolution: independent instances from one key;
- fallback: unknown key returns a marked, visible fallback;
- disposal: disposing one instance does not break another; geometries and materials are released without throwing.

No browser check is required for this change because the game view does not change. The implementation must still pass the full `npm run check` gate.

## Risks / Trade-offs

- **Unused abstraction until TD-111/TD-112 land** → keep the API minimal and land the follow-ups immediately after.
- **Starter visuals are temporary** → TD-111 replaces their materials with the shared kit; keys stay stable.
- **Registry ownership is ambiguous** → document that the caller owns the instance and must dispose it; tests cover independent disposal.
- **String keys can drift from content** → TD-112 and later content validation check that every definition resolves; the key catalog keeps starter keys typed.
- **Fallback could hide a real mistake** → make it bright, unlit, and marked in `userData`, so it is easy to spot and test.

## Migration Plan

No persisted data or runtime changes. New modules are additive; `mapView` keeps its current direct meshes until TD-112/TD-108 move content onto the registry. Reverting the change removes the registry and starter factories.

## Open Questions

None. Palette, footprint numbers, and lab layout are deliberately deferred to TD-111.

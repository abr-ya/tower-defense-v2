# Design

## Context

The project already has a plain-data waypoint route and a delta-clamped game loop, but no enemy runtime. `GameStateStore` owns castle lives and notifies the HUD; the visual registry creates independent render instances, and the visual architecture reserves a category-specific `EnemyVisual` for this change. See proposal.md for the motivation and the spec delta for the behavior contract.

## Goals / Non-Goals

**Goals:**

- A testable, simulation-only runtime for active enemies with route progress, health, death, and leak outcomes.
- A procedural orc placeholder visual with an explicit health-bar attachment, plus a render adapter that mirrors runtime snapshots.
- Temporary development controls that make enemy movement and leaking easy to inspect before waves and combat exist.
- Preserve the existing route, game-loop, state-store, registry, HUD, and teardown patterns.

**Non-Goals:**

- A generalized enemy content catalog, roster, armor, rewards, status effects, or wave scheduling; TD-201 and later own those.
- Tower targeting, projectiles, kill rewards, defeat/restart flow, or balance tuning; TD-104/105/107 own those.
- Enemy animations or Blender assets; this feature uses a readable procedural placeholder.
- Route generation or changes to map geometry.

## Decisions

### Simulation owns enemy state and outcomes

Add a small simulation module under `src/game/` that accepts route data at spawn time, owns enemy IDs, progress, speed, current/max health, and active membership, and exposes immutable snapshots plus operations to spawn, update, and damage an enemy. Each snapshot carries the stable id, route progress, sampled position and direction, and current/max health so the render adapter does not need to re-sample the route. It imports the existing `sampleRoute` / `getRouteLength` utilities and plain map types; it has no Three.js, DOM, browser, or audio imports. The game loop advances the runtime with its clamped delta.

The first MVP enemy uses provisional typed values of 100 health and 4 world units per second; TD-107 can tune them. The pair debug control spawns at route distances 0 and `min(3, routeLength / 2)` so the enemies remain distinct while following the same route, including on a short route.

Alternative considered: put enemy position directly into the game-state store. Rejected because that would mix high-frequency entity state into the match-status store and trigger HUD subscribers every frame.

### Death and leak are mutually exclusive terminal outcomes

Damage accepts only active enemy IDs; lethal damage removes the enemy once and produces no leak. During update, crossing the route length clamps the progress to the endpoint, removes the enemy from the active set, and emits one leak callback. The application adapter uses that callback to decrement `castleLives` once, clamped at zero. TD-102 does not transition the match to defeat; TD-105 owns that rule.

Alternative considered: keep dead/leaked entities in the runtime and mark statuses. Rejected for this MVP because no later system needs the history, and immediate removal simplifies target enumeration and visual disposal. Tests can assert the single terminal callback and active snapshots.

### Rendering is a snapshot adapter

Extend `VisualInstance` with an optional `attachments?: Readonly<Record<string, Object3D>>` map. The procedural `enemy.orc` factory registers through the existing visual registry and returns an empty `healthBar` attachment above the body, so the render adapter never looks up a mesh by name. The visual uses shared kit materials and stays within the documented 1-unit body width and 1.8–2.5 height; no animation is required.

An enemy view owns one rendered instance per active runtime snapshot. It receives the active snapshots and the viewport camera. Each frame it positions the root from the snapshot's sampled position, rotates +Z to the snapshot direction, updates the health ratio, and removes/disposes instances absent from the active snapshot. The health bar is a separate render object owned by the enemy view, anchored at `attachments.healthBar`, and oriented with `lookAt(camera.position)` so it stays readable. It is not part of the visual root, so it cannot inflate the enemy footprint test.

The viewport exposes its `PerspectiveCamera` alongside the scene so the enemy view can billboard the bar without reaching into renderer internals. No game or simulation module gains a camera dependency.

Alternative considered: render directly from gameplay entities. Rejected because a dedicated adapter keeps Three.js transforms, bar geometry, and resource lifecycle outside simulation code.

### Development controls stay out of production

Extend the existing HUD factory with optional development-control visibility and callbacks. `main.ts` enables them only for the Vite development environment and wires them to the first prototype route. The controls are: spawn one enemy, spawn a pair, and damage every active enemy by 25. The damage action is a deterministic way to verify the health bar, lethal removal, and visual cleanup before towers exist; it never changes the match phase, wave number, or economy. Production HUD construction omits the controls from the DOM entirely.

Alternative considered: add a keyboard shortcut or browser-console hook. Rejected because buttons are discoverable during manual checks, accessible to keyboard users, and easier to verify without adding a hidden control path.

### Lifecycle and tests

The application owns the runtime and enemy view alongside the map view. The per-frame update advances simulation before synchronizing enemy visuals. HMR disposal stops the loop, disposes enemy view resources, and releases the HUD/map/viewport as before. Unit tests cover deterministic movement, route corners, damage/death, single leak and lives update, while focused visual/HUD tests cover attachment lookup, facing, health ratio, cleanup, camera billboarding, and dev-only controls.

## Risks / Trade-offs

- **Provisional speed or health feels unbalanced** → keep values typed and local to the basic enemy; TD-107 tunes them after combat exists.
- **Enemy is too small to read at the full-map camera** → use the documented enemy footprint and verify one and two enemies at gameplay scale; adjust the placeholder silhouette within the footprint.
- **Health bar faces away from the camera or overlaps the model** → own it as a separate view object, anchor it through `attachments.healthBar`, billboard with the exposed viewport camera, and verify in the manual check.
- **The health bar inflates the enemy footprint** → keep it out of the visual root and measure only the body against the enemy footprint record.
- **The attachment contract leaks mesh-name lookups** → extend `VisualInstance` with the optional attachment map and cover it in the registry/visual tests.
- **Leak/death double-removal decrements lives or leaks resources twice** → make terminal removal idempotent and test repeated damage/update after removal.
- **Debug controls leak into the production UI** → conditionally create them from the explicit development flag, assert the production DOM has no controls, and verify the production build output.

## Migration Plan

Additive only: one enemy runtime, one registered enemy visual, one render adapter, optional dev-only HUD controls, and a small `main.ts` integration. Existing state fields and map contracts remain unchanged. Rollback removes the enemy system/view integration and its registry entry; no persisted data migration is needed.

## Open Questions

None.

# Visual Architecture

**Status:** accepted rules for the visual layer. Concrete content — keys, palette, footprints, budgets, and the order of work — lives in [`plan-visual-content.md`](plan-visual-content.md); system-wide module boundaries live in [`ARCHITECTURE.md`](ARCHITECTURE.md).
**Date:** 2026-12-03
**Scope:** how a gameplay entity is separated from its visual representation, how visuals are created and replaced, and the conventions external assets must follow.

## Purpose

Define the boundary between gameplay and presentation, the contracts that keep a visual swappable, and the conventions that an external asset must satisfy. This document holds rules and contracts. It deliberately holds no content: the palette, the footprint numbers, and the delivery order belong to the visual content plan.

## 1. Core principle

Gameplay mechanics determine what an object does. The visual implementation determines how it looks. Replacing a visual must never change gameplay rules or stats.

- The entity owns health, speed, damage, range, cooldowns, movement, target selection, and interaction.
- The visual owns geometry, materials, animation, effects, orientation, and attachment points.
- The entity reaches the visual only through a contract, never through a concrete `Mesh`, a bone name, or a GLB node name.

## 2. Entity and visual

### Gameplay entity

A tower holds its type, cost, range, damage, fire interval, targeting rules, and cooldown state. An enemy holds its type, health, speed, armor or resistances, reward, route, and progress along it. None of these values live inside a 3D model or depend on its geometry.

### Visual implementation

The visual implementation provides the root `THREE.Object3D`, geometry and materials, animation, orientation, the attachment points it needs, its reaction to gameplay events, and disposal of its resources.

Rules:

- The gameplay simulation never imports a render module.
- Gameplay code never reads a mesh, a material, a texture path, or a bone name.
- A visual can be swapped without touching the entity that uses it.

## 3. Two layers of the visual layer

**Registry layer — generic.** `VisualKey` → `VisualInstance`. Used for props, environment, decorations, and any content with no special behavior. Implemented by TD-110.

**Category layer — specific.** `TowerVisual`, `EnemyVisual`, `EnvironmentVisual`. Adds the commands and queries only that category needs: aiming, attack and death reactions, the muzzle position. Implemented together with the first feature that needs it — the enemy interface arrives with TD-102, the tower interface with TD-103 and TD-104.

Why two layers: one universal interface would either be too small to answer a real query (where does the projectile spawn?) or too broad, padded with optional methods that most content never uses.

## 4. Contracts

```ts
type VisualKey = string;

// Registry layer
interface VisualInstance {
  object: THREE.Object3D;
  update?(state: VisualState, deltaSeconds: number): void;
  dispose(): void;
}

// Category layer
interface TowerVisual {
  root: THREE.Object3D;
  getMuzzlePosition(): THREE.Vector3;
  aimAt(target: THREE.Vector3): void;
  playAttack(): void;
  setSelected?(selected: boolean): void;
  dispose(): void;
}

interface EnemyVisual {
  root: THREE.Object3D;
  setMoving?(moving: boolean): void;
  playDeath?(): void;
  dispose(): void;
}

interface EnvironmentVisual {
  root: THREE.Object3D;
  dispose(): void;
}
```

Rules:

- These types live in `src/render/`. The simulation and the content definitions never import them.
- A method is optional only when the behavior is genuinely absent for that category.
- `dispose()` is mandatory: geometry, materials, textures, and listeners are released.
- The health bar reads the health ratio from the state snapshot, not through a visual command. The visual only provides the `health_bar` attachment point.
- The visual layer never decides gameplay outcomes. It observes state and events.

## 5. Factories and providers

- Visual creation lives in factories, never in gameplay code. Gameplay code does not load a GLB, look up a mesh by name, or choose a model file.
- The registry maps keys to factories and resolves a key to a visual. An unknown key returns a clearly visible fallback placeholder instead of throwing.
- A factory is the only place that knows whether a key is procedural or loaded from GLB.

```ts
interface VisualFactory {
  create(key: VisualKey, options?: VisualOptions): VisualInstance;
}
```

Loading model:

- MVP factories are synchronous and all content is procedural.
- GLB assets are loaded once before the scene starts; factories stay synchronous.
- Loading a variant that was not preloaded happens asynchronously at selection time — post-MVP only.

## 6. Visual variants and player choice

A variant is a second axis over a content type: `visualKey` identifies the type, `variantId` identifies one appearance of it, for example `archer_tower_default` or `archer_tower_stone`.

Rules:

1. All variants of one type implement the same visual interface.
2. A selection changes appearance only — never damage, range, fire interval, health, cost, or any other stat.
3. Every variant has a stable identifier.
4. The variant catalog lives in content configuration, not in gameplay code.
5. A missing or failed variant falls back to the default variant.
6. A selection may be stored in player settings once saves exist.

Sequence: one procedural implementation → one GLB swap → a second variant of the same type → a preview and selection UI → persistence. Player-facing customization is not part of the first MVP.

## 7. Conventions for external assets

### Scale and coordinates

- One game unit equals one world unit.
- One forward axis for characters and towers: +Z.
- The base of a model sits at its local origin.
- Scale and orientation are verified after the GLB export.

### Attachment points

Named points or nodes, required only where the content needs them:

| Name | Purpose | Needed by |
| --- | --- | --- |
| `muzzle` | Where a projectile leaves the model | Towers |
| `aim_target` | The point the model aims with | Towers, enemies |
| `health_bar` | Where the health bar is drawn | Enemies |
| `ground` | The point the model stands on | Enemies, props |
| `projectile_spawn` | Where a visual projectile appears | Towers |

Trees, rocks, and other static props usually need none of these.

### Animation clips

Clip names are agreed per category: `idle`, `walk`, `attack`, `death`. A missing clip is handled gracefully: the visual plays nothing and the game continues.

### Optimization

- Avoid heavy geometry.
- Reuse loaded geometry and materials where it is safe to do so.
- Do not duplicate heavy resources without need.
- Dispose geometry, materials, and textures correctly.
- Check performance with many identical objects on screen; use instancing for repeated props.

## 8. Footprint and pivot conventions

- Every visual has a footprint that matches its gameplay contract: an enemy body size, a tower base radius, a prop footprint.
- Model scale, pivot, and orientation are fixed per content category.
- A model that does not match its footprint is rejected in review or by content validation.
- Changing a footprint is a content change and needs a new versioned key — never a silent swap.

The concrete numbers per category are in the visual content plan.

## 9. Upgrade rules

1. **Stable keys.** `enemy.orc`, `tower.archer`, `prop.tent` remain the contract; the implementation behind a key can change from a cone to a GLB model.
2. **One adapter boundary.** Simulation and content never import render modules, so visual changes cannot reach combat or economy code.
3. **Footprint conventions.** Fixed per category and validated on every swap.
4. **Fallback visuals.** A missing or broken asset renders a placeholder, so the game stays playable.
5. **Visual-agnostic tests.** Path progress, targeting, damage, rewards, leaks, and waves are tested without a renderer. A visual swap requires no test change.
6. **Visual smoke checks.** Every visual change is checked in the browser for silhouette, readability, scale, animation timing, and frame rate.
7. **Versioned keys on a silhouette change.** A new footprint means a content change, not a silent asset swap.

## 10. Implementation stages

| Stage | What happens | Backlog |
| --- | --- | --- |
| A — Core MVP | Procedural map, one tower, one enemy, movement and attack; entity and visual separated as far as these objects need | TD-101, TD-102, TD-103, TD-104, TD-110, TD-111, TD-112 |
| B — Swapability proof | One tower modeled in Blender, exported to GLB, plugged in through the same interface; shot, rotation, projectile origin, and scale verified unchanged | TD-608 |
| C — Asset expansion | Models for the remaining towers, enemies, and environment; procedural versions kept as placeholders, fallbacks, and test variants | TD-404, TD-606 |
| D — Variants | Several external variants for one type, a preview and selection UI, and persistence of the choice | post-MVP |

## 11. Readiness criteria

The visual architecture is proven when:

1. A gameplay entity does not depend on a concrete visual class.
2. A procedural model is replaced by a GLB model through a factory.
3. After the replacement, damage, targeting, movement, and the other gameplay rules need no changes.
4. The visual provides the attachment points and event reactions the content needs.
5. A failed GLB load does not break the game.
6. An alternative model of the same content type can be added without changing its stats.
7. A player variant selection affects appearance only.

## 12. Definition of done for a visual upgrade

- The same `visualKey` is used, or a documented content change explains the new footprint.
- Simulation code and its tests are unchanged.
- The model matches the gameplay footprint and stays readable at the default camera.
- Geometry, materials, textures, and listeners are disposed correctly.
- The visual smoke check and the performance budget pass.
- No new dependency or asset pipeline is introduced without an approved backlog item.

## 13. What not to build in advance

- A universal plugin system for every possible asset.
- A model editor or an asset browser inside the game.
- Player-facing customization in the first MVP.
- Gameplay stats inside Blender.
- Gameplay math bound to concrete mesh or bone names.
- Dozens of interfaces before a real need appears.
- Do not delete the procedural models once GLB assets arrive: they remain placeholders, fallbacks, and test implementations.

## 14. Related documents

- [`plan-visual-content.md`](plan-visual-content.md) — project-specific content: keys, palette, kit, footprints, budgets, the visual lab, and the order of work.
- [`ARCHITECTURE.md`](ARCHITECTURE.md) — module boundaries and data contracts for the whole project.
- [`BACKLOG.md`](BACKLOG.md) — the delivery order this architecture serves.

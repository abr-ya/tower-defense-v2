# Architecture

## Stack

- TypeScript with strict type checking
- Three.js for the scene, camera, lights, models, and visual effects
- Vite for development and browser builds
- Vitest for simulation unit tests
- Web Audio API for sound playback
- Browser-only runtime; no backend, accounts, or server persistence

## Core constraint

The gameplay simulation is plain TypeScript. It owns enemy movement, health, damage, targeting, cooldowns, wave scheduling, economy, and win/lose state. It must not import Three.js, touch the DOM, read browser storage, or play audio directly.

Rendering, input, sound, and persistence are adapters around the simulation:

```
input -> simulation update -> state snapshot -> renderer / HUD / audio
```

The renderer may interpolate and animate freely, but it must not decide gameplay outcomes.

## Module boundaries

| Module | Responsibility | Must not |
| --- | --- | --- |
| Game loop | Advance simulation with a clamped delta, trigger rendering, expose reset/pause | Own map or combat rules |
| Map / Level | Provide waypoint routes, spawn points, goal, and tower pad definitions | Import enemy or tower implementations |
| Enemy system | Spawn, move along a route, track health and statuses, apply damage, die, report a leak | Know about meshes, materials, or HUD DOM |
| Tower system | Placement validation, target acquisition, cooldowns, attack decisions | Assume a specific map geometry |
| Projectile / Combat | Projectile flight, hit resolution, damage, area effects, reward events | Render particles directly |
| Wave system | Wave definitions, spawn schedule, inter-wave pauses, completion detection | Own enemy stats |
| Economy | Money, tower costs, kill rewards, affordability | Store rendering state |
| UI / HUD | Display lives, money, wave, remaining enemies, tower shop, overlays | Mutate simulation state directly |
| Audio | Subscribe to gameplay events and play sounds | Influence gameplay |
| Effects | React to combat and spawn/death events with particles and light flashes | Own damage values |

## Suggested source layout

This is a starting layout, not a mandate. Extend it only when a concrete need appears.

```
src/
  main.ts          # bootstrap: create state, adapters, loop
  game/            # simulation: state, enemies, towers, combat, waves, economy
  content/         # typed definitions: enemies, towers, waves
  map/             # map data, waypoint routes, tower pads
  render/          # Three.js scene, camera, models, materials, resize
  ui/              # HUD, tower shop, victory/defeat overlays
  audio/           # event-driven sound manager
  effects/         # particles, light flashes, pooled visual effects
tests/             # Vitest tests for simulation and content validation
```

## Data contracts

The exact fields may evolve, but these shapes define the intended separation.

```ts
interface EnemyDefinition {
  id: string;
  name: string;
  hp: number;
  speed: number;
  armor: number;
  flying: boolean;
  reward: number;
  leakDamage: number;
  visualKey: string;
}

interface TowerDefinition {
  id: string;
  name: string;
  cost: number;
  range: number;
  fireInterval: number;
  damage: number;
  projectileSpeed: number;
  targetsAir: boolean;
  effect: "single" | "area" | "slow" | "pierce";
  visualKey: string;
}

interface WaveGroup {
  enemyId: string;
  count: number;
  interval: number;
  delay: number;
  lane?: "north" | "south";
}

interface WaveDefinition {
  id: number;
  phase: "day" | "sunset" | "night";
  groups: WaveGroup[];
}

interface MapDefinition {
  id: string;
  routes: WaypointRoute[];
  pads: PadDefinition[];
  goal: WorldPoint;
}
```

Rules:

- Definitions contain no Three.js objects, materials, or DOM references.
- Adding an enemy, tower, or wave should normally require configuration plus a visual key, not a new switch in core combat code.
- Content validation tests should reject duplicate IDs, missing visual keys, and impossible wave schedules.

## Visual layer

- The visual layer follows [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md): the generic registry layer resolves a `visualKey` to a visual, and a per-category interface (`TowerVisual`, `EnemyVisual`) is added only when a feature needs it.
- Concrete content — keys, palette, footprints, budgets, and the order of work — is planned in [`plan-visual-content.md`](plan-visual-content.md).

## Combat and status rules

- Targeting selects a valid enemy in range, normally the one furthest along its route.
- Towers declare whether they can target flying enemies. Ground-only towers ignore them.
- Armor reduces incoming damage according to a configurable rule; armored enemies are specifically resistant to arrow damage.
- Slow effects have a factor, duration, and refresh rule. Stacking must be explicit and tested.
- Area damage uses a radius and an explicit falloff rule where applicable.
- A kill grants its reward exactly once. A leak applies its castle damage exactly once.
- Damage, rewards, and leaks are simulation events that the renderer and audio layers may observe.

## Map and rendering

- The map exposes waypoint routes and tower pads as data. Enemy movement samples the route; tower placement uses pads.
- The first playable map slice follows the prototype fragment analyzed in [`MAP-REFERENCE.md`](MAP-REFERENCE.md): one lane from a bridge to the castle gate, four pads for the MVP, and placeholder-friendly geometry.
- The test map may be a flat plane with a simple road. The full map adds terrain, river, bridges, castle walls, and decorations without changing route or pad contracts.
- Repeated props such as trees and rocks should use instancing or shared geometry.
- Cap device pixel ratio and keep shadow and light counts bounded, especially at night.
- Placeholder geometry is acceptable until the polish stage; readability of roads, enemies, and range is not.

## Audio and effects

- Audio is event-driven: shoot, hit, death, leak, wave start, victory, defeat, and later ambience/music.
- Audio unlock happens on the first user gesture to satisfy browser autoplay rules.
- Visual effects subscribe to combat events and use pooled objects to avoid per-frame allocations.
- Effects never change damage, cooldowns, or movement.

## Testing strategy

- Unit-test simulation logic with Vitest: path progress, targeting filters, damage and armor, rewards, leaks, wave scheduling, economy, and status effects.
- Validate content definitions with tests.
- Manual smoke tests cover rendering, camera, input, animation, audio, and visual readability.
- Deferred manual checks are recorded in [`VERIFICATION-BACKLOG.md`](VERIFICATION-BACKLOG.md).

## Performance targets

- Target 60 FPS on a typical desktop browser at the default scene complexity.
- Degrade gracefully on lower-end devices by capping pixel ratio, shadows, and dynamic lights.
- Keep enemy and projectile counts bounded by wave design.
- Profile the night scene separately, because torches and local lights are the most expensive visual layer.

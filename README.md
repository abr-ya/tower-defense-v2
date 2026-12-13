# Tower Defence

Browser-based 3D tower defence game built with TypeScript and Three.js. The player defends the castle gates from orcs and goblins emerging from a dark forest. Two roads cross the river on separate bridges and converge at the gate. Towers are built on pads along the roads, and twelve waves carry the battle from day through sunset into night, when torches and local light sources become important.

## Project status

Stage 1 is in progress: the prototype map, reference dressing, enemy runtime, tower placement, tower combat, placement ghost preview, wave lifecycle, match end/restart, and MVP combat cues with mute are in place. TD-109 (background music and placeholder sound set) is the next item.

## Development approach

- Working mechanics before visual polish. Placeholder geometry and materials are expected early.
- Every stage must produce a runnable, playable build.
- A vertical slice is more valuable than many unfinished stubs.
- Architecture grows only when a real need appears. Gameplay logic stays independent from concrete models and decorations.
- Enemy, tower, wave, and map content stays in typed data/configurations rather than scattered conditionals.
- Sound is introduced early with simple cues and polished later.
- The map supplies waypoint routes and tower pads; gameplay logic must not depend on a specific map geometry.

## Technology stack

- TypeScript with strict type checking
- Three.js for 3D rendering, scene, camera, lights, and visual effects
- Vite for local development and browser builds
- Vitest for simulation unit tests
- Web Audio API for sound playback (no audio framework unless explicitly approved)
- Browser-only runtime; no backend, accounts, or server persistence

Gameplay simulation remains independent from Three.js, the DOM, browser APIs, persistence, and audio.

## MVP scope (Stage 1)

- One flat map with a single visible road, a spawn point, a goal, and four fixed tower pads
- One basic archer tower with manual placement on empty pads
- One basic enemy type spawning one or two units at a time
- Enemy waypoint movement, health display, and castle-life loss when an enemy reaches the goal
- Automatic target selection, projectiles, damage, death, and a kill reward
- A start-wave button, minimal victory/defeat, castle lives, money, and wave HUD
- Simple shoot, hit, and enemy-death sounds, plus one looping background track
- A repeatable game loop without a page reload

Out of the first MVP: the second road, river and bridges, the castle, additional enemy and tower types, twelve waves, day/sunset/night lighting, torches, per-phase music and ambience, complex animations, tower upgrades, advanced economy, full menus, and progress saving.

## Roadmap

| Stage | Outcome |
| --- | --- |
| 0 | Project scaffold, base scene, game loop, minimal HUD |
| 1 | Core MVP: one road, one enemy, one tower, complete loop |
| 2 | Five enemy types, data-driven enemy content, twelve-wave system |
| 3 | Four tower types: archers, catapult, ice mage, ballista |
| 4 | Full map: two roads, river, two bridges, castle gate, final pads |
| 5 | Day, sunset, and night lighting, torches, local light effects |
| 6 | Full audio, visual effects, animation, UI polish, balance and QA |

## Development

Use Node.js LTS and install dependencies:

```bash
npm install
```

Run the game locally with `npm run dev`. Before submitting a change, run:

```bash
npm run check
```

This runs lint, typecheck, tests, and the production build in order; the individual scripts remain available for shorter loops. Use `npm run preview` to serve the production build after `npm run build`. For stage-level manual checks, use [`docs/SMOKE-CHECKLIST.md`](docs/SMOKE-CHECKLIST.md).

## Documentation

- [`docs/PROJECT.md`](docs/PROJECT.md) — product vision, principles, MVP, and scope boundaries
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — stack, module boundaries, data contracts, and testing strategy
- [`docs/BACKLOG.md`](docs/BACKLOG.md) — ordered, concrete delivery items
- [`docs/VERIFICATION-BACKLOG.md`](docs/VERIFICATION-BACKLOG.md) — deferred manual checks
- [`docs/SMOKE-CHECKLIST.md`](docs/SMOKE-CHECKLIST.md) — reusable stage acceptance checklist
- [`docs/plan-visual-content.md`](docs/plan-visual-content.md) — visual content plan: visual keys, palette, footprints, prototype workflow, and upgrade paths
- [`docs/VISUAL-ARCHITECTURE.md`](docs/VISUAL-ARCHITECTURE.md) — visual layer rules: entity and visual separation, interfaces, factories, variants, and asset conventions
- [`docs/BLENDER-ASSETS.md`](docs/BLENDER-ASSETS.md) — Blender asset workflow, variant policy, metrics template, and object index
- [`docs/research/blender/`](docs/research/blender/) — dated Blender research reports

Repository workflow and agent rules are in [`AGENTS.md`](AGENTS.md).

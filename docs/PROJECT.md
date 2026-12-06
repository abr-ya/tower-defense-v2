# Project

## Vision

Tower Defence is a browser-based 3D game in which the player defends the gates of a castle from orcs and goblins coming out of a dark forest. Two roads leave the forest, each crosses the river on its own bridge, and both converge at the castle gate. Tower pads line the roads. The player builds and combines four tower types to stop five enemy types across twelve waves.

The battle moves from day through sunset into night. At night, torches, local light sources, and combat effects carry the atmosphere, while the player must still read the roads and make tactical decisions.

## Design principles

1. **Working mechanics before visual polish.** Early stages may use simple geometry, primitive materials, and a placeholder map.
2. **Every stage produces a playable build.** After each increment, the project can be opened and the result checked.
3. **A vertical slice beats many stubs.** One tower that detects, shoots, and damages an enemy is more valuable than four unfinished towers.
4. **Do not over-architect.** Add abstractions when a real need appears, but keep gameplay logic independent from concrete models and decorations.
5. **Content lives in data.** Enemy, tower, and wave characteristics are typed configurations, not scattered conditionals.
6. **Sound early, polish late.** Add simple cues for shooting, hits, and enemy death in the first prototype; replace and expand them later.
7. **The map starts provisional.** Routes are waypoint sequences and tower pads are separate game objects, so the test map can be replaced without rewriting core logic.

## Content targets for v1

| Area | Target |
| --- | --- |
| Map | Dark forest, two roads, river, two bridges, castle walls and gate, tower pads along both roads |
| Towers | Archers, catapult, ice mage, ballista |
| Enemies | Orc, fast goblin, armored orc, flying wyvern, ogre chieftain |
| Waves | Twelve waves: five day, three sunset, four night |
| Atmosphere | Day/sunset/night lighting, torches, local light sources, combat light effects |
| Audio | Distinct tower and enemy sounds, impacts, defeat, ambience, music transitions |

## MVP (Stage 1)

The first MVP is deliberately narrow:

- A flat map with one clearly visible road, one spawn point, one goal, and four fixed tower pads.
- A visual-only dressing pass based on `docs/map-ref-1.jpg`: cliffs, river and waterfall, stone bridge, castle gate, forest, camp props, and a reference-style archer watchtower.
- One basic enemy type, spawned one or two at a time, moving along a predefined route.
- Enemy health display. An enemy reaching the goal removes one castle life.
- One basic archer tower. The player selects it and places it on a free pad.
- Automatic target acquisition within range, shooting, projectile travel, damage, death, and removal.
- A simple start-wave button, minimal victory/defeat, castle lives, money, and a kill reward.
- Simple shoot, hit, and enemy-death sounds, plus one looping background track.
- A complete loop that can be repeated without reloading the page.

The MVP does not include the second road, gameplay river crossings, castle systems, additional enemy or tower types, twelve waves, day/night lighting, dynamic torch lighting, per-phase music and ambience, complex animations, upgrades, advanced economy, full menus, or progress saving. Visual-only placeholders for the river, bridge, castle gate, and torches are allowed in the slice.

## MVP success criteria

The first MVP is successful when the player can:

1. Start the appearance of one or two monsters.
2. Place a tower on one of the four pads.
3. Watch the tower independently acquire a target and attack.
4. Destroy a monster and receive a reward.
5. Let a monster reach the end of the road and lose a castle life.
6. Repeat the game loop.

This is the minimum game. Everything else is a sequential extension of a working foundation.

## Scope boundaries

### Out of the first MVP

- Two roads and gameplay-relevant river crossings
- A playable castle and castle systems; a visual gate placeholder is allowed
- Enemy types other than the basic one
- Tower types other than the basic one
- Twelve waves
- Day, sunset, and night
- Dynamic torch lighting and complex lighting; emissive torch props are allowed
- Complex animations
- Tower upgrades and branching improvements
- Complex economy
- Full menu and progress saving

### Post-v1 candidates

These are intentionally unscheduled and require a new backlog item before implementation:

- Tower upgrades and branching improvements
- A deeper economy with multiple resources or meta-progression
- A full menu, settings, and saved progress
- Additional maps or a campaign
- Touch controls if the target expands to mobile browsers

## Delivery stages

| Stage | Goal | Status |
| --- | --- | --- |
| 0 | Project scaffold, base scene, loop, HUD | Complete (5/5) |
| 1 | Core MVP: one road, one enemy, one tower | In progress (14/17) |
| 2 | Enemy roster and twelve-wave system | Not started |
| 3 | Four tower types and first balance pass | Not started |
| 4 | Full two-road map with river, bridges, castle | Not started |
| 5 | Day/sunset/night lighting and atmosphere | Not started |
| 6 | Audio, effects, animation, UI polish, final QA | Not started |

Concrete tasks, dependencies, and acceptance criteria are in [`BACKLOG.md`](BACKLOG.md).

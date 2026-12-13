# Backlog

One backlog item equals one OpenSpec change and one review cycle. Work top-down inside a milestone, and do not start a milestone until the previous one is accepted. If an item grows beyond a reviewable change, split it before implementation.

Status values: `TODO`, `IN PROGRESS`, `BLOCKED`, `DONE`.
Priority: `P0` is on the first MVP path, `P1` is core game content, `P2` is atmosphere and polish.

**Current focus:** TD-109.

**Visual content plan:** [`plan-visual-content.md`](plan-visual-content.md) describes how visuals are authored for this project — the `visualKey` registry, the shared palette, gameplay footprints, the prototype workflow, and the placeholder → final upgrade ladder. The backlog keeps the source of truth for *when* work happens; the plan is the vocabulary and the rules for *how* it is built.

**Visual architecture:** [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) holds the rules and contracts of the visual layer — entity and visual separation, interfaces, factories, variants, asset conventions, implementation stages, and readiness criteria.

## Milestones

| Milestone | Plan stage | Outcome | Status |
| --- | --- | --- | --- |
| 0 | Stage 0 | Project scaffold, base scene, loop, minimal HUD | Complete (5/5) |
| 1 | Stage 1 | Core MVP: one road, one enemy, one tower | In progress (15/18) |
| 2 | Stage 2 | Enemy roster and twelve-wave system | Not started |
| 3 | Stage 3 | Four tower types and first balance pass | Not started |
| 4 | Stage 4 | Full two-road map with river, bridges, castle | Not started |
| 5 | Stage 5 | Day/sunset/night lighting and atmosphere | Not started |
| 6 | Stage 6 | Audio, effects, animation, UI polish, final QA | In progress (1/9) |

## Milestone 0 — Project and technical shell

### TD-001 — Project scaffold and quality gates

- **Status:** DONE · **Priority:** P0 · **Depends on:** —
- **Scope:** Initialize the npm project, strict TypeScript, Vite, Three.js, Vitest, and ESLint. Add `dev`, `build`, `preview`, `lint`, `typecheck`, and `test` scripts. Create a minimal `src/main.ts` that mounts a canvas.
- **Done when:** a clean install works; `npm run dev` serves a blank canvas; `npm run build`, `npm run typecheck`, `npm run lint`, and `npm run test` pass; no TypeScript errors in application code.
- **OpenSpec change:** `td-001-project-scaffold`
- **Archived:** `openspec/changes/archive/2026-11-29-td-001-project-scaffold/`

### TD-002 — Base 3D scene

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-001
- **Scope:** Create the renderer, perspective camera, ambient and directional light, ground plane, color management, and resize handling with a capped device pixel ratio.
- **Done when:** the scene renders without console errors; resizing preserves aspect ratio and does not distort the view; the renderer cleans up on hot reload.
- **OpenSpec change:** `td-002-base-scene`
- **Archived:** `openspec/changes/archive/2026-11-30-td-002-base-scene/`

### TD-003 — Game loop and state shell

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-002
- **Scope:** Add a loop that updates simulation with a clamped delta and renders separately. Introduce `GameState` with phase, castle lives, money, and wave number, plus a reset hook.
- **Done when:** the loop advances state independently of frame rate; reset restores initial values; a unit test covers state reset.
- **OpenSpec change:** `td-003-game-loop-state`
- **Archived:** `openspec/changes/archive/2026-12-02-td-003-game-loop-state/`

### TD-004 — Minimal HUD

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-003
- **Scope:** Add a DOM/CSS overlay for castle lives, money, wave number, a start-wave button, and a short status message. Subscribe it to state changes.
- **Done when:** the HUD reflects state updates; the start button is disabled while a wave is active; the layout holds at different window sizes.
- **OpenSpec change:** `td-004-minimal-hud`
- **Archived:** `openspec/changes/archive/2026-12-02-td-004-minimal-hud/`

### TD-005 — Test and smoke baseline

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-001, TD-003
- **Scope:** Harden the existing test baseline with an aggregate `npm run check` gate, strict test discovery, a reusable smoke checklist template, and a clean-checkout verification.
- **Done when:** `npm run check` and `npm run test` pass in a clean checkout; the smoke checklist exists and is referenced by the workflow; results are recorded in the verification backlog.
- **OpenSpec change:** `td-005-test-smoke-baseline`
- **Archived:** `openspec/changes/archive/2026-12-02-td-005-test-smoke-baseline/`

## Milestone 1 — Core MVP

### TD-101 — Single-road map and tower pads

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-002, TD-003
- **Scope:** Define a map with one polyline route, one spawn point, one goal, and four fixed tower pads. Render ground and road from map data. Keep the map definition free of Three.js types.
- **Done when:** the route can be sampled for movement; four pads are exposed to placement logic; the road visually matches the waypoints; no rendering types leak into map data.
- **OpenSpec change:** `td-101-single-road-map`
- **Archived:** `openspec/changes/archive/2026-12-03-td-101-single-road-map/`

### TD-110 — Visual registry and fallback

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-101
- **Scope:** Add a typed `visualKey` set and a render-side registry/factory that resolves a key to a procedural visual and returns a clearly visible placeholder for an unknown key. Register one or two starter keys to prove the path end to end. Rendering stays an adapter: no simulation, content, or map module imports Three.js. Palette, footprints, the visual lab, and the decoration layer are handled by TD-111 and TD-112.
- **Done when:** every registered key creates and disposes a visual without errors; an unknown key renders a visible fallback instead of throwing; unit tests cover registry lookup, fallback, and disposal; no non-render module imports Three.js.
- **OpenSpec change:** `td-110-visual-registry`
- **Archived:** `openspec/changes/archive/2026-12-03-td-110-visual-registry/`
- **Note:** First slice of the split visual-foundation work. Prerequisite for TD-111, TD-112, and every later visual item.

### TD-111 — Visual kit, palette, footprints, and lab

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-110
- **Scope:** Add the shared visual kit: a small palette, a fixed material set, and written gameplay footprints (scale, pivot, forward axis) per content category. Add a dev-only visual lab page that renders every registered key on a grid with a footprint ring and scale reference, using the same registry and factories as the game. The lab is not reachable in the normal game flow and never touches simulation state.
- **Done when:** all visuals use the shared palette and material set; each content category has a written footprint and pivot convention; the lab lists every registered key and shows silhouette, scale, and pivot; no duplicate render path or simulation state is used.
- **OpenSpec change:** `td-111-visual-kit-lab`
- **Archived:** `openspec/changes/archive/2026-12-03-td-111-visual-kit-lab/`
- **Note:** Second slice of the split visual-foundation work. The authoring rules are in [`plan-visual-content.md`](plan-visual-content.md).

### TD-112 — Decoration layer in map data

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-110
- **Scope:** Add a separate decoration layer for the map so props stay out of the gameplay `MapDefinition`. Anchors carry a `visualKey`, position, rotation, scale, and optional seed; `MapDefinition` remains about bounds, routes, pads, spawn, goal, and road width. Add validation and tests for the anchors. No rendering content is added in this item.
- **Done when:** decoration anchors live in a decoration layer rather than `MapDefinition`; invalid or missing keys are caught by validation; map data still contains no Three.js types; tests cover the new contract.
- **OpenSpec change:** `td-112-decoration-layer`
- **Archived:** `openspec/changes/archive/2026-12-03-td-112-decoration-layer/`
- **Note:** Third slice of the split visual-foundation work. TD-108 and the later visual items consume this layer.

### TD-108 — Reference terrain shell

- **Status:** DONE · **Priority:** P1 · **Depends on:** TD-101, TD-110, TD-111, TD-112
- **Scope:** Build the terrain shell of the single-lane slice from `docs/map-ref-1.jpg`: meadow terraces, cliff edges, ground patches, and the island silhouette. Keep the road, four pads, spawn, and goal unobstructed. Use instancing or shared geometry for repeated ground detail. Add no river, bridge, castle, forest, camp props, simulation, or gameplay rules; those follow in TD-113–TD-115.
- **Done when:** at gameplay camera distance the terrain reads like the reference; the road and all four pads stay visible and unblocked; terrain objects are instanced or share geometry; no console errors or frame-rate regression; the manual check is recorded in the verification backlog.
- **OpenSpec change:** `td-108-reference-terrain`
- **Archived:** `openspec/changes/archive/2026-12-04-td-108-reference-terrain/`
- **Note:** First slice of the split reference-dressing work. Water and bridge, castle gate, and forest/camp props follow in TD-113–TD-115.

### TD-113 — Water and stone bridge

- **Status:** DONE · **Priority:** P1 · **Depends on:** TD-108, TD-112
- **Scope:** Add the river, waterfall, and stone bridge from the reference slice, aligned with the route crossing. Water and bridge are visual only: no gameplay rules, collision, pathing changes, or second road. Keep the road and pads readable and unobstructed.
- **Done when:** the river and bridge align with the route; the waterfall is readable; the bridge does not hide the road or pads; no simulation changes; the manual check is recorded.
- **OpenSpec change:** `td-113-water-bridge`
- **Archived:** `openspec/changes/archive/2026-12-05-td-113-water-bridge/`
- **Note:** Second slice of the split reference-dressing work.

### TD-114 — Castle gate

- **Status:** DONE · **Priority:** P1 · **Depends on:** TD-108, TD-112
- **Scope:** Add the castle gate visual at the goal: gate, stairs, banners, and torches. It is a visual goal marker, not a castle system; no victory, gate health, or gameplay rules. Keep the goal and route endpoint readable.
- **Done when:** the gate reads as the route destination; stairs and banners align with the goal; torches are emissive props without dynamic lighting; no simulation changes; the manual check is recorded.
- **OpenSpec change:** `td-114-castle-gate`
- **Archived:** `openspec/changes/archive/2026-12-05-td-114-castle-gate/`
- **Note:** Third slice of the split reference-dressing work.

### TD-115 — Forest and camp props

- **Status:** DONE · **Priority:** P1 · **Depends on:** TD-108, TD-112
- **Scope:** Add the forest and camp dressing from the reference: pines, boulders, ruins, tents, fences, cart, and lamps. Use instancing or shared geometry for repeated props. Props frame the play area and never hide the road, pads, spawn, or goal.
- **Done when:** the slice reads as a forest camp; repeated props use instancing or shared geometry; road and pads stay clear; no console errors or frame-rate regression; no simulation changes; the manual check is recorded.
- **OpenSpec change:** `td-115-forest-camp-props`
- **Archived:** `openspec/changes/archive/2026-12-05-td-115-forest-camp-props/`
- **Note:** Fourth slice of the split reference-dressing work.

### TD-102 — Enemy movement, health, and leaks

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-101, TD-003
- **Scope:** Add an enemy runtime entity with waypoint movement, speed, health, a world-space health bar, and a goal leak that removes one castle life and despawns the enemy. Add a debug control to spawn one or two enemies.
- **Done when:** an enemy follows the route and faces its travel direction; health is visible; a leak reduces lives exactly once; the enemy is removed; unit tests cover path progress and leak handling.
- **OpenSpec change:** `td-102-enemy-movement-health`
- **Archived:** `openspec/changes/archive/2026-12-05-td-102-enemy-movement-health/`

### TD-103 — Tower placement on pads

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-101, TD-004, TD-111
- **Scope:** Add one basic archer tower prototype with a reference-style wooden watchtower visual, a tower shop button, pad selection, cost deduction, occupancy checks, invalid-placement feedback, and cancel behavior.
- **Done when:** a tower can be placed only on an empty pad with enough money; the cost is deducted exactly once; occupied pads and insufficient funds are rejected with feedback; the placed tower is visible and recognizable as the wooden watchtower.
- **OpenSpec change:** `td-103-tower-placement`
- **Archived:** `openspec/changes/archive/2026-12-05-td-103-tower-placement/`

### TD-104 — Tower combat, projectiles, and rewards

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-102, TD-103
- **Scope:** Implement range checks, target selection by route progress, fire interval, projectile travel, hit damage, death removal, and a kill reward. The MVP archer can target air so later flying enemies are supported.
- **Done when:** a tower acquires and kills an enemy; the reward is granted exactly once; projectiles are visible; a tower with no valid target stays idle; unit tests cover targeting, damage, and reward.
- **OpenSpec change:** `td-104-tower-combat`
- **Archived:** `openspec/changes/archive/2026-12-05-td-104-tower-combat/`

### TD-116 — Tower placement ghost preview

- **Status:** DONE · **Priority:** P1 · **Depends on:** TD-103
- **Scope:** After the player activates the build control, show a translucent ghost of the archer watchtower that follows the pointer and snaps to a hovered pad. Add a non-mutating placement check and use it to switch the ghost and cursor between neutral, allowed, and denied states: an empty affordable pad is allowed, an occupied or unaffordable pad is denied, and ground outside pads is neutral. Use transparency plus a colored pad ring and an allowed/not-allowed cursor rather than changing the tower's size. The ghost never mutates money or towers, is removed on placement, cancellation, or teardown, and is not raycast as a pad.
- **Done when:** build mode shows the ghost; valid pads show the allowed state; occupied or unaffordable pads show the denied state; the pointer outside pads shows neutral; clicking a valid pad still places exactly one tower; the ghost disappears after success or cancellation; `canPlace` and ghost state are unit-tested; no console errors; the manual check is recorded.
- **OpenSpec change:** `td-116-placement-ghost-preview`
- **Archived:** `openspec/changes/archive/2026-12-06-td-116-placement-ghost-preview/`
- **Note:** Scheduled after TD-104. UX-only follow-up; no new placement rules beyond a non-mutating `canPlace`.

### TD-105 — Wave lifecycle and start button

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-102, TD-104
- **Scope:** Add a wave runtime and a working start-wave button. Starting a wave spawns a small group, tracks spawned and active enemies, and completes the wave when every spawned enemy is dead or has leaked. Keep phase, wave number, status, and button availability in sync, and return to idle so another wave can start. Do not add victory, defeat, overlays, or restart.
- **Done when:** the start button spawns a group; the wave completes reliably; the button is disabled during a wave and re-enabled after completion; another wave can start; unit tests cover spawning, completion, and repeat starts.
- **OpenSpec change:** `td-105-wave-lifecycle`
- **Archived:** `openspec/changes/archive/2026-12-06-td-105-wave-lifecycle/`
- **Note:** First slice of the split match-loop work. End states and restart follow in TD-117.

### TD-117 — Victory, defeat, and restart

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-105
- **Scope:** Add victory after the final MVP wave, defeat at zero castle lives, minimal victory/defeat overlays, and a restart that resets the game state, wave runtime, enemies, projectiles, towers, combat, views, and HUD. A completed or lost match can be replayed without a page reload.
- **Done when:** victory and defeat overlays appear correctly; restart clears every entity and restores lives, money, wave number, phase, and wave availability; the full loop is repeatable; reset paths are unit-tested.
- **OpenSpec change:** `td-117-match-end-restart`
- **Archived:** `openspec/changes/archive/2026-12-06-td-117-match-end-restart/`
- **Note:** Second slice of the split match-loop work; it completes the MVP loop.

### TD-106 — MVP sound cues

- **Status:** DONE · **Priority:** P0 · **Depends on:** TD-104
- **Scope:** Add an audio manager with shoot, hit, and enemy-death cues. Unlock audio on the first user gesture and expose a simple volume or mute control.
- **Done when:** cues play on the matching gameplay events; no autoplay errors occur before user interaction; mute works; audio does not affect simulation.
- **OpenSpec change:** `td-106-mvp-sound`
- **Archived:** `openspec/changes/archive/2026-12-13-td-106-mvp-sound/`

### TD-109 — MVP background music and placeholder sound set

- **Status:** TODO · **Priority:** P0 · **Depends on:** TD-106
- **Scope:** Add a typed sound-cue registry and route every cue through it by id, so gameplay code never names a file or a generator. Generate the simple combat cues procedurally (shoot, hit, death, leak, build, build error, wave start, victory, defeat, UI) and add one looping background track from a CC0 source. Record the full cue list, triggers, sources, licenses, and mix levels in `docs/AUDIO.md`, and keep the registry and that document in sync with a test. Audio stays an adapter: it observes simulation events and never influences them.
- **Done when:** the background track loops under gameplay and starts only after a user gesture; every documented cue plays on its event; mute and volume apply to music and cues alike; the cue list in `docs/AUDIO.md` matches the registry; no autoplay errors appear; the simulation is unaffected.
- **OpenSpec change:** `td-109-mvp-background-music`
- **Note:** Audio sources must be CC0 or ship with recorded attribution. Keeping the registry as the only place where a source is chosen is what makes the later quality pass (TD-607) a data change.

### TD-107 — MVP acceptance pass

- **Status:** TODO · **Priority:** P0 · **Depends on:** TD-117, TD-106, TD-109
- **Scope:** Play through the MVP, tune placeholder values, fix defects, and confirm all six success criteria from `PROJECT.md`.
- **Done when:** all six MVP criteria are confirmed; quality gates pass; known issues are documented; the verification backlog is updated.
- **OpenSpec change:** `td-107-mvp-acceptance`

### TD-118 — Audio lab and cue assignment

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-109
- **Scope:** Add a dev-only audio lab page similar to the visual lab. List every registered sound cue with its id, trigger, source or procedural recipe, license, and mix level; play and stop each cue; provide a master mute/volume control; and let a developer audition candidate sources and copy a proposed cue mapping without changing the game at runtime. The page must use the same sound-cue registry as the game, stay out of `dist`, and never touch simulation state.
- **Done when:** every registered cue is listed and auditionable; mute and volume work in the lab; a proposed mapping can be copied for the registry/docs; the game page and `dist` are unchanged; the manual lab check is recorded.
- **OpenSpec change:** `td-118-audio-lab`
- **Note:** Optional dev tool, planned after the MVP audio path exists. It is not required for TD-107 and does not replace TD-109's registry.

## Milestone 2 — Enemies and waves

### TD-201 — Data-driven enemy definitions

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-102
- **Scope:** Introduce typed enemy definitions with health, speed, armor, flying flag, reward, leak damage, and visual key. Add a factory and migrate the MVP enemy to the new model.
- **Done when:** a new enemy can be added through configuration; definitions contain no rendering types; content validation tests reject duplicate IDs and invalid values.
- **OpenSpec change:** `td-201-enemy-definitions`

### TD-202 — Orc, goblin, and armored orc

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-201
- **Scope:** Add the regular orc, fast goblin, and armored orc. Apply armor mitigation to arrow damage. Give each a distinct placeholder visual and HUD-independent stats.
- **Done when:** all three spawn, move, and die correctly; the armored orc takes reduced arrow damage; rewards and leak damage match configuration; tests cover armor mitigation.
- **OpenSpec change:** `td-202-ground-enemy-roster`

### TD-203 — Flying wyvern and air targeting

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-201, TD-104
- **Scope:** Add the wyvern with a flying flag and visual altitude. Filter targets by each tower's `targetsAir` capability.
- **Done when:** the wyvern follows the route above ground; ground-only towers ignore it; air-capable towers attack it; targeting-filter tests pass.
- **OpenSpec change:** `td-203-flying-wyvern`

### TD-204 — Ogre chieftain mini-boss

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-201, TD-202
- **Scope:** Add the ogre chieftain as a slow, high-health mini-boss with high leak damage, a larger reward, and a larger placeholder model.
- **Done when:** the ogre survives multiple hits and dies correctly; its reward and leak damage match configuration; it is visually distinguishable from regular enemies.
- **OpenSpec change:** `td-204-ogre-chieftain`

### TD-205 — Wave system and scheduling

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-201, TD-105
- **Scope:** Add data-driven wave definitions with groups of enemy type, count, interval, delay, and optional lane. Implement inter-wave pauses, wave start, completion detection, and remaining-enemy tracking.
- **Done when:** waves spawn in the configured order and complete reliably; the HUD shows the current wave and remaining enemies; scheduling tests pass.
- **OpenSpec change:** `td-205-wave-system`

### TD-206 — Twelve-wave schedule and difficulty curve

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-205, TD-202, TD-203, TD-204
- **Scope:** Configure twelve waves using the Stage 2 enemy roster, with gradually increasing pressure and rewards. Keep one road and one archer tower for this stage. Tag each wave as day, sunset, or night for later lighting work.
- **Done when:** twelve waves are configured and playable; a smoke run reaches the late waves; rewards support reasonable tower growth; no wave is empty or immediately trivial.
- **OpenSpec change:** `td-206-twelve-wave-schedule`

## Milestone 3 — Four tower types

### TD-301 — Tower definitions and tower shop

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-103, TD-104, TD-201
- **Scope:** Introduce typed tower definitions with cost, range, fire interval, damage, projectile speed, air targeting, effect type, and visual key. Build a four-slot tower shop with affordability states and a stats panel.
- **Done when:** tower behavior is driven by configuration; the shop shows costs and disabled states correctly; no hardcoded per-tower branches are required for basic stats.
- **OpenSpec change:** `td-301-tower-definitions-shop`

### TD-302 — Archer tower

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-301
- **Scope:** Convert the MVP tower into the archer tower: high fire rate, medium range, single-target damage, and both ground and air targeting. Its intended strength is sustained damage against normal orcs and fast goblins.
- **Done when:** archer stats match configuration; it is clearly distinct from the other towers and performs best against unarmored ground enemies in the balance pass; targeting and damage tests pass.
- **OpenSpec change:** `td-302-archer-tower`

### TD-303 — Catapult tower

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-301
- **Scope:** Add the catapult with slow reload, area damage, and ground-only targeting. Add an arcing projectile and a blast radius.
- **Done when:** a hit damages multiple ground enemies in the radius; flying enemies are ignored; the projectile arc and impact are readable; area-damage tests pass.
- **OpenSpec change:** `td-303-catapult-tower`

### TD-304 — Ice mage tower

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-301
- **Scope:** Add the ice mage with direct damage and a slow status effect. Define slow factor, duration, and refresh behavior. Support ground and air targets. Add one group-control option: an area slow or a brief freeze; implement the simpler option and document the choice.
- **Done when:** slowed enemies move at the configured reduced speed; the effect expires; refresh does not stack unintentionally; the group-control option can affect multiple enemies in its area; status tests pass and the effect is visually readable.
- **OpenSpec change:** `td-304-ice-mage-tower`

### TD-305 — Ballista tower

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-301, TD-203
- **Scope:** Add the ballista with high single-target damage, long range, and effectiveness against armored and large enemies. Record the air-targeting decision in config and docs; the initial proposal is ground-only so wyverns require other towers.
- **Done when:** the ballista deals high single-target damage and is effective against armored targets; its air capability is explicit and covered by a test; the decision is documented.
- **OpenSpec change:** `td-305-ballista-tower`

### TD-306 — Tower feedback and info panel

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-302, TD-303, TD-304, TD-305
- **Scope:** Add selected tower and pad highlight, range ring, firing recoil, muzzle and projectile feedback, tower stats panel, and sound hooks for each tower.
- **Done when:** the selected tower and pad are clearly highlighted; a selected tower shows its range and stats; firing and impact feedback are visible; the panel does not obscure the play area; each tower has a distinct audio hook.
- **OpenSpec change:** `td-306-tower-feedback`

### TD-307 — First balance pass

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-302–TD-306, TD-206
- **Scope:** Tune tower costs, damage, range, reload, enemy health, rewards, and wave composition. Document assumptions and known outliers; do not aim for perfect balance.
- **Done when:** each tower has a clear role; no single tower trivializes every wave; a full smoke run is possible; tuning decisions are recorded in the change.
- **OpenSpec change:** `td-307-first-balance-pass`

## Milestone 4 — Full map

### TD-401 — Two-lane routing

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-101, TD-205
- **Scope:** Define two independent waypoint routes from the forest to the castle gate, configurable spawn distribution, lane assignment, and lane-aware progress. Towers may target enemies on either lane when in range.
- **Done when:** enemies use the correct route; lane distribution is configurable; there is no cross-route teleporting; routing and lane-assignment tests pass.
- **OpenSpec change:** `td-401-two-lane-routing`

### TD-402 — River, bridges, and castle terrain

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-401
- **Scope:** Add the river, two bridges aligned with the routes, castle walls, and gates at the convergence point. Keep route and pad contracts unchanged.
- **Done when:** each route crosses its bridge; the castle sits at the goal; no terrain clips through roads, bridges, or enemies; performance remains acceptable.
- **OpenSpec change:** `td-402-river-bridges-castle`
- **Visual plan:** terrain keys, footprints, and authoring rules in [`plan-visual-content.md`](plan-visual-content.md)

### TD-403 — Final tower pad layout

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-401, TD-103
- **Scope:** Place the final tower pads along both roads, validate coverage and overlap, and keep the pad list data-driven.
- **Done when:** every pad accepts placement; pads cover meaningful route segments without overlapping; no pad blocks the road or sits outside the playable area.
- **OpenSpec change:** `td-403-final-tower-pads`

### TD-404 — Forest and environment decoration

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-402
- **Scope:** Add trees, rocks, riverbanks, walls, gates, and other environment props. Use instancing or shared geometry for repeated objects. Keep the roads and enemies readable.
- **Done when:** the scene reads as a dark forest with a river and castle; repeated props do not tank performance; decorations do not hide enemies or tower pads.
- **OpenSpec change:** `td-404-environment-decoration`
- **Visual plan:** prop keys, instancing rules, and the placeholder → final ladder in [`plan-visual-content.md`](plan-visual-content.md)

### TD-405 — Full-map gameplay verification

- **Status:** TODO · **Priority:** P1 · **Depends on:** TD-401–TD-404, TD-307
- **Scope:** Play the full map through twelve waves with both lanes, all enemy types, and all towers. Verify targeting across lanes, lane distribution, leaks, wave completion, and camera framing.
- **Done when:** no route, targeting, leak, or wave-completion defects remain; the full-map run is recorded in the verification backlog.
- **OpenSpec change:** `td-405-full-map-verification`

## Milestone 5 — Time of day and atmosphere

### TD-501 — Time-of-day state machine

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-205, TD-401
- **Scope:** Map waves 1–5 to day, waves 6–8 to sunset, and waves 9–12 to night. Expose the current phase to lighting, audio, and effects as a one-time transition per boundary.
- **Done when:** the correct phase is active for every wave; transitions trigger once; phase tests pass.
- **OpenSpec change:** `td-501-time-of-day`

### TD-502 — Sky, lighting, and fog transitions

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-501, TD-002
- **Scope:** Interpolate sky color, fog, ambient light, and directional light color and intensity between day, sunset, and night. Add shadows only if performance allows.
- **Done when:** transitions are smooth and the battlefield stays readable; no frame-rate regression beyond the agreed budget.
- **OpenSpec change:** `td-502-lighting-transitions`

### TD-503 — Torches and local lights

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-501, TD-402
- **Scope:** Add torch props at the castle, gates, and along the roads, with emissive materials and a bounded number of point lights. Add a subtle flicker.
- **Done when:** night roads and key structures are readable; the light count is capped; there are no obvious light leaks or shadow artifacts.
- **OpenSpec change:** `td-503-torches-local-lights`

### TD-504 — Combat light effects

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-503, TD-104, TD-304
- **Scope:** Add pooled light flashes for magic, projectiles, and explosions, with colors matching damage types.
- **Done when:** combat effects are visible at night; the effect pool is bounded; no per-frame allocations occur in the hot path.
- **OpenSpec change:** `td-504-combat-light-effects`

### TD-505 — Lighting performance pass

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-502–TD-504
- **Scope:** Profile the night scene, cap pixel ratio, shadows, and dynamic lights, and add a quality setting if needed.
- **Done when:** the night scene meets the target frame rate on the baseline machine; the chosen limits and quality settings are documented.
- **OpenSpec change:** `td-505-lighting-performance`

## Milestone 6 — Audio, effects, and polish

### TD-601 — Full audio content pass

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-106, TD-307, TD-501
- **Scope:** Add distinct sounds for each tower, enemy type, hit type, defeat, forest, river, and night ambience, and music transitions between day phases.
- **Done when:** key events have distinct, audible sounds; ambience matches the current environment and phase; there is no clipping; music transitions follow the time-of-day phase.
- **OpenSpec change:** `td-601-full-audio`
- **Note:** This item adds audio content. Replacing generated cues with curated samples and balancing the final mix happens in TD-607.

### TD-602 — Combat visual effects

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-104, TD-304, TD-504
- **Scope:** Add projectile trails, explosions, ice effects, sparks, smoke, and spawn/death effects. Use pooling and clean up completed effects.
- **Done when:** effects match damage types and tower identity; they do not reduce the target frame rate; no lingering objects remain after a wave.
- **OpenSpec change:** `td-602-combat-vfx`

### TD-603 — Animation pass

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-202–TD-204, TD-302–TD-305
- **Scope:** Add enemy walk, attack, and death animations; tower recoil or rotation; and gate damage feedback. Replace placeholder motion where it improves readability.
- **Done when:** animations loop cleanly, enemies do not slide, and attack/death timing matches gameplay events.
- **OpenSpec change:** `td-603-animation-pass`

### TD-604 — UI and UX polish

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-004, TD-307
- **Scope:** Add pause/resume, restart, victory and defeat screens, wave preview, tower stats, volume settings, and general HUD cleanup.
- **Done when:** pause freezes simulation without breaking rendering; restart is robust; overlays are readable; no input or state can get stuck.
- **OpenSpec change:** `td-604-ui-ux-polish`

### TD-605 — Full balance and final QA

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-601–TD-604, TD-405, TD-505
- **Scope:** Tune all twelve waves, towers, enemies, and economy. Run performance and cross-browser checks, fix blockers, and complete final testing.
- **Done when:** a complete twelve-wave run is playable; no blocking defects remain; quality gates pass; the final verification record is confirmed.
- **OpenSpec change:** `td-605-balance-final-qa`

### TD-600 — Blender rock spike and lab preview

- **Status:** DONE · **Priority:** P2 · **Depends on:** TD-111
- **Scope:** Run a time-boxed Blender-to-GLB spike with one small boulder. Model it in Blender through MCP using the existing `prop.rock` footprint (radius 1.1, height 1.35, base at z = 0, +Z forward, Stone `#8A7A66`), export `rock_lowpoly.glb`, and add a dev-only lab panel that loads it with the Three.js `GLTFLoader` beside the procedural `prop.rock` on the same grid and ring. Record the exact steps, wall-clock time per step, triangle count, GLB size, load and draw-call observations, and a recommendation for TD-608. Do not wire the model into the game registry, game scene, simulation, or build output; add no dependency; the lab stays dev-only.
- **Done when:** the GLB loads in the lab and can be compared side by side with the procedural rock; the game page is unchanged and `dist` contains no lab page or research asset; timings, metrics, and a go/no-go recommendation are recorded; `npm run check` and the manual lab check pass.
- **OpenSpec change:** `td-600-blender-rock-spike`
- **Archived:** `openspec/changes/archive/2026-12-05-td-600-blender-rock-spike/`
- **Research:** [`rock-2026-12-05.md`](research/blender/rock-2026-12-05.md)
- **Guide:** [`BLENDER-ASSETS.md`](BLENDER-ASSETS.md)
- **Note:** Numerically before TD-608 and scheduled in the asset phase; the real registry swap and fallback proof remain TD-608. This item measures the pipeline and the visual/effort trade-off, not a shipping model.

### TD-608 — GLB asset pipeline and swapability proof

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-103, TD-104, TD-111
- **Scope:** Introduce the first external asset pipeline. Model the archer watchtower in Blender, export it as GLB, add a loader and a factory that resolves the archer key to the loaded model, and keep the procedural implementation as the fallback. Prove the swap end to end: the tower shoots from the same muzzle point, turns toward the same target, spawns projectiles in the same place, and keeps the same scale and footprint. Add no gameplay rules, change no stats, and change no content definition.
- **Done when:** the GLB archer renders in place of the procedural one through the same visual interface; the muzzle position, aim direction, projectile spawn point, and scale match the procedural version; a failed or missing model falls back to the procedural visual without breaking the game; gameplay rules and their tests are unchanged; the model source, export settings, and license are recorded; the dependency is approved before it is added.
- **OpenSpec change:** `td-608-glb-asset-pipeline`
- **Note:** This is the swapability proof from [`VISUAL-ARCHITECTURE.md`](VISUAL-ARCHITECTURE.md) §10, stage B. It is the first item allowed to add an asset-pipeline dependency, and only after a separate approval.

### TD-606 — Final art and environment polish

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-404, TD-603, TD-608
- **Scope:** Improve models, materials, and environment composition. Add LOD or instancing where needed and keep visual consistency across towers, enemies, and terrain.
- **Done when:** the visual quality target is met; no performance regression is introduced; all content remains readable during night waves.
- **OpenSpec change:** `td-606-final-art-polish`
- **Visual plan:** upgrade paths and the definition of done for a visual swap in [`plan-visual-content.md`](plan-visual-content.md)

### TD-607 — Sound quality pass with samples

- **Status:** TODO · **Priority:** P2 · **Depends on:** TD-601, TD-109
- **Scope:** Replace the generated cues from TD-109 with curated samples, add distinct ambience loops for forest, river, and night, and give every time-of-day phase its own track with crossfades. Record each file, its license, and its attribution in `docs/AUDIO.md`, and keep the cue registry as the only place where a source is chosen.
- **Done when:** every cue has a distinct, audible sample; ambience matches the current environment and phase; music transitions follow the time-of-day phase; the mix stays balanced with no clipping; attribution for every non-CC0 file is published in the credits.
- **OpenSpec change:** `td-607-sound-quality-pass`

## Asset lab — parallel Blender track (`BL-xxx`)

Time-boxed Blender research spikes that run parallel to the MVP milestones. Lab-only and dev-only: no game registry, scene, simulation, or build changes, and no new dependencies without a separate approval (the TD-600 lab preview capability covers loading). Items are independent — any order, any number of them in flight, no top-down rule. Each item is still one OpenSpec change and one review cycle, and results are recorded in [`BLENDER-ASSETS.md`](BLENDER-ASSETS.md). Comparison against the matching procedural prop is a bonus, not a blocker.

### BL-001 — Blender camp prop spike: tent (base)

- **Status:** DONE · **Priority:** P2 · **Depends on:** TD-600 (lab preview)
- **Scope:** Model the camp tent in Blender through MCP within the generic prop footprint (base center, base at y = 0, +Z forward, fits radius 1.2 / height ≤ 2.0), export `tent_base.glb`, add a dev-only lab row with ring and metrics, and record the prop-asset conventions (naming, footprints, shared palette) in `BLENDER-ASSETS.md` as the base iteration of the track.
- **Done when:** the GLB loads in the lab; the game page and `dist` are unchanged; metrics and a go/no-go recommendation are recorded; `npm run check` and the manual lab check pass; the conventions section exists in `BLENDER-ASSETS.md`.
- **OpenSpec change:** `bl-001-tent-spike`
- **Archived:** `openspec/changes/archive/2026-12-05-bl-001-tent-spike/`
- **Research:** [`tent-2026-12-05.md`](research/blender/tent-2026-12-05.md)
- **Note:** First item of the parallel asset lab track (`BL-xxx`).

### BL-002 — Blender camp prop spike: cart

- **Status:** TODO · **Priority:** P2 · **Depends on:** BL-001 (conventions)
- **Scope:** Model the camp cart in Blender through MCP following the `BL-001` conventions, within the generic prop footprint, export `cart_base.glb`, and add a dev-only lab row with ring and metrics. Keep the procedural `prop.cart` untouched.
- **Done when:** the GLB loads in the lab; the game page and `dist` are unchanged; metrics and a go/no-go recommendation are recorded; `npm run check` and the manual lab check pass.
- **OpenSpec change:** `bl-002-cart-spike`

### BL-003 — Blender camp prop spike: ruin

- **Status:** TODO · **Priority:** P2 · **Depends on:** BL-001 (conventions)
- **Scope:** Model the ruined arch in Blender through MCP following the `BL-001` conventions, within the generic prop footprint, export `ruin_base.glb`, and add a dev-only lab row with ring and metrics. Keep the procedural `prop.ruin` untouched.
- **Done when:** the GLB loads in the lab; the game page and `dist` are unchanged; metrics and a go/no-go recommendation are recorded; `npm run check` and the manual lab check pass.
- **OpenSpec change:** `bl-003-ruin-spike`

## Post-v1 candidates (not scheduled)

These items are deliberately outside v1. They need a new backlog item and an approved OpenSpec change before any work begins.

- Tower upgrades and branching improvements
- A deeper economy with multiple resources or meta-progression
- A full menu, settings, and saved progress
- Additional maps or a campaign
- Touch controls if the target expands to mobile browsers

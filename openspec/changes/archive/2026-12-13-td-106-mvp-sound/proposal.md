# Proposal

## Why

TD-104 added tower combat, but the MVP is silent: shots, impacts, and enemy deaths have no audible feedback. TD-106 adds the first three combat cues and a mute control, using Web Audio procedurally so the MVP needs no recorded assets.

## What Changes

- Add an audio adapter with procedural `shoot`, `hit`, and `enemy-death` cues, a master mute toggle, and lazy Web Audio unlock on the first user gesture.
- Add `onShoot` and `onHit` combat callbacks so audio observes projectile creation and impact without touching simulation rules.
- Add a player-facing mute control to the HUD and wire it to the audio manager.
- Add unit tests for unlock, cue playback, mute, disposal, and combat event order.
- Add the manual audio smoke check to `docs/VERIFICATION-BACKLOG.md`.
- Add no recorded assets, no new dependencies, and no changes to simulation, maps, or gameplay rules.

## Capabilities

### New Capabilities

- `audio`: event-driven combat cues, gesture-based unlock, master mute, and resource disposal.

### Modified Capabilities

- `hud`: add a player-facing mute control that reflects the audio manager state.

## Impact

- New `src/audio/audioManager.ts` (or equivalent) and tests.
- `src/game/towerCombat.ts`: optional shoot/hit callbacks.
- `src/ui/hud.ts` and `src/style.css`: mute control.
- `src/main.ts`: audio lifecycle, unlock listeners, combat wiring, HMR disposal.
- Tests: audio manager, combat event order, HUD label helper.
- No map, state, wave, enemy, tower-stat, render, or persistence changes.

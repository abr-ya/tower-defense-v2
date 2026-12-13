# Design

## Context

TD-104 produced `TowerCombat` with projectile creation and impact resolution, but no event callbacks for sound. TD-117 added match overlays and restart. The HUD already has action buttons and a development control area. TD-106 adds a small audio adapter around those events; the cue registry and music belong to TD-109.

## Goals / Non-Goals

**Goals:**

- Procedural shoot, hit, and enemy-death cues with no recorded assets.
- Lazy Web Audio creation and unlock on the first user gesture.
- Master mute with a player-facing HUD control.
- Combat callbacks that let audio observe shots and hits without changing simulation.
- Unit tests for unlock, playback, mute, disposal, and event order.

**Non-Goals:**

- The typed cue registry, background music, leak/build/wave cues, or `AUDIO.md` (TD-109).
- Volume sliders, per-cue volume, panning, DSP, or audio worklets.
- Recorded samples, external dependencies, or asset licenses.
- Any simulation, map, tower-stat, enemy, projectile, or gameplay-rule changes.
- A sound lab page (planned separately as TD-118).

## Decisions

### Audio manager API

Add `src/audio/audioManager.ts` with a small adapter:

```ts
type AudioCue = "shoot" | "hit" | "enemy-death";

createAudioManager(options?: {
  contextFactory?: () => AudioContext;
}): {
  unlock: () => Promise<void>;
  play: (cue: AudioCue) => void;
  toggleMute: () => boolean;
  isMuted: () => boolean;
  dispose: () => void;
}
```

The manager never creates an `AudioContext` until `unlock`. Tests inject a fake `contextFactory`; production uses `globalThis.AudioContext`. If the API is unavailable, unlock and play are safe no-ops.

### Procedural cue recipes

Each cue creates a short oscillator and gain envelope:

- `shoot`: bright triangle sweep, ~80 ms;
- `hit`: short square click, ~60 ms;
- `enemy-death`: lower descending saw, ~220 ms.

All cues route through one master gain. Frequencies, durations, and gains stay local to the audio module; TD-109 can later replace them with a registry without changing the call sites.

### Unlock and lifecycle

`main.ts` creates the manager before the HUD and adds one-shot `pointerdown` and `keydown` listeners that call `unlock`. The manager is idempotent: unlock creates the context on first use, resumes it if suspended, and is safe to call repeatedly. HMR disposal removes the listeners, closes the context, and makes later play calls no-ops.

The first user gesture may be the Start/Build/Mute button; the click that unlocks audio is also the gesture that precedes later combat.

### Combat observation

Add optional `onShoot` and `onHit` callbacks to `TowerCombatOptions`:

- `onShoot(towerId)` fires once when a projectile is created.
- `onHit(enemyId, killed)` fires after damage is applied; `onKill` still fires only for lethal damage, after `onHit`.

No simulation logic reads audio state. Audio callbacks only play cues and cannot change combat.

### HUD mute control

`HudOptions` gains `onToggleMute`; the HUD creates a `Mute`/`Unmute` action button with `aria-pressed`, calls the callback, and exposes `setMuted(muted)`. The button sits with the build/start actions, is keyboard focusable, and is created only when a callback is provided. Production keeps the mute control because it is player-facing.

`main.ts` wires the button to `audio.toggleMute()` and `hud.setMuted(...)`.

### Tests

- `audioManager.test.ts`: no context before unlock; unlock creates/resumes; play before unlock is a no-op; cue creation after unlock; mute suppresses; toggle/state; dispose closes and silences; repeated dispose safe.
- `towerCombat.test.ts`: shoot event on creation; hit event on impact; hit before kill; no hit when a target disappears.
- `hud.test.ts`: mute label helper; existing development-control entries unchanged.
- Manual check: first gesture, combat cues, mute, no autoplay console errors.

## Risks / Trade-offs

- **Autoplay policy blocks the context** → create/resume only inside a gesture, catch resume failures, and never surface an unhandled rejection.
- **Overlapping cues clutter the mix** → short envelopes and a low master gain; tune in TD-107/TD-607.
- **Test environment has no Web Audio** → inject a fake context factory and keep the default path guarded.
- **Mute state drifts between HUD and manager** → one source of truth in the manager; the HUD only renders `setMuted`.
- **Combat callback ordering affects death cues** → explicitly fire hit before kill and cover it in a test.
- **A future registry replaces the recipes** → keep `play(cue)` API stable and keep call sites cue-oriented.

## Migration Plan

Additive only: one audio adapter, two optional combat callbacks, one HUD action, and `main.ts` wiring. No persisted state. Rollback removes the adapter and wiring; combat behavior is unchanged.

## Open Questions

None.

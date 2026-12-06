# Proposal

## Why

The Start wave button is still a placeholder: it changes the phase and wave number but spawns nothing, so the MVP cannot satisfy "start the appearance of one or two monsters" and the combat loop cannot be exercised without debug controls. TD-105 makes waves real and repeatable, while leaving match end states and restart to TD-117.

## What Changes

- Add a wave runtime that starts a configured group, spawns enemies on an interval, tracks spawned/active counts, and completes when all spawned enemies are dead or have leaked.
- Add a small MVP wave definition (three enemies, fixed interval).
- Wire the start-wave control: start the runtime, increment the wave number, set the wave phase, disable the button while active, and return to idle after completion with a status message.
- Add `reset()` to the wave runtime for TD-117, without wiring restart yet.
- Add unit tests for immediate first spawn, interval spawning, completion conditions, repeat starts, and reset.
- No victory, defeat, overlays, restart wiring, data-driven twelve-wave schedule, remaining-enemy HUD, or sound.

## Capabilities

### New Capabilities

- `wave-lifecycle`: wave group spawning, interval scheduling, completion detection, repeatable starts, and start-control state.

### Modified Capabilities

None. The existing HUD start control already reflects the wave phase; this change makes its action real.

## Impact

- New `src/game/waveRuntime.ts` and `src/content/waves.ts`, plus tests.
- `src/main.ts` creates the runtime, starts it from the HUD, updates it in the loop, and reports completion.
- No changes to enemies, combat, placement, or visuals.
- TD-117 will consume `reset()` for restart.

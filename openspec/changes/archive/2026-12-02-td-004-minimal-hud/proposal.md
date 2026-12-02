# Proposal

## Why

TD-003 introduced a game state and a running loop, but nothing shows that state to the player. The MVP cannot be played or verified without visible castle lives, money, wave number, a start-wave control, and a short status line. The HUD also needs a defined way to react when later items mutate the state.

## What Changes

- Add a small subscribable game-state store around the existing `GameState`: read, update a subset of fields, reset, and subscribe/unsubscribe.
- Add a DOM/CSS overlay with castle lives, money, wave number, a start-wave button, and a status message.
- Disable the start button while the phase is `wave`.
- Keep the overlay out of the way: it must not block canvas input outside its controls and must stay readable at desktop and narrow window sizes.
- Wire the HUD into `src/main.ts` and dispose it on hot reload or teardown.
- Add a temporary bootstrap handler for the start button that moves the state into the wave phase, so the disabled state can be seen before TD-105 implements wave logic.
- Add unit tests for store notifications and for the pure HUD view model.
- No tower shop, tower info panel, victory/defeat overlays, wave scheduling, restart, or audio.

## Capabilities

### New Capabilities

- `hud`: the DOM/CSS status overlay, its state binding, start control availability, status message, and responsive layout.

### Modified Capabilities

- `game-state`: add change notification through an update/reset/subscribe store so UI adapters can react without polling.

## Impact

- New `src/game/stateStore.ts` and `src/ui/hud.ts`, plus a pure `src/ui/hudView.ts` and colocated tests.
- `src/style.css` gains the overlay styles.
- `src/main.ts` creates the store and HUD, subscribes it, and disposes both on teardown.
- No new dependencies; no rendering or simulation rules change.
- The start button handler is deliberately temporary and replaced by TD-105.

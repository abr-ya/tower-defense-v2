# Design

## Context

See `proposal.md` for motivation and `specs/hud/spec.md`, `specs/game-state/spec.md` for the behavior contract.

`src/game/state.ts` exposes a plain mutable `GameState` and an in-place reset, but no change notification. `src/main.ts` creates a viewport and a loop and renders the scene each frame; there is no UI layer yet. `src/style.css` only sizes the canvas. Vitest runs in Node without a DOM, so DOM code must stay thin and the testable part should be a pure view model.

The HUD is a UI adapter: it reads state and never mutates simulation values. Starting a wave is a player action that the bootstrap wires to state changes until TD-105 owns wave logic.

## Goals / Non-Goals

**Goals**

- One explicit subscription path from state changes to HUD updates.
- Testable formatting and control rules without a DOM test environment.
- A compact overlay that does not block the canvas or hide the road.
- Clean teardown with no duplicate overlays on hot reload.

**Non-Goals**

- Tower shop, tower stats, wave preview, victory/defeat overlays, restart, pause, or audio controls.
- Any wave scheduling, spawning, or completion logic.
- A general UI framework or component system.
- Persisting HUD preferences.

## Decisions

### 1. Add a small game-state store with subscriptions

`src/game/stateStore.ts` wraps the existing state object:

```ts
interface GameStateStore {
  getState(): Readonly<GameState>;
  update(patch: Partial<GameState>): void;
  reset(): void;
  subscribe(listener: (state: Readonly<GameState>) => void): () => void;
}
```

- `subscribe` calls the listener immediately with the current state, then on every `update` and `reset`.
- The store keeps the same state object; `update` assigns only supplied fields, `reset` delegates to `resetGameState`.
- `getState` is typed read-only so UI code cannot mutate simulation values; simulation code that needs to change state uses `update`.
- Why: the HUD spec requires notifications. A store gives one place to notify and will also serve restart and wave changes later.
- Alternative rejected: calling `hud.update(state)` from the loop every frame. It works, but it turns notification into polling and leaves every future mutation site responsible for remembering to refresh the UI.
- Trade-off: existing simulation code will migrate to `store.update(...)` when it starts mutating state in TD-102/TD-103. Until then the store is a thin, tested wrapper.

### 2. Separate the view model from the DOM adapter

- `src/ui/hudView.ts` is pure: given a state, it returns text for lives, money, and wave, plus whether the start button is disabled.
- `src/ui/hud.ts` owns DOM creation, subscription, status text, and disposal.

Why: formatting and disabled-state rules are unit-tested in Node without adding jsdom to the project. The DOM adapter stays small enough for the manual browser check in VB-012.

### 3. Build the overlay in TypeScript and style it with CSS

`createHud({ store, onStartWave })` appends one `.hud` container to `document.body`:

```html
<div class="hud" role="group" aria-label="Game status">
  <div class="hud__bar">
    <dl class="hud__stats"> lives / money / wave </dl>
    <button class="hud__start" type="button">Start wave</button>
  </div>
  <p class="hud__status" role="status" aria-live="polite">Ready to start the wave.</p>
</div>
```

- The overlay is `position: fixed` and `pointer-events: none`; only the button re-enables pointer events, so canvas input passes through.
- The bar uses flex wrapping, `clamp()` spacing and font sizes, and safe-area padding. On narrow windows the stats wrap above the button instead of shrinking below touch size.
- Visual language follows `docs/MAP-REFERENCE.md`: translucent dark panel, warm sand values, blue accent on the primary control.
- Alternatives rejected: markup in `index.html` (splits HUD structure across files) and a CSS-only HUD (cannot subscribe to state).

### 4. Render only changed fields

The adapter keeps the previous view model and writes DOM text, `disabled`, and status only when the value changed. State notifications can be frequent once the loop updates money or lives; this keeps DOM churn bounded without a framework.

### 5. Temporary start-wave handler in the bootstrap

`main.ts` supplies `onStartWave` that sets the phase to `wave` and increments the wave number, then sets the status to `Wave N started.` This makes the disabled state visible before TD-105 exists. It is bootstrap-only placeholder behavior, not a wave system; it is replaced when TD-105 wires spawning, completion, and restart.

- Alternative rejected: a no-op handler. The HUD would look correct but the acceptance criterion "disabled while a wave is active" could not be checked in the browser.
- Consequence: after pressing start the button stays disabled until reload. This is acceptable for an intermediate Stage 0 build and is documented in the verification notes.

### 6. Teardown order

`main.ts` keeps the existing hot-reload block and disposes in this order: `loop.stop()`, `hud.dispose()`, `viewport.dispose()`. The HUD unsubscribe prevents callbacks into removed DOM, and removing the container prevents duplicate overlays.

## Risks / Trade-offs

- **Temporary wave handler leaves the match stuck** → intermediate behavior, replaced by TD-105; reload restores the initial state.
- **DOM overlay can block canvas input** → `pointer-events: none` on the overlay, `auto` only on controls; manual pointer check.
- **Frequent state notifications can cause DOM churn** → compare the previous view model and skip writes for unchanged values.
- **Store API is new and simulation still mutates plain state** → migrate mutation sites in TD-102/TD-103; document that `getState()` is read-only for UI.
- **Status text is HUD-local, not simulation state** → intentional; status is presentation, and later overlays can own their own messaging.

## Migration Plan

No persisted data or external contract changes. Removing the HUD and store restores the TD-003 state shell. TD-105 replaces the temporary start handler with real wave logic.

## Open Questions

None. Whether victory/defeat should also disable the start button is deferred to TD-105, when those phases become reachable.

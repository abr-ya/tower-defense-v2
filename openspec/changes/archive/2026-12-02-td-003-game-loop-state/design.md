# Design

## Context

See `proposal.md` for motivation and `specs/game-loop/spec.md`, `specs/game-state/spec.md` for the behavior contract.

The current `src/main.ts` creates a viewport and only redraws on resize. `src/render/viewport.ts` already exposes a `render()` function and a `dispose()` path, so the loop can drive an existing renderer without touching rendering internals. The simulation layer does not exist yet: TD-003 introduces only the state shell and the loop that will host later enemies, towers, and waves.

Constraints from `docs/ARCHITECTURE.md`: the simulation is plain TypeScript, must not import Three.js, the DOM, storage, or audio, and the loop must not own map or combat rules. Vitest runs in a Node environment, so the browser animation-frame API and clock must be injectable.

## Goals / Non-Goals

**Goals**

- One loop implementation shared by the game and future tests.
- Deterministic, injectable time and frame scheduling for unit tests.
- A single mutable state object whose identity survives reset.

**Non-Goals**

- Fixed-timestep accumulation, pausing, speed multipliers, or catch-up simulation.
- Any gameplay rules, entity storage, or economy calculations.
- HUD subscriptions or rendering interpolation.

## Decisions

### 1. Variable timestep with a clamped delta

Each frame passes `min(elapsed, MAX_DELTA_SECONDS)` to `update`. `MAX_DELTA_SECONDS` is `0.1` (100 ms), exported as a named constant and documented in the loop module.

- Why: TD-003 has no physics integration where a variable step would cause instability, and a clamp already prevents tab-resume jumps and huge per-frame movement once enemies exist.
- Alternative rejected: fixed timestep with an accumulator. It adds update-loop complexity and determinism guarantees that nothing in Stage 0 needs; revisit when combat or movement tests demand repeatable stepping.

### 2. First frame and invalid timestamps

The loop starts with no previous timestamp. The first delivered frame calls `update(0)` and establishes the baseline, so starting the game never injects a large delta from page load. Non-finite or negative time differences are treated as zero.

- Why: `requestAnimationFrame` timestamps are monotonic within a document but tests and hot reload can produce a fresh clock; a defensive baseline keeps behavior predictable.

### 3. Injected scheduler and clock with browser defaults

The loop takes optional `requestFrame`, `cancelFrame`, and `now`. Defaults resolve to `requestAnimationFrame`, `cancelAnimationFrame`, and `performance.now()` at call time, guarded by feature detection.

- Why: Vitest runs in Node without those globals; injecting them lets tests step frames manually and assert clamping exactly.
- Alternative rejected: fake timers with real `requestAnimationFrame` shims. Manual frame delivery expresses the contract more directly and avoids timing flakiness.

### 4. Mutable state with in-place reset

`GameState` is a plain object with `phase`, `castleLives`, `money`, and `waveNumber`. `createGameState()` builds a fresh copy of `INITIAL_GAME_STATE`, and `resetGameState(state)` assigns every field from the same constant in place.

- Why: TD-004 will subscribe the HUD to the state object. Replacing the object on reset would silently detach subscribers; in-place reset keeps a stable reference and matches the "expose reset/pause" loop contract.
- Alternative rejected: immutable snapshots per update. That is the right shape for rendering interpolation later, but it would force a subscription layer now that nothing needs yet.

Placeholder starting values live in one typed constant: `castleLives: 20`, `money: 100`, `waveNumber: 0`, `phase: "idle"`. TD-107 tunes them against the MVP.

### 5. Loop ownership and teardown order

`src/main.ts` creates the viewport, creates the loop with `update` that will later advance the simulation (a no-op beyond the delta argument in TD-003) and `render` that calls `viewport.render()`, then starts it. Hot reload first stops the loop, then disposes the viewport, preventing a frame from rendering into a disposed renderer.

- Why: the loop is an adapter over simulation and rendering, so it lives in `src/game/loop.ts` but is wired at the bootstrap layer. The loop module itself imports neither Three.js nor the viewport.

## Risks / Trade-offs

- **A long stall loses simulation time because the delta is clamped** → acceptable for a real-time game; the player sees a slow-motion catch-up rather than teleporting enemies. Pause/background handling arrives with TD-604.
- **Variable timestep makes future combat slightly frame-rate sensitive** → clamp bounds the error; if tests become flaky, move to fixed steps in the change that introduces movement.
- **`performance.now()` is not guaranteed in every test environment** → inject `now` in tests and keep the browser default behind a guard.
- **State shape will grow quickly in TD-004/TD-105** → keep state as one shell with no derived fields; add fields only when a feature needs them.

## Migration Plan

No persisted data or external contract changes. The loop starts in `src/main.ts`; removing the loop or reverting the branch restores the TD-002 behavior of rendering on resize only.

## Open Questions

None. Starting lives and money are placeholders explicitly deferred to the MVP tuning item.

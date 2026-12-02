# Tasks

## 1. Game state

- [ ] 1.1 Add `src/game/state.ts` with the `GamePhase` union, `GameState` interface, `INITIAL_GAME_STATE` constants, `createGameState()`, and an in-place `resetGameState(state)`; verify `npm run typecheck` passes.
- [ ] 1.2 Add `src/game/state.test.ts` covering initial values, reset from an active wave, reset from victory or defeat, and preservation of the object reference; verify `npm run test` passes.

## 2. Game loop

- [ ] 2.1 Add `src/game/loop.ts` with `createGameLoop({ update, render, requestFrame?, cancelFrame?, now? })`, a documented `MAX_DELTA_SECONDS` clamp, a zero first delta, and `start`, `stop`, `dispose`; verify `npm run typecheck` passes and the module imports nothing from `three` or `src/render`.
- [ ] 2.2 Add `src/game/loop.test.ts` covering update-before-render order, clamping a long frame, equal accumulated delta at two frame rates, idempotent start, stop halting callbacks, and dispose cancelling the pending frame; verify `npm run test` passes.

## 3. Integration

- [ ] 3.1 Wire the loop in `src/main.ts`: create the viewport, start a loop whose `render` calls `viewport.render()`, and on hot reload or teardown stop the loop before disposing the viewport; verify `npm run dev` shows a continuous loop in the browser performance panel with no console errors.
- [ ] 3.2 Fix the `docs/PROJECT.md` delivery-stage table so Stage 0 matches `docs/BACKLOG.md` and update the README status to point at TD-004; verify both files name the same next item.

## 4. Verification and documentation

- [ ] 4.1 Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, and `openspec validate td-003-game-loop-state --strict`; verify every command succeeds.
- [ ] 4.2 Confirm in a browser that the loop advances and HMR restarts cleanly, then record the check as `VB-011` for TD-003 in `docs/VERIFICATION-BACKLOG.md`; verify the row is no longer pending.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in reviewable stages and keep every commit buildable.
- After implementation, sync the `game-loop` and `game-state` specs, archive the change, and commit the specs and backlog updates separately.
- Mark TD-003 done in `docs/BACKLOG.md` only after checks and the manual smoke check are confirmed.

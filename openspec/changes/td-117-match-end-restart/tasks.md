# Tasks

## 1. Outcome rules and HUD availability

- [x] 1.1 Add `MVP_WAVE_COUNT` to `src/content/waves.ts` and `src/game/matchOutcome.ts` with final-wave and defeat helpers; add unit tests for both helpers.
- [x] 1.2 Change `src/ui/hudView.ts` so Start wave is disabled outside idle; extend `src/ui/hudView.test.ts` with victory and defeat cases; verify `npm run test` passes.

## 2. Result overlay

- [x] 2.1 Add `src/ui/matchOverlay.ts` with victory/defeat copy, show/hide/restart, focus, and disposal; add `src/ui/matchOverlay.test.ts` for the copy helper.
- [x] 2.2 Add overlay styles to `src/style.css` with a modal layer above the HUD, readable on desktop and narrow windows; verify `npm run typecheck` and `npm run lint` pass.

## 3. Victory and defeat integration

- [x] 3.1 Wire `finishWave`, leak-driven defeat, `endMatch`, overlay creation, and the frozen end-state loop guard in `src/main.ts`; verify `npm run dev` can reach victory and defeat.

## 4. Restart and world reset

- [x] 4.1 Add `reset()` to `src/game/enemies.ts` and `clear()` to `src/render/towerView.ts`, with tests for cleared enemies, reused IDs, removed tower visuals, and retained view lifecycle.
- [x] 4.2 Add `restartMatch()` in `src/main.ts` in the documented order, connect the overlay Restart control, reset every subsystem, hide the ghost, and report the ready state; verify `npm run dev` restarts a clean match.

## 5. Verification and documentation

- [x] 5.1 Run `npm run check` and `openspec validate td-117-match-end-restart --strict`; verify every command succeeds.
- [x] 5.2 In the browser, complete a victory, lose by leaks, and restart after each; confirm no enemies, projectiles, towers, overlay, or state survive restart; record `VB-005`.
- [x] 5.3 Update the README status to point at TD-106; verify it matches the next item in `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in the stages above and keep every commit buildable.
- After implementation, sync the `match-end` and modified `wave-lifecycle`/`hud` specs, archive the change, and commit specs and backlog updates separately.
- Mark TD-117 done only after the checks and the full win/loss/restart manual check are confirmed.

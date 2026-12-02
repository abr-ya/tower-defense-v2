# Tasks

## 1. Game-state store

- [ ] 1.1 Add `src/game/stateStore.ts` with `GameStateStore`, `createGameStateStore()`, read-only `getState()`, partial `update()`, `reset()`, and `subscribe()`/unsubscribe; verify `npm run typecheck` passes.
- [ ] 1.2 Add `src/game/stateStore.test.ts` covering immediate subscription delivery, partial updates, reset notification, unsubscribing, and a stable state reference; verify `npm run test` passes.

## 2. HUD view model

- [ ] 2.1 Add `src/ui/hudView.ts` that maps a game state to lives, money, wave text, and `startDisabled`; verify `npm run typecheck` passes.
- [ ] 2.2 Add `src/ui/hudView.test.ts` covering initial text, changed values, enabled start while idle, and disabled start during a wave; verify `npm run test` passes.

## 3. HUD adapter and styles

- [ ] 3.1 Add `src/ui/hud.ts` that builds the overlay, subscribes to the store, updates only changed fields, exposes a status setter, and disposes its subscription and DOM; verify `npm run typecheck` and `npm run lint` pass.
- [ ] 3.2 Add `.hud` overlay styles to `src/style.css` with flex wrapping, capped spacing and type sizes, safe-area padding, and pointer passthrough outside controls; verify the HUD in `npm run dev` at a wide and a narrow window.

## 4. Integration

- [ ] 4.1 Wire the store and HUD in `src/main.ts`, provide the temporary start-wave handler that moves the state into the wave phase, and dispose in the order loop → HUD → viewport; verify `npm run dev` shows the HUD and a disabled start button after activation.
- [ ] 4.2 Confirm a hot reload leaves exactly one HUD overlay and no console errors; verify by editing a watched file during development.

## 5. Verification and documentation

- [ ] 5.1 Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, and `openspec validate td-004-minimal-hud --strict`; verify every command succeeds.
- [ ] 5.2 Check the HUD at 1440×900, 900×600, and 390×844, confirm the canvas still receives pointer input, and record the result as `VB-012` in `docs/VERIFICATION-BACKLOG.md`.
- [ ] 5.3 Update the README status to point at TD-005; verify it matches the next item in `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in reviewable stages and keep every commit buildable.
- After implementation, sync the `hud` and `game-state` specs, archive the change, and commit the specs and backlog updates separately.
- Mark TD-004 done in `docs/BACKLOG.md` only after the checks and the manual smoke check are confirmed.

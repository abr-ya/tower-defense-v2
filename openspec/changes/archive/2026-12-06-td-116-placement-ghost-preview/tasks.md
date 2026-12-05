# Tasks

## 1. Non-mutating placement check

- [x] 1.1 Add `canPlace(pad, definition, money)` to `TowerPlacement` and make `place` delegate to it; verify `npm run typecheck` passes.
- [x] 1.2 Extend `src/game/towerPlacement.test.ts` with valid, occupied, insufficient, and no-mutation `canPlace` cases; verify `npm run test` passes.

## 2. Hover picking

- [x] 2.1 Extend `src/input/padPicker.ts` with `onHover`, pad raycasting, ground-plane intersection, pointerleave handling, and existing Escape cancellation; verify `npm run typecheck` and `npm run lint` pass.
- [x] 2.2 Keep the `findPadId` tests and add any needed hover-helper coverage; verify `npm run test` passes.

## 3. Ghost view

- [x] 3.1 Add `src/render/placementGhostView.ts` with the archer ghost, state colors/opacity, validity ring, positioning, hiding, and disposal; verify `npm run typecheck` and `npm run lint` pass.
- [x] 3.2 Add `src/render/placementGhostView.test.ts` covering initial hidden state, allowed/denied/neutral updates, ring visibility, and disposal; verify `npm run test` passes.

## 4. Integration

- [x] 4.1 Wire `canPlace`, hover state, ghost updates, cursor classes, and teardown into `src/main.ts` and `src/style.css`; verify `npm run typecheck` and `npm run lint` pass.
- [x] 4.2 In `npm run dev`, confirm the ghost follows the pointer, snaps to pads, and is hidden after success/cancel.

## 5. Verification and documentation

- [x] 5.1 Run `npm run check` and `openspec validate td-116-placement-ghost-preview --strict`; verify every command succeeds.
- [x] 5.2 Check allowed, denied (occupied and unaffordable), neutral, success, and cancel states in the browser; record `VB-017`.
- [x] 5.3 Update the README status to point at TD-105; verify it matches the next item in `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in reviewable stages and keep every commit buildable.
- After implementation, sync the `placement-preview` spec, archive the change, and commit the specs and backlog updates separately.
- Mark TD-116 done in `docs/BACKLOG.md` only after the checks and the manual browser check are confirmed.

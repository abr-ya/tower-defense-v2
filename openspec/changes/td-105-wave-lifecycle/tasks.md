# Tasks

## 1. Wave runtime

- [ ] 1.1 Add `src/content/waves.ts` with the MVP wave definition and `src/game/waveRuntime.ts` with immediate first spawn, interval scheduling, completion detection, repeat starts, and silent reset; verify `npm run typecheck` passes.
- [ ] 1.2 Add `src/game/waveRuntime.test.ts` covering immediate spawn, interval spawning, bounded count, no early completion, completion once, repeat start, ignored start while active, reset, and invalid deltas; verify `npm run test` passes.

## 2. Integration

- [ ] 2.1 Wire the runtime in `src/main.ts`: replace the placeholder start handler, update the runtime after enemy/combat updates, set phase/wave number/status, and reset on teardown; verify `npm run dev` starts a wave and re-enables the button after completion.

## 3. Verification and documentation

- [ ] 3.1 Run `npm run check` and `openspec validate td-105-wave-lifecycle --strict`; verify every command succeeds.
- [ ] 3.2 In the browser, start a wave, confirm the button locks and the group spawns, wait for completion, confirm the status and re-enabled button, and start a second wave; record `VB-018`.
- [ ] 3.3 Update the README status to point at TD-117; verify it matches the next item in `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in reviewable stages and keep every commit buildable.
- After implementation, sync the `wave-lifecycle` spec, archive the change, and commit the specs and backlog updates separately.
- Mark TD-105 done in `docs/BACKLOG.md` only after the checks and the manual browser check are confirmed.

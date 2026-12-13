# Tasks

## 1. Audio adapter

- [x] 1.1 Add `src/audio/audioManager.ts` with lazy context creation, gesture unlock, procedural shoot/hit/enemy-death cues, master mute, and safe disposal; test no-context-before-unlock, unlock, playback, mute, and teardown with a fake context.
- [x] 1.2 Add optional `onShoot`/`onHit` callbacks to `src/game/towerCombat.ts` and test event order, including hit-before-kill and no hit when a target disappears.

## 2. HUD and integration

- [x] 2.1 Add the `Mute`/`Unmute` HUD action, `setMuted`, `aria-pressed`, and a label helper test; keep the existing build/start/development controls intact.
- [x] 2.2 Wire the audio manager, one-shot pointer/key listeners, combat cues, mute callback, and HMR disposal in `src/main.ts`; verify the app builds and the audio lifecycle does not touch simulation state.

## 3. Verification and documentation

- [x] 3.1 Run `npm run check` and `openspec validate td-106-mvp-sound --strict`; verify every command succeeds.
- [x] 3.2 Run the manual browser check: no autoplay errors before a gesture; start a wave and build a tower; hear shoot, hit, and death cues; toggle mute and confirm silence/restore; reload and confirm no sound before interaction; record as VB-024 in `docs/VERIFICATION-BACKLOG.md`.
- [x] 3.3 Confirm no gameplay or simulation changes were made and update the README/PROJECT status to the next unblocked backlog item.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `audio` and `hud` specs, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-106 done only after the checks and manual audio review are confirmed.

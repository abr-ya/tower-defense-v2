# Smoke Checklist

Reusable template for stage acceptance. Automated tests cover simulation and content rules; this checklist covers rendering, input, layout, audio, and full play sessions that unit tests cannot.

Copy executed rows into [`VERIFICATION-BACKLOG.md`](VERIFICATION-BACKLOG.md) with the next `VB-` identifier and a result. A stage is not done while a related check is `PENDING` or `FAILED`.

## Before you start

- Branch and commit:
- Node and npm versions (`node --version`, `npm --version`):
- Browser and version:
- Viewport and device pixel ratio:
- Install: `npm ci`
- Start command and URL:

## Automated gate

- [ ] `npm run check` passes (lint, typecheck, tests, production build).
- [ ] `openspec validate <change-name> --strict` passes.
- [ ] `npm run test` passes in a clean checkout (see below).

## Universal checks

- [ ] The dev server starts and the game page loads without console errors.
- [ ] The canvas fills the viewport and the scene keeps correct proportions.
- [ ] Resize at 1440×900, 900×600, and 390×844; nothing stretches, overflows, or becomes unreachable.
- [ ] Overlays stay inside the viewport; pointer input outside controls reaches the canvas.
- [ ] The production build loads through `npm run build` and `npm run preview`.
- [ ] Saving a watched source file hot-reloads cleanly: one canvas, one overlay, no console errors.
- [ ] The main interaction stays responsive at the default camera distance.

## Stage 0 — shell, loop, and HUD

- [ ] A lit ground plane with perspective depth is visible.
- [ ] The HUD shows castle lives, money, and wave number; Start wave is enabled while idle.
- [ ] Activating Start wave advances the wave number, disables the button, and updates the status message.
- [ ] Reloading restores the initial state.
- [ ] The game loop renders continuously without console errors.

## Later stages

Add a short section here when a stage starts, for example:

- [ ] Stage 1: road and pads readable; enemy movement and leaks; tower placement and combat; victory, defeat, restart; sound cues.
- [ ] Stage 2: enemy roster and twelve-wave schedule.
- [ ] Stage 3: four tower types and balance.
- [ ] Stage 4: two lanes, river, bridges, castle, final pads.
- [ ] Stage 5: day, sunset, night, and lighting performance.
- [ ] Stage 6: full audio, effects, animation, UI polish, and final QA.

## Clean checkout

Verify the suite without a local `node_modules`:

```bash
git worktree add /tmp/opencode/td-clean HEAD
cd /tmp/opencode/td-clean
npm ci
npm run test
cd -
git worktree remove /tmp/opencode/td-clean
```

Record the commit, Node/npm versions, and result. If the install cannot run, record the limitation instead of marking the check confirmed.

## Recording results

- One row per check: `ID | backlog item | check | status | notes`.
- Status values: `PENDING`, `CONFIRMED`, `FAILED`, `WAIVED`.
- Notes include browser, viewport/DPR, hardware when relevant, commit, and what was observed.
- Record a failure with the observed behavior and the expected behavior.
- A waiver names who approved it and why.

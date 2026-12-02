# Verification Backlog

This file records manual checks that cannot be fully covered by automated tests: rendering, camera, input, visual readability, audio, and full playthroughs.

Add a row when an item reaches implementation. A backlog item is not `DONE` while a related check is `PENDING` or `FAILED`.

Status values: `PENDING`, `CONFIRMED`, `FAILED`, `WAIVED` (with a reason).

| ID | Backlog item | Check | Status | Notes |
| --- | --- | --- | --- | --- |
| VB-001 | TD-001 | The dev server serves the game shell; the canvas fills the viewport; the page has no console errors. | CONFIRMED | Chrome headless, 764x485 viewport; canvas 764x485; no console errors. |
| VB-002 | TD-002 | Resize the window at several sizes; the scene stays undistorted and the camera framing remains usable. | CONFIRMED | Headless Chrome: lit ground/grid rendered; 900x600 at DPR 3 produced a 1800x1200 canvas (ratio capped at 2); one canvas after reload; no console errors. |
| VB-003 | TD-101 | The visible road matches the waypoint route; enemies stay on the road at corners and near the goal. | PENDING | |
| VB-004 | TD-104 | Tower targeting feels predictable; projectiles and hits are readable at normal camera distance. | PENDING | |
| VB-005 | TD-105 | Complete a win, a loss, and a restart without reloading the page; no entities or state carry over. | PENDING | |
| VB-006 | TD-106 | Shoot, hit, and death cues are audible, correctly timed, and free of autoplay errors. | PENDING | |
| VB-007 | TD-107 | All six MVP success criteria from `docs/PROJECT.md` are confirmed in one session. | PENDING | |
| VB-008 | TD-405 | Play the full two-lane map through twelve waves; check lane distribution, cross-lane targeting, leaks, and wave completion. | PENDING | |
| VB-009 | TD-505 | The night scene stays at the target frame rate on the baseline machine with torches and combat effects active. | PENDING | |
| VB-010 | TD-605 | Complete a final twelve-wave run in the target browsers; check balance, readability, pause/restart, and console errors. | PENDING | |
| VB-011 | TD-003 | The loop advances continuously in the dev server and a module reload restarts it cleanly with a single canvas and no console errors. | CONFIRMED | Headless Chromium 158 with SwiftShader: 60 frames in 1.5 s; 111 frames after a source edit/reload; one canvas; no console errors. The edit triggered a full page reload because `main.ts` is not a self-accepting HMR boundary; loop dispose is covered by unit tests. |
| VB-012 | TD-004 | The HUD shows lives, money, wave, and status; Start wave disables during a wave; the layout holds at desktop and narrow sizes; the canvas still receives pointer input. | CONFIRMED | Headless Chromium 158 with SwiftShader. Initial 20 / 100 / 0; after activation wave 1 and a disabled button with status "Wave 1 started."; button 44 px tall and inside the viewport at 1440×900, 900×600, and 390×844; no horizontal overflow; `elementFromPoint` returns the canvas at all sizes; one HUD and one canvas after reload; no console errors. |
| VB-013 | TD-005 | A clean checkout installs with `npm ci` and passes the full test suite. | CONFIRMED | Worktree at commit `4fdd6e5`; Node 24.19.0, npm 11.17.0; `npm ci` installed with 0 vulnerabilities; 5 test files and 28 tests passed. |

## Adding a check

- Start from the stage template in [`SMOKE-CHECKLIST.md`](SMOKE-CHECKLIST.md); copy the executed rows here.
- Link it to one backlog item.
- State the exact scenario and what the tester should observe.
- Record the browser, hardware, and result in `Notes` when confirmed or failed.
- If a check is waived, record who approved the waiver and why.

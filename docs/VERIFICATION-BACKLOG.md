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
| VB-014 | TD-101 | The prototype road follows the waypoint route; four pads, spawn, and goal are visible; the camera frames the whole map and survives resize. | CONFIRMED | Headless Chromium 158 with SwiftShader. Re-checked after moving p3 to (17, −11.5), p4 to (−8, 15.5), and p5 to (−16, 15.5): screenshots at 1440×900 and 900×600 show one continuous road, four pads on clear grass at least 0.5 units from the lane edge, a cyan spawn ring, and a gold goal ring; 390×844 keeps the whole map visible; no console errors; one canvas, one HUD, and one map after a full reload. |
| VB-015 | TD-111 | The visual lab renders every registered key on a 1-unit grid with footprint rings, a scale reference, and a key/footprint table; the game page remains unchanged. | CONFIRMED | Headless Chrome at 1280×720: lab listing showed `prop.tree` (r2, height 5–9) and `prop.rock` (r1.2, height 1–2) with rings and a cyan 1-unit pole; no console errors. The game screenshot remained unchanged, and `dist/lab.html` was absent after the build. |
| VB-016 | TD-112 | The map definition and game scene are unchanged, no decoration prop is rendered, and there are no console errors. | CONFIRMED | Headless Chrome at 1280×720 shows the prototype map and HUD only; no tree or rock decoration appears. Resize to 900×600 at DPR 3 kept the canvas at 1800×1200 and produced no console errors. |
| VB-017 | TD-108 | At the gameplay camera, the island silhouette, cliffs, ground variation, road, four pads, spawn, and goal are readable; no later-stage props appear; there are no console errors or frame-rate regression. | CONFIRMED | Headless Chrome with SwiftShader at 1440×900: island meadow top with a two-band cliff skirt and instanced perimeter rocks, six ground patches, and two low terraces; one continuous road, four pads, cyan spawn ring, and gold goal ring visible and unobstructed; no river, bridge, castle, forest, or camp props; one canvas with the HUD, ~30 fps under software rendering, and no console errors. |
| VB-018 | TD-113 | At the gameplay camera, the river channel, waterfall, and stone bridge are readable; the bridge aligns with the route; the road, four pads, spawn, and goal stay unobstructed; no console errors or frame-rate regression. | CONFIRMED | Headless Chrome with SwiftShader at 1440×900: a turquoise river crosses the lower-right meadow in a recessed channel with foam edges and a waterfall at the south island edge; the stone bridge sits on the route crossing, spans both banks, and leaves the road, four pads, cyan spawn ring, and gold goal ring visible; ground patches and perimeter rocks stay clear of the water; one canvas with the HUD, ~30 fps under software rendering, and no console errors. |
| VB-019 | TD-114 | At the gameplay camera, the castle gate reads as the route destination; the goal ring and road endpoint stay visible; torches add no dynamic lights; no console errors or frame-rate regression. | CONFIRMED | Headless Chrome with SwiftShader at 1440×900: a stone gate with two towers, crenellations, an arched wooden door, side walls, blue banners, and two emissive torches stands beyond the goal; four steps face the road, the gold goal ring and final road segment remain visible in front, and no other prop or pad is covered; no added lights, one canvas with the HUD, ~29 fps under software rendering, and no console errors. |
| VB-020 | TD-600 | `/lab.html` shows the procedural `prop.rock` and the Blender GLB at the same grid scale with footprint rings and metrics; the game page and `dist` contain no lab or research asset; there are no console errors. | CONFIRMED | Headless Chrome with SwiftShader at 1440×900: both rocks render on the grid with gold and cyan rings, 20 triangles each, sizes 1.70×1.28×1.70 and 1.88×1.35×1.80, GLB load 94 ms; registry table and comparison table visible; no console errors; `dist` contains only the game bundle and no lab page or GLB. |

## Adding a check

- Start from the stage template in [`SMOKE-CHECKLIST.md`](SMOKE-CHECKLIST.md); copy the executed rows here.
- Link it to one backlog item.
- State the exact scenario and what the tester should observe.
- Record the browser, hardware, and result in `Notes` when confirmed or failed.
- If a check is waived, record who approved the waiver and why.

# Tasks

## 1. Shared kit and footprints

- [ ] 1.1 Add `src/render/visuals/kit.ts` with the shared palette and matte, flat-shaded, and unlit material recipes; verify `npm run typecheck` passes.
- [ ] 1.2 Add `src/render/visuals/footprints.ts` with the typed category table, footprint/pivot/forward records, and `getFootprintForVisualKey`; verify `npm run typecheck` passes.
- [ ] 1.3 Refactor `src/render/mapView.ts` to take colors and material recipes from the kit without changing map geometry or layout; verify `npm run test` and the map screenshot remain correct.
- [ ] 1.4 Update `src/render/visuals/procedural.ts` so the starter tree, rock, and fallback use the kit and the starter props fit their documented footprints; verify the procedural tests pass.

## 2. Kit and footprint tests

- [ ] 2.1 Add `src/render/visuals/kit.test.ts` covering palette colors and the matte, flat-shaded, and unlit recipes; verify `npm run test` passes.
- [ ] 2.2 Add `src/render/visuals/footprints.test.ts` covering every category, known key resolution, and prefix fallback; verify `npm run test` passes.
- [ ] 2.3 Extend `src/render/visuals/procedural.test.ts` to measure starter visual bounds against the footprint table and use the palette warning color for the fallback; verify `npm run test` passes.
- [ ] 2.4 Add `src/render/visuals/labBoundary.test.ts` asserting that `src/render/lab.ts` does not import game, map, or UI modules; verify `npm run test` passes.

## 3. Visual lab

- [ ] 3.1 Add `lab.html` and `src/render/lab.ts` with a 1-unit grid, footprint ring per key, scale reference, key/footprint table, resize handling, and HMR disposal; verify `npm run dev` serves `/lab.html` without console errors.
- [ ] 3.2 Confirm the lab renders and lists every key from `createStarterVisualRegistry`, uses the same registry/factories, and is not linked from `index.html`.

## 4. Verification and documentation

- [ ] 4.1 Run `npm run check` and `openspec validate td-111-visual-kit-lab --strict`; verify every command succeeds.
- [ ] 4.2 Open `/lab.html` in a browser, confirm silhouettes, footprint rings, the 1-unit scale reference, and the key table, and record the result in `docs/VERIFICATION-BACKLOG.md`.
- [ ] 4.3 Confirm the game page is visually unchanged and that `dist/lab.html` is absent after `npm run build`.
- [ ] 4.4 Update the README project status to the next unblocked backlog item and verify it matches `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `visual-kit` spec, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-111 done only after the checks and lab review are confirmed.

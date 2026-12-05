# Tasks

## 1. Prop visuals

- [x] 1.1 Add `src/render/visuals/props.ts` with shared pine/rock parts and factories for tent, fence, cart, lamp, and ruin; keep each prop within the generic prop footprint and ≤ 60 triangles; verify `npm run typecheck` passes.
- [x] 1.2 Register the new keys in `src/render/visuals/procedural.ts`, expand `STARTER_VISUAL_KEYS`, and update the visual lab/footprint tests; verify `npm run test` passes.

## 2. Decoration content

- [x] 2.1 Populate `src/map/prototypeDecorations.ts` with pine clusters, boulders, and camp props on the left/top meadow edges and lower-left camp; include rotation, scale, and seeds.
- [x] 2.2 Add clearance tests for route, pads, spawn, goal, river, and castle gate, and update `prototypeDecorations.test.ts` for the new key counts and bounds.

## 3. Rendering and integration

- [x] 3.1 Add `src/render/decorationsView.ts` with instanced pines/rocks, registry-resolved camp props, transforms, and disposal; add `decorationsView.test.ts` for instance counts, finite matrices, and teardown.
- [x] 3.2 Integrate the decoration view into `src/render/mapView.ts`, pass `PROTOTYPE_DECORATIONS` from `src/main.ts`, and update the map view tests.

## 4. Verification and documentation

- [x] 4.1 Run `npm run check` and `openspec validate td-115-forest-camp-props --strict`; verify every command succeeds.
- [x] 4.2 Open the game at the gameplay camera and confirm the forest/camp frames the meadow, the road/pads/spawn/goal/gate/river stay visible, no props float or clip, and there are no console errors or frame-rate regression; record the result as VB-021 in `docs/VERIFICATION-BACKLOG.md`.
- [x] 4.3 Confirm no gameplay or map-contract changes were made and update the README project status to the next unblocked backlog item.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `map-props` spec, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-115 done only after the checks and visual review are confirmed.

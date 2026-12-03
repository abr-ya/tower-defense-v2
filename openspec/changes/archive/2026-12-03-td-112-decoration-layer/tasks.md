# Tasks

## 1. Decoration contract

- [x] 1.1 Add `src/map/decorations.ts` with `DecorationAnchor`, `DecorationLayer`, validation issue types, and `validateDecorationLayer`; verify `npm run typecheck` passes.
- [x] 1.2 Add `src/map/prototypeDecorations.ts` with `PROTOTYPE_DECORATIONS` bound to the prototype map and two tree anchors plus one rock anchor; verify `npm run typecheck` passes.

## 2. Validation tests

- [x] 2.1 Add `src/map/decorations.test.ts` covering a valid layer, unknown and empty keys, map-id mismatch, out-of-bounds positions, invalid rotation/seed, and non-positive scale; verify `npm run test` passes.
- [x] 2.2 Add `src/map/prototypeDecorations.test.ts` validating the prototype layer against `PROTOTYPE_MAP` and the starter visual keys; verify `npm run test` passes.
- [x] 2.3 Add `src/map/decorationBoundary.test.ts` asserting that the decoration modules do not import `three`; verify `npm run test` passes.

## 3. Verification and documentation

- [x] 3.1 Run `npm run check` and `openspec validate td-112-decoration-layer --strict`; verify every command succeeds.
- [x] 3.2 Start the app and confirm `MapDefinition` behavior and the game scene are unchanged, no decoration prop is rendered, and there are no console errors; record the result in `docs/VERIFICATION-BACKLOG.md`.
- [x] 3.3 Update the README project status to the next unblocked backlog item and verify it matches `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, sync the `map-decorations` spec, archive the change, and commit the resulting specs and backlog updates separately.
- Update `docs/BACKLOG.md` to mark TD-112 done only after the checks and scope review are confirmed.

# Proposal

## Why

TD-005 is the last Stage 0 item. Vitest is already installed and the suite covers state, the loop, viewport metrics, the HUD view model, and the state store, but the quality gate is still four commands typed by hand, an empty or misconfigured test run silently passes, and there is no reusable manual smoke checklist for stage acceptance. This change closes those baseline gaps instead of duplicating work already delivered by TD-001, TD-003, and TD-004.

## What Changes

- Add an aggregate `npm run check` script that runs lint, typecheck, test, and build in that order.
- Remove `passWithNoTests` from the Vitest config so a missing test suite fails the gate.
- Add `docs/SMOKE-CHECKLIST.md`: a reusable checklist template for install, dev server, production preview, console, resize, HMR, and stage-specific manual checks, with instructions for recording results in the verification backlog.
- Reference the checklist from the README and the verification backlog workflow.
- Verify `npm ci` followed by `npm run test` in a clean checkout and record the result in the verification backlog.
- Update the README development section to use `npm run check` and link the checklist.
- No game behavior changes, no new dependencies, and no new gameplay content.

## Capabilities

### New Capabilities

None. This is tooling and documentation; the change sets `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- `package.json` gains the `check` script; no dependency changes.
- `vite.config.ts` drops the no-tests escape hatch.
- New `docs/SMOKE-CHECKLIST.md`, plus small edits to `README.md` and `docs/VERIFICATION-BACKLOG.md`.
- A clean-checkout verification is recorded as a new manual check.

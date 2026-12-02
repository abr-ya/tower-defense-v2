# Design

## Context

See `proposal.md` for motivation. The current baseline is:

- `package.json` exposes `dev`, `build`, `preview`, `lint`, `typecheck`, and `test`.
- `vite.config.ts` includes `src/**/*.test.ts` and sets `passWithNoTests: true`.
- 28 tests pass across five files; state, loop, viewport metrics, HUD view model, and state store are covered.
- `docs/VERIFICATION-BACKLOG.md` records manual checks but has no reusable template.
- The README lists the four gate commands but does not combine them.

## Goals / Non-Goals

**Goals**

- One command that runs the full local quality gate.
- A test run that fails when the suite is missing or misconfigured.
- A checklist that makes stage acceptance repeatable across people and sessions.
- Evidence that the gate works from a clean install.

**Non-Goals**

- CI configuration, coverage thresholds, browser E2E infrastructure, or new dependencies.
- New gameplay tests for systems that do not exist yet (economy, towers, waves).
- Editing `AGENTS.md`; the workflow link belongs in the README and verification backlog.

## Decisions

### 1. Aggregate `check` script instead of a task runner

Add `"check": "npm run lint && npm run typecheck && npm run test && npm run build"`.

- Order is cheapest and most local first: lint and typecheck fail fast, tests come before the bundler.
- Why not `npm-run-all` or a task runner: one shell chain is enough and adds no dependency.
- `build` already runs `tsc --noEmit`, so typecheck runs twice in the chain. That is a few seconds and keeps each script independently usable; avoiding the duplication would make `build` depend on a developer having run `typecheck` first.

### 2. Remove the no-tests escape hatch

Delete `passWithNoTests: true` from the Vitest config.

- Why: a typo in the include pattern or an accidentally deleted suite currently reports success. The baseline must fail loudly.
- Trade-off: a filtered run that matches no tests also fails. That is the desired signal, and the full suite is the documented gate.

### 3. Markdown smoke checklist template

Create `docs/SMOKE-CHECKLIST.md` with:

1. **Before you start**: branch, commit, Node version, browser, install status.
2. **Automated gate**: `npm ci`, `npm run check`.
3. **Universal manual checks**: dev server loads, no console errors, canvas fills the viewport, resize, production preview, HMR.
4. **Stage-specific checks**: a short section per current stage, starting with Stage 0 canvas/HUD and reserved space for later stages.
5. **Recording**: copy the executed rows into `docs/VERIFICATION-BACKLOG.md` with browser, viewport, result, and notes.

Why a template instead of prose: testers can copy rows directly, and the verification backlog stays the single record of confirmed checks. The template is not a checklist of all possible features; it is the minimum every stage must pass, plus a place for stage extras.

### 4. Clean-checkout verification with a temporary worktree

Verify from a separate worktree at the same commit:

```bash
git worktree add /tmp/opencode/td-005-clean HEAD
cd /tmp/opencode/td-005-clean
npm ci
npm run test
```

- Why a worktree instead of a fresh clone: same commit, no remote dependency, and an isolated `node_modules`.
- `npm ci` proves the lockfile is sufficient; `npm run test` proves the suite does not depend on local state.
- Remove the worktree after recording the result. If package installation is unavailable, report the limitation instead of claiming the check.

### 5. Reference the checklist from existing workflow docs

- README development section: replace the four-command list with `npm run check` and link the smoke checklist.
- Verification backlog: add a line under "Adding a check" pointing to the template.
- Why not `AGENTS.md`: it is the agent agreement, and the project docs already host the human workflow. Keeping the reference in README and the verification backlog avoids mixing agent rules with tester instructions.

## Risks / Trade-offs

- **`npm ci` needs the npm registry or a warm cache** → if the install cannot run, record it as blocked instead of marking the check confirmed.
- **Manual checklist can drift from actual features** → keep stage-specific sections short and update them when a stage ends.
- **`npm run check` takes longer than `npm run test`** → it is the documented submission gate, not the inner development loop; `npm run test` and `npm run dev` stay fast.
- **Removing `passWithNoTests` can surprise filtered runs** → document the full-suite command and keep the failure visible.

## Migration Plan

No persisted data or runtime changes. Reverting the commit restores the previous scripts and tests. The checklist is additive documentation.

## Open Questions

None.

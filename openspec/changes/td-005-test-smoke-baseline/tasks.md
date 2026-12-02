# Tasks

## 1. Quality gate

- [x] 1.1 Add the `check` script to `package.json` as `npm run lint && npm run typecheck && npm run test && npm run build`, and update the README development section to use it; verify `npm run check` succeeds.
- [x] 1.2 Remove `passWithNoTests` from `vite.config.ts`; verify `npm run test` still passes with the full suite and that the config has no escape hatch left.

## 2. Smoke checklist

- [x] 2.1 Add `docs/SMOKE-CHECKLIST.md` with prerequisites, automated gate, universal manual checks, Stage 0 checks, later-stage placeholders, and recording instructions; verify every section is present.
- [x] 2.2 Link the checklist from the README documentation list and from the verification backlog's "Adding a check" section; verify both links resolve.

## 3. Clean checkout

- [ ] 3.1 Create a temporary worktree at HEAD, run `npm ci` and `npm run test`, record the Node/npm versions and result, then remove the worktree; verify the suite passes without the existing `node_modules`.

## 4. Verification and documentation

- [x] 4.1 Run `npm run check` and `openspec validate td-005-test-smoke-baseline --strict`; verify every command succeeds.
- [ ] 4.2 Record the clean-checkout result as `VB-013` in `docs/VERIFICATION-BACKLOG.md` and update the README status to point at TD-101.

## Workflow follow-up

- Commit the approved planning package before implementation.
- After implementation, archive the change and commit the documentation and backlog updates.
- Mark TD-005 done in `docs/BACKLOG.md` only after the clean-checkout and smoke checks are confirmed.

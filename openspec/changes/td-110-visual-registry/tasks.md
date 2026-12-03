# Tasks

## 1. Registry contracts

- [ ] 1.1 Add `src/render/visuals/types.ts` and `src/render/visuals/registry.ts` with the visual key, instance, factory, and registry contracts; registration, duplicate rejection, lookup, key listing, and fallback resolution; verify `npm run typecheck` passes.
- [ ] 1.2 Add `src/render/visuals/registry.test.ts` covering registered-key creation, independent instances, duplicate rejection, key listing, and unknown-key fallback; verify `npm run test` passes.

## 2. Starter visuals and fallback

- [ ] 2.1 Add `src/render/visuals/procedural.ts` with the `prop.tree` and `prop.rock` factories, the bright unlit fallback, a starter registry factory, and per-instance disposal; verify `npm run typecheck` and `npm run lint` pass.
- [ ] 2.2 Add `src/render/visuals/procedural.test.ts` covering finite geometry, fallback marking, and independent disposal; verify `npm run test` passes.
- [ ] 2.3 Confirm no simulation, content, or map module imports the new render modules or Three.js; verify with a targeted search.

## 3. Verification and documentation

- [ ] 3.1 Run `npm run check` and `openspec validate td-110-visual-registry --strict`; verify every command succeeds.
- [ ] 3.2 Open `npm run dev`, confirm the existing map still renders unchanged and the console is clean; no new browser view is expected.
- [ ] 3.3 Update the README status to point at TD-111; verify it matches the next item in `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in reviewable stages and keep every commit buildable.
- After implementation, sync the `visual-registry` spec, archive the change, and commit the specs and backlog updates separately.
- Mark TD-110 done in `docs/BACKLOG.md` only after the checks are confirmed.

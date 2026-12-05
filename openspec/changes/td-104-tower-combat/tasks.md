# Tasks

## 1. Enemy kill result and content values

- [ ] 1.1 Change `src/game/enemies.ts` so `damageEnemy` returns whether that hit removed the enemy, leave `damageAll` void, and add the optional `flying` field to `EnemySnapshot`; verify `npm run typecheck` passes.
- [ ] 1.2 Extend `src/game/enemies.test.ts` with lethal/nonlethal/repeated kill-result cases; add `src/content/enemies.ts` with the basic reward and tune the archer stats in `src/content/towers.ts`; verify `npm run test` passes.

## 2. Combat system

- [ ] 2.1 Add `src/game/towerCombat.ts` with target selection by range/progress/air capability, cooldowns, homing projectiles, damage, kill callbacks, projectile snapshots, and reset; verify `npm run typecheck` passes.
- [ ] 2.2 Add `src/game/towerCombat.test.ts` covering furthest-progress targeting, range rejection, air filtering, idle towers, fire cadence, projectile hit damage, dead-target fizzle, exactly-once reward, no reward on leak, and reset; verify `npm run test` passes.

## 3. Projectile view

- [ ] 3.1 Add `src/render/projectileView.ts` with shared projectile geometry/material, sync by snapshot, removal, and disposal; add `src/render/projectileView.test.ts`; verify `npm run typecheck`, `npm run lint`, and `npm run test` pass.

## 4. Integration

- [ ] 4.1 Create combat and projectile views in `src/main.ts`, update combat after enemy movement, sync projectile visuals, credit kill rewards to the store, and dispose both; verify `npm run dev` shows a tower firing and killing an enemy.

## 5. Verification and documentation

- [ ] 5.1 Run `npm run check` and `openspec validate td-104-tower-combat --strict`; verify every command succeeds.
- [ ] 5.2 In the browser, build a tower, spawn an enemy, observe projectiles and damage, confirm the kill adds the reward once, and confirm an idle tower does not fire; record `VB-016`.
- [ ] 5.3 Update the README status to point at TD-116; verify it matches the next item in `docs/BACKLOG.md`.

## Workflow follow-up

- Commit the approved planning package before implementation.
- Implement in reviewable stages and keep every commit buildable.
- After implementation, sync the `tower-combat` and `enemy-runtime` specs, archive the change, and commit the specs and backlog updates separately.
- Mark TD-104 done in `docs/BACKLOG.md` only after the checks and the manual browser check are confirmed.

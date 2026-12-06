# Design

## Context

See `proposal.md` for motivation and the spec deltas for the behavior contract.

TD-105 introduced repeatable waves but always returned to idle. `EnemyRuntime` can remove enemies but has no reset; `TowerPlacement` and `TowerCombat` already expose reset; `TowerView` can remove one tower at a time but has no clear-all. The HUD start button currently disables only during `wave`. TD-117 adds outcomes, an overlay, and a full restart, then TD-107 verifies the complete MVP loop.

## Goals / Non-Goals

**Goals**

- Final-wave victory and zero-life defeat with a frozen battlefield.
- A modal result overlay with clear copy and Restart.
- A restart that leaves no wave, enemy, projectile, tower, cooldown, ghost, or overlay residue.
- Testable outcome helpers and reset primitives.

**Non-Goals**

- Twelve-wave schedule, scoring, statistics, or persistence.
- Pause or abandon-match controls.
- Audio, animation, or final art.
- Changing combat, placement, or wave composition beyond the final-wave count.

## Decisions

### 1. Final-wave count and outcome helpers

`src/content/waves.ts` gains `MVP_WAVE_COUNT = 3`.

`src/game/matchOutcome.ts`:

```ts
type MatchOutcome = "victory" | "defeat";

function isFinalWave(waveNumber: number, totalWaves = MVP_WAVE_COUNT): boolean;
function isDefeated(castleLives: number): boolean;
```

- Three waves are the placeholder MVP match; TD-205 replaces the count with the twelve-wave schedule.
- `isFinalWave` uses `waveNumber >= totalWaves` so an unexpected extra wave cannot avoid victory forever.
- `isDefeated` treats zero or negative lives as defeat.

### 2. Outcome transitions

`main.ts` owns the transitions:

- `finishWave()`:
  - ignore unless the phase is still `wave`;
  - if `isFinalWave(waveNumber)` → `endMatch("victory")`;
  - otherwise set phase idle and report the cleared wave.
- Leak callback:
  - apply the existing castle-life loss;
  - if `isDefeated(lives)` → `endMatch("defeat")`.
- `endMatch(outcome)`:
  - ignore if already victory/defeat;
  - cancel placement and hide its ghost;
  - stop the wave runtime;
  - set the outcome phase;
  - show the overlay and set a short HUD status.

Defeat wins a same-frame tie because the leak callback runs during enemy movement, before wave completion is checked; the phase guard then prevents victory.

### 3. Frozen end state

The loop checks the store phase before simulation:

```ts
const { phase } = store.getState();
if (phase === "victory" || phase === "defeat") {
  return;
}
```

Rendering continues, but enemy movement, combat, wave spawning, and projectiles stop. This preserves the battlefield behind the overlay until restart.

### 4. HUD start availability

`createHudView` changes `startDisabled` from `phase === "wave"` to `phase !== "idle"`.

- Idle: enabled.
- Wave, victory, defeat: disabled.
- The build control is blocked by the modal overlay; no separate HUD state is needed.

### 5. Result overlay

`src/ui/matchOverlay.ts` creates one DOM overlay:

```html
<div class="match-overlay" hidden role="dialog" aria-modal="true">
  <div class="match-overlay__panel">
    <h2>Victory</h2>
    <p>The castle stands.</p>
    <button type="button">Restart</button>
  </div>
</div>
```

- `show(outcome)` sets copy, removes `hidden`, and focuses Restart.
- `hide()` restores `hidden` without removing the element.
- `dispose()` removes the listener and element.
- Copy lives in a pure `getMatchOverlayCopy(outcome)` helper for unit tests.
- CSS puts the overlay above the HUD (`z-index` above 10), blocks pointer interaction, dims and blurs the scene, and sizes the panel for desktop and narrow windows.

### 6. Restart/reset

`EnemyRuntime` gains `reset()` that clears active enemies and resets IDs; `TowerView` gains `clear()` that removes every tower visual but keeps the view group reusable.

`restartMatch()` in `main.ts` runs in this order:

1. exit placement mode and hide the ghost;
2. hide the overlay;
3. `store.reset()`;
4. `waveRuntime.reset()`;
5. `enemyRuntime.reset()`;
6. `towerPlacement.reset()`;
7. `combat.reset()`;
8. `towerView.clear()`;
9. `enemyView.sync([])`;
10. `projectileView.sync([])`;
11. set the HUD status to the ready message.

Store reset restores lives, money, wave number, and idle phase and re-enables Start wave through the subscription.

Restart is idempotent: missing entries and already-hidden overlays are no-ops.

### 7. Testing and verification

- Unit tests: final-wave helper, defeat helper, enemy reset, tower-view clear, HUD start disabled in end states, overlay copy.
- Manual `VB-005`:
  - win three waves (debug damage may speed this up), see victory, restart, verify clean state;
  - lose by letting debug-spawned enemies leak until lives are zero, see defeat, restart, verify clean state;
  - confirm no entities, towers, projectiles, or overlay survive restart.

## Risks / Trade-offs

- **Debug-spawned enemies can delay or cause defeat** → development-only controls; restart clears everything.
- **Three waves is a placeholder** → TD-205 replaces the count; the outcome rule is data-driven through `MVP_WAVE_COUNT`.
- **Overlay z-index/focus can trap input** → it is modal by design; Restart is the only action until the match resets.
- **Restart misses a subsystem** → explicit reset list and view-clear tests; the manual check verifies the visible world.
- **Defeat and victory in one frame** → defeat takes precedence via phase guard and leak order.
- **Tower view clear vs dispose** → clear keeps the group reusable for the next match; dispose remains for teardown.

## Migration Plan

Additive outcome layer. TD-105 behavior is preserved for non-final waves. TD-107 will run the final acceptance.

## Open Questions

None. Score, statistics, and twelve-wave composition are out of scope.

# Proposal

## Why

TD-103 placement works, but the player only learns whether a pad is valid after clicking it. A ghost preview that follows the pointer and shows allowed/denied state makes placement predictable and uses the existing placement rules without changing them.

## What Changes

- Add a non-mutating `canPlace` check to the placement system; `place` uses the same check before creating a tower.
- Add pointer hover reporting to the pad picker: the hovered pad or the ground point under the pointer.
- Add a placement ghost view: a translucent archer watchtower with a colored pad ring, using the existing visual registry.
- Add neutral, allowed, and denied ghost states with matching cursor feedback; no size change.
- Wire hover, ghost lifecycle, pad placement, cancellation, and teardown in `main.ts`.
- Add unit tests for `canPlace`, ghost state/material/ring behavior, and disposal.
- No changes to placement rules, money, combat, or HUD semantics.

## Capabilities

### New Capabilities

- `placement-preview`: the non-mutating placement check, pointer hover feedback, ghost visuals, validity states, and cursor/ring feedback.

### Modified Capabilities

None. Placement rules and HUD behavior stay unchanged.

## Impact

- `src/game/towerPlacement.ts` gains `canPlace`; `src/input/padPicker.ts` gains hover reporting.
- New `src/render/placementGhostView.ts`; `src/main.ts` and `src/style.css` gain ghost/cursor wiring.
- New tests; no new dependencies.

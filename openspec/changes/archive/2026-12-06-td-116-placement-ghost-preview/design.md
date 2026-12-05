# Design

## Context

See `proposal.md` for motivation and `specs/placement-preview/spec.md` for the behavior contract.

TD-103 already provides pad picking, placement rules, and the build control. The preview needs a non-mutating validity check, hover reporting from the picker, and a render-only ghost that uses the existing `tower.archer` registry entry.

## Goals / Non-Goals

**Goals**

- Show a ghost tower while placement mode is active.
- Snap to pads and follow the ground pointer elsewhere.
- Make allowed and denied states obvious before clicking.
- Keep the preview completely non-mutating.
- Reuse the existing tower visual and palette.

**Non-Goals**

- New placement rules or costs.
- Changing tower footprint or size.
- Tower selection, range ring, or stats panel (TD-306).
- Touch-specific hover behavior.
- Any HUD redesign.

## Decisions

### 1. Non-mutating `canPlace`

`TowerPlacement` gains:

```ts
canPlace(
  pad: TowerPad,
  definition: TowerDefinition,
  money: number,
): PlacementFailure | null;
```

- Returns `"occupied"` or `"insufficient-funds"`, or `null` when valid.
- `place()` calls `canPlace()` and only creates a tower when it returns `null`.
- The check reads the owned tower list and money value without mutating either.

This is the single source of truth for both the preview and the actual placement.

### 2. Hover reporting in the pad picker

`PadPickerOptions` gains:

```ts
onHover?: (padId: string | null, point: WorldPoint | null) => void;
```

- `pointermove` raycasts the pad objects first.
- Over a pad: report the pad id and `null` point; the caller snaps to the pad center.
- Outside pads: intersect the ray with the ground plane `y = 0` and report the world point.
- `pointerleave` reports `(null, null)` so the ghost hides when the pointer leaves the canvas.
- The picker still reports only pad ids on `pointerdown`; it never decides validity or mutates towers.

Pointer moves are cheap here: four pad groups and no scene-wide raycast.

### 3. Ghost view

`src/render/placementGhostView.ts`:

```ts
type GhostState = "hidden" | "neutral" | "allowed" | "denied";

interface PlacementGhost {
  update(state: GhostState, position: WorldPoint | null): void;
  dispose(): void;
}
```

- Builds one `tower.archer` visual through the registry and keeps it for the whole placement session.
- Traverses the visual's meshes once and collects their materials.
- Applies a state color and opacity:
  - allowed: green, opacity ~0.55;
  - denied: warning magenta, opacity ~0.3;
  - neutral: stone, opacity ~0.4.
- Every ghost material becomes `transparent`, has `depthWrite = false`, and gets the state tint.
- Adds a flat `RingGeometry` pad marker at the ghost position. The ring is visible only for allowed/denied and uses the same state color.
- `hidden` or a null position makes the group invisible.
- Disposal disposes the tower visual, the ring geometry/material, and removes the group.
- The ghost is not in `mapView.padObjects`, so the picker cannot raycast it.

Why tint materials rather than scale: size implies a different footprint, while transparency plus color and ring read as “preview/validity.”

### 4. Bootstrap state machine

`main.ts` keeps:

- `placementMode`;
- `hoveredPadId`, `hoveredPoint`.

`setPlacementMode(false)` hides the ghost and removes canvas cursor classes. Entering placement resets hover state and adds `is-placement` to the canvas.

`handleHover(padId, point)`:

- ignore when not in placement mode;
- pad found → `canPlace` → allowed/denied, snap ghost to the pad, toggle `is-placement-denied`;
- no pad but ground point → neutral ghost at the point;
- no point → hide.

`setPlacementMode(true)` leaves the ghost hidden until the first pointer move; the build button is in the HUD, so there is no meaningful pad under the pointer at that moment.

Placement success, cancellation, Wave start, and Escape all call `setPlacementMode(false)`, which hides the ghost. The existing placement path still deducts the cost exactly once.

### 5. Cursor styling

CSS:

```css
#game.is-placement {
  cursor: crosshair;
}

#game.is-placement.is-placement-denied {
  cursor: not-allowed;
}
```

The classes are the only new styling; the ghost itself is a 3D object.

### 6. Testing

- `towerPlacement.test.ts`: `canPlace` valid/occupied/insufficient and no mutation.
- `placementGhostView.test.ts`: initial hidden, allowed/denied/neutral updates, ring visibility and color, disposal.
- Existing pad-picker `findPadId` tests stay; hover wiring is covered by the manual browser check because the adapter needs DOM events.
- `VB-017`: allowed/denied/neutral hover, ring/cursor changes, success/cancel hide, no console errors.

## Risks / Trade-offs

- **Pointermove raycasts every event** → only four pads and no recursion into the whole scene; acceptable for the MVP.
- **Ghost materials are tinted in place** → the ghost visual is dedicated to the ghost and disposed after; no shared material is modified.
- **Hover state can lag after opening the build control** → the ghost stays hidden until the first move, which avoids showing a stale pad.
- **Cursor classes can stick if pointer leaves** → `pointerleave` reports null and clears the denied class.
- **Ghost may overlap HUD** → the ghost follows only canvas pointer events; HUD buttons keep pointer events and do not feed the picker.

## Migration Plan

Additive. Placement rules and HUD remain the same; removing the ghost view and hover callback restores TD-103 behavior.

## Open Questions

None. Touch hover is deliberately deferred; mouse is the current baseline.

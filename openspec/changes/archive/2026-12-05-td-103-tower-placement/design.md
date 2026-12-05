# Design

## Context

See `proposal.md` for motivation and `specs/tower-placement/spec.md`, `specs/hud/spec.md` for the behavior contract.

The enemy runtime and enemy view already follow a pure-runtime plus render-sync pattern. The map owns four `TowerPad` records, the visual registry resolves keys to procedural instances, and the HUD already owns the status line and game-state subscription. TD-103 adds the first player action that changes the battlefield.

## Goals / Non-Goals

**Goals**

- One pure placement system that owns built towers and decides success or failure.
- One pointer adapter that turns a canvas click into a pad id or a miss.
- One tower visual key, the archer watchtower, resolved through the existing registry.
- Clear feedback and cancellation.
- A foundation TD-104 can extend with targeting and projectiles.

**Non-Goals**

- Combat, range checks, cooldowns, projectiles, damage, or rewards (TD-104).
- Four tower types or a full shop (TD-301).
- Tower selection, range ring, stats panel, or sound (TD-306).
- Restart/reset wiring (TD-105).
- Persistence or save data.

## Decisions

### 1. Minimal typed archer definition

`src/content/towers.ts` defines:

```ts
interface TowerDefinition {
  id: string;
  name: string;
  cost: number;
  range: number;
  fireInterval: number;
  damage: number;
  projectileSpeed: number;
  targetsAir: boolean;
  visualKey: string;
}

export const ARCHER_TOWER: TowerDefinition = {
  id: "archer",
  name: "Archer tower",
  cost: 50,
  range: 11,
  fireInterval: 1,
  damage: 10,
  projectileSpeed: 22,
  targetsAir: true,
  visualKey: "tower.archer",
};
```

Values are placeholders for TD-104 and TD-107 tuning. TD-301 will expand definitions and the shop; this item only proves one type end to end. The definition contains no Three.js types.

### 2. Placement system owns towers

`src/game/towerPlacement.ts` exposes:

```ts
interface Tower {
  id: string;
  padId: string;
  position: WorldPoint;
  definition: TowerDefinition;
}

type PlacementFailure = "occupied" | "insufficient-funds";

type PlacementResult =
  | { ok: true; tower: Tower; cost: number }
  | { ok: false; reason: PlacementFailure };

interface TowerPlacement {
  getTowers(): readonly Tower[];
  place(pad: TowerPad, definition: TowerDefinition, money: number): PlacementResult;
  reset(): void;
}
```

Rules:

- occupied pads fail before the money check;
- money below `definition.cost` fails;
- a successful result contains a new tower with a generated `tower-N` id and the pad position;
- the system never mutates money or the game-state store; the caller applies `cost` once;
- `reset()` clears towers and the id counter for TD-105.

Why a system instead of a bare array in `main.ts`: TD-104 needs the tower list for targeting, and TD-105 needs to clear it on restart. Keeping the list in one testable module prevents the composition root from becoming the tower database.

### 3. Pad picking

- `MapView` groups each pad body and rim under a `Group` with `userData.padId` and exposes `padObjects: ReadonlyMap<string, Group>`.
- `src/input/padPicker.ts` listens for primary-button `pointerdown` on the canvas, builds a normalized pointer, raycasts against the pad groups recursively, and walks up from the hit object to the nearest `userData.padId`.
- A miss reports `null` so the caller can cancel placement.
- A window `keydown` listener reports Escape as a cancellation.
- `findPadId(object)` is exported and unit-tested independently of DOM events.
- The picker does not know about money, tower definitions, or the HUD; it only reports pad ids.

### 4. Tower visual and view

- `src/render/visuals/towers.ts` builds `tower.archer`: stone/wood base, platform, blue roof, flag, and a `muzzle` attachment for TD-104.
- The visual uses the shared palette and material kit and fits the tower footprint (base radius 2.4, height 6–8).
- It is registered in the starter registry, so the existing visual lab and registry tests cover it automatically.
- `src/render/towerView.ts` owns a `Group`, creates a visual through the registry for each placed tower, positions it at `tower.position`, and disposes every visual on teardown.
- The tower view does not decide placement or stats; it receives already-built towers.

### 5. HUD build control

- The HUD gets an actions row with a build button and the existing Start wave button.
- The build button label includes the archer cost, for example `Build archer · 50g`.
- `onBuildTower` is supplied by the bootstrap; the HUD owns only the presentation.
- `setPlacementMode(active)` toggles `aria-pressed` and an active class.
- Existing status messages report: select a pad, tower built, pad occupied, insufficient funds, and cancelled.
- The build button remains clickable when unaffordable so the player gets explicit feedback; the bootstrap decides whether placement starts.

### 6. Bootstrap flow

`main.ts` creates one visual registry, one tower placement system, one tower view, and one pad picker. It keeps a `placementMode` flag:

1. Build control toggled:
   - active → cancel;
   - money below cost → status "Not enough gold.";
   - otherwise → activate placement, status "Select an empty pad."
2. Pad clicked:
   - miss → cancel;
   - hit → `towerPlacement.place(pad, ARCHER_TOWER, money)`;
   - success → `store.update({ money: money - cost })`, `towerView.add(tower)`, exit mode, status "Archer tower built.";
   - occupied/insufficient → status message, keep mode for another pad.
3. Escape → cancel.

The `cost` is deducted exactly once, only from the successful branch. Start-wave behavior is unchanged; placement is allowed before or during a wave because TD-105 owns the match lifecycle.

Teardown order: `loop.stop()`, `padPicker.dispose()`, `hud.dispose()`, `towerView.dispose()`, `enemyView.dispose()`, `mapView.dispose()`, `viewport.dispose()`.

### 7. Verification

- Unit tests: placement success, occupied, insufficient, unique ids, reset, definition values, pad-id lookup, tower-view add/dispose.
- Manual check `VB-015`: build on a free pad, cost drops once, tower is visible; second tower on the same pad is rejected; spend down and verify insufficient feedback; cancel with button/Escape/background; no console errors.

## Risks / Trade-offs

- **Raycast clicks miss thin pads** → pad groups include the body and rim and use a generous pad radius; the manual check covers the real camera.
- **HUD overlay blocks the canvas** → only buttons enable pointer events; the status and stats remain passthrough.
- **Cost deducted twice** → only the successful bootstrap branch updates money; unit tests pin the placement result contract.
- **Tower visual obstructs the road** → footprint stays within the pad radius; manual check at the gameplay camera.
- **Placement system grows into combat** → keep placement rules separate; TD-104 adds combat around the same tower list.

## Migration Plan

No persisted data. The tower system, view, picker, and HUD control are additive; TD-104 extends the tower definition and placement system rather than replacing them.

## Open Questions

None. Tower stats and cost are placeholders fixed by TD-107 tuning.

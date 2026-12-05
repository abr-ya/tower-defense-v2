import type { TowerDefinition } from "../content/towers";
import type { TowerPad, WorldPoint } from "../map/types";

export interface Tower {
  id: string;
  padId: string;
  position: WorldPoint;
  definition: TowerDefinition;
}

export type PlacementFailure = "occupied" | "insufficient-funds";

export type PlacementResult =
  | { ok: true; tower: Tower; cost: number }
  | { ok: false; reason: PlacementFailure };

export interface TowerPlacement {
  getTowers: () => readonly Tower[];
  canPlace: (
    pad: TowerPad,
    definition: TowerDefinition,
    money: number,
  ) => PlacementFailure | null;
  place: (
    pad: TowerPad,
    definition: TowerDefinition,
    money: number,
  ) => PlacementResult;
  reset: () => void;
}

export function createTowerPlacement(): TowerPlacement {
  const towers: Tower[] = [];
  let nextId = 1;

  const canPlace = (
    pad: TowerPad,
    definition: TowerDefinition,
    money: number,
  ): PlacementFailure | null => {
    if (towers.some((tower) => tower.padId === pad.id)) {
      return "occupied";
    }

    if (!Number.isFinite(money) || money < definition.cost) {
      return "insufficient-funds";
    }

    return null;
  };

  return {
    getTowers: () => towers,
    canPlace,
    place: (pad, definition, money) => {
      const failure = canPlace(pad, definition, money);

      if (failure) {
        return { ok: false, reason: failure };
      }

      const tower: Tower = {
        id: `tower-${nextId}`,
        padId: pad.id,
        position: { x: pad.position.x, z: pad.position.z },
        definition,
      };
      nextId += 1;
      towers.push(tower);

      return { ok: true, tower, cost: definition.cost };
    },
    reset: () => {
      towers.length = 0;
      nextId = 1;
    },
  };
}

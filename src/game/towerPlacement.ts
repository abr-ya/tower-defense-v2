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

  return {
    getTowers: () => towers,
    place: (pad, definition, money) => {
      if (towers.some((tower) => tower.padId === pad.id)) {
        return { ok: false, reason: "occupied" };
      }

      if (!Number.isFinite(money) || money < definition.cost) {
        return { ok: false, reason: "insufficient-funds" };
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

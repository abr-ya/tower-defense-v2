export interface TowerDefinition {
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
  range: 13,
  fireInterval: 0.8,
  damage: 20,
  projectileSpeed: 18,
  targetsAir: true,
  visualKey: "tower.archer",
};

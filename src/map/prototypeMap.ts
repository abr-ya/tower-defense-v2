import type { MapDefinition, TowerPad, WorldPoint } from "./types";

const SPAWN: WorldPoint = { x: 37, z: 16 };
const GOAL: WorldPoint = { x: 32, z: -11 };

const ROUTE_POINTS: WorldPoint[] = [
  SPAWN,
  { x: 25, z: 15.5 },
  { x: 14, z: 9.5 },
  { x: 7.5, z: 8.5 },
  { x: 0, z: 10.5 },
  { x: -10, z: 9.5 },
  { x: -16, z: 10 },
  { x: -18, z: 7.5 },
  { x: -16, z: 4.5 },
  { x: -11, z: 2.5 },
  { x: -4, z: 2 },
  { x: 4, z: 3 },
  { x: 10, z: 2 },
  { x: 12, z: -1 },
  { x: 11, z: -4 },
  { x: 14, z: -5.5 },
  { x: 20, z: -6 },
  { x: 24, z: -8 },
  { x: 29, z: -9.5 },
  GOAL,
];

const PAD_RADIUS = 2.4;
const ROAD_WIDTH = 4.2;

const PADS: TowerPad[] = [
  { id: "p1", position: { x: -16, z: -1.5 }, radius: PAD_RADIUS },
  { id: "p3", position: { x: 17, z: -11.5 }, radius: PAD_RADIUS },
  { id: "p4", position: { x: -8, z: 15.5 }, radius: PAD_RADIUS },
  { id: "p5", position: { x: -16, z: 15.5 }, radius: PAD_RADIUS },
];

export const PROTOTYPE_MAP: MapDefinition = {
  id: "prototype-single-road",
  bounds: { width: 80, depth: 45 },
  roadWidth: ROAD_WIDTH,
  routes: [{ id: "main", points: ROUTE_POINTS }],
  spawn: SPAWN,
  goal: GOAL,
  pads: PADS,
};

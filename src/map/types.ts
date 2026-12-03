export interface WorldPoint {
  x: number;
  z: number;
}

export interface MapBounds {
  width: number;
  depth: number;
}

export interface WaypointRoute {
  id: string;
  points: WorldPoint[];
}

export interface TowerPad {
  id: string;
  position: WorldPoint;
  radius: number;
}

export interface MapDefinition {
  id: string;
  bounds: MapBounds;
  roadWidth: number;
  routes: WaypointRoute[];
  spawn: WorldPoint;
  goal: WorldPoint;
  pads: TowerPad[];
}

export interface RouteSample {
  position: WorldPoint;
  direction: WorldPoint;
  distance: number;
}

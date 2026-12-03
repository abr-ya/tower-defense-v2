import type {
  RouteSample,
  WaypointRoute,
  WorldPoint,
} from "./types";

interface Segment {
  from: WorldPoint;
  to: WorldPoint;
}

export function getRouteLength(route: WaypointRoute): number {
  let total = 0;

  for (let index = 1; index < route.points.length; index += 1) {
    const segment = segmentAt(route.points, index);

    if (segment) {
      total += segmentLength(segment.from, segment.to);
    }
  }

  return total;
}

/**
 * Samples the polyline at a distance from its start.
 *
 * Distances outside the route clamp to the nearest endpoint. At an interior
 * waypoint the direction follows the outgoing segment, which keeps an enemy's
 * facing continuous through a corner.
 */
export function sampleRoute(
  route: WaypointRoute,
  distance: number,
): RouteSample {
  const { points } = route;
  const first = points[0];
  const last = points[points.length - 1];

  if (!first || !last || points.length < 2) {
    throw new Error("A route needs at least two waypoints");
  }

  const total = getRouteLength(route);
  const target = clampDistance(distance, total);

  if (target === 0) {
    return {
      position: copyPoint(first),
      direction: directionFromStart(points),
      distance: 0,
    };
  }

  let travelled = 0;

  for (let index = 1; index < points.length; index += 1) {
    const segment = segmentAt(points, index);

    if (!segment) {
      continue;
    }

    const length = segmentLength(segment.from, segment.to);

    if (length === 0) {
      continue;
    }

    if (travelled + length > target) {
      const progress = (target - travelled) / length;

      return {
        position: {
          x: segment.from.x + (segment.to.x - segment.from.x) * progress,
          z: segment.from.z + (segment.to.z - segment.from.z) * progress,
        },
        direction: directionOf(segment),
        distance: target,
      };
    }

    travelled += length;
  }

  return {
    position: copyPoint(last),
    direction: directionFromEnd(points),
    distance: target,
  };
}

function segmentAt(points: WorldPoint[], index: number): Segment | null {
  const from = points[index - 1];
  const to = points[index];

  return from && to ? { from, to } : null;
}

/**
 * Shortest distance from a point to the route polyline.
 *
 * Placement and dressing use this to keep towers and props off the lane.
 */
export function distanceToRoute(
  route: WaypointRoute,
  point: WorldPoint,
): number {
  let closest = Infinity;

  for (let index = 1; index < route.points.length; index += 1) {
    const segment = segmentAt(route.points, index);

    if (!segment) {
      continue;
    }

    closest = Math.min(
      closest,
      distanceToSegment(point, segment.from, segment.to),
    );
  }

  return closest;
}

function distanceToSegment(
  point: WorldPoint,
  from: WorldPoint,
  to: WorldPoint,
): number {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const lengthSquared = dx * dx + dz * dz;
  let t = 0;

  if (lengthSquared > 0) {
    const projection =
      ((point.x - from.x) * dx + (point.z - from.z) * dz) / lengthSquared;
    t = Math.min(Math.max(projection, 0), 1);
  }

  return Math.hypot(point.x - (from.x + dx * t), point.z - (from.z + dz * t));
}

function clampDistance(distance: number, total: number): number {
  if (!Number.isFinite(distance)) {
    return 0;
  }

  return Math.min(Math.max(distance, 0), total);
}

function segmentLength(from: WorldPoint, to: WorldPoint): number {
  return Math.hypot(to.x - from.x, to.z - from.z);
}

function directionOf(segment: Segment): WorldPoint {
  const length = segmentLength(segment.from, segment.to);

  if (length === 0) {
    return { x: 0, z: 0 };
  }

  return {
    x: (segment.to.x - segment.from.x) / length,
    z: (segment.to.z - segment.from.z) / length,
  };
}

function directionFromStart(points: WorldPoint[]): WorldPoint {
  for (let index = 1; index < points.length; index += 1) {
    const segment = segmentAt(points, index);

    if (segment && segmentLength(segment.from, segment.to) > 0) {
      return directionOf(segment);
    }
  }

  return { x: 0, z: 0 };
}

function directionFromEnd(points: WorldPoint[]): WorldPoint {
  for (let index = points.length - 1; index > 0; index -= 1) {
    const segment = segmentAt(points, index);

    if (segment && segmentLength(segment.from, segment.to) > 0) {
      return directionOf(segment);
    }
  }

  return { x: 0, z: 0 };
}

function copyPoint(point: WorldPoint): WorldPoint {
  return { x: point.x, z: point.z };
}

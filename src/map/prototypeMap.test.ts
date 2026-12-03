import { describe, expect, it } from "vitest";
import { PROTOTYPE_MAP } from "./prototypeMap";
import { distanceToRoute, getRouteLength } from "./route";
import type { WorldPoint } from "./types";

/** Extra grass between a pad and the lane edge, in world units. */
const MIN_ROAD_CLEARANCE = 0.5;

function distance(first: WorldPoint, second: WorldPoint): number {
  return Math.hypot(first.x - second.x, first.z - second.z);
}

describe("PROTOTYPE_MAP", () => {
  it("has one route and four pads", () => {
    expect(PROTOTYPE_MAP.routes).toHaveLength(1);
    expect(PROTOTYPE_MAP.pads).toHaveLength(4);
  });

  it("uses unique pad identifiers", () => {
    const ids = new Set(PROTOTYPE_MAP.pads.map((pad) => pad.id));

    expect(ids.size).toBe(PROTOTYPE_MAP.pads.length);
  });

  it("uses the route endpoints as spawn and goal", () => {
    const route = PROTOTYPE_MAP.routes[0];
    const first = route?.points[0];
    const last = route?.points[route.points.length - 1];

    expect(PROTOTYPE_MAP.spawn).toEqual(first);
    expect(PROTOTYPE_MAP.goal).toEqual(last);
  });

  it("keeps the route and pads inside the bounds", () => {
    const { width, depth } = PROTOTYPE_MAP.bounds;
    const halfWidth = width / 2;
    const halfDepth = depth / 2;
    const route = PROTOTYPE_MAP.routes[0];

    for (const point of route?.points ?? []) {
      expect(Math.abs(point.x)).toBeLessThanOrEqual(halfWidth);
      expect(Math.abs(point.z)).toBeLessThanOrEqual(halfDepth);
    }

    for (const pad of PROTOTYPE_MAP.pads) {
      expect(Math.abs(pad.position.x) + pad.radius).toBeLessThanOrEqual(halfWidth);
      expect(Math.abs(pad.position.z) + pad.radius).toBeLessThanOrEqual(halfDepth);
    }
  });

  it("keeps pads from overlapping", () => {
    const pads = PROTOTYPE_MAP.pads;

    for (let first = 0; first < pads.length; first += 1) {
      for (let second = first + 1; second < pads.length; second += 1) {
        const firstPad = pads[first];
        const secondPad = pads[second];

        if (!firstPad || !secondPad) {
          continue;
        }

        expect(distance(firstPad.position, secondPad.position)).toBeGreaterThan(
          firstPad.radius + secondPad.radius,
        );
      }
    }
  });

  it("keeps every pad clear of the road", () => {
    const route = PROTOTYPE_MAP.routes[0];

    expect(route).toBeDefined();

    if (!route) {
      return;
    }

    for (const pad of PROTOTYPE_MAP.pads) {
      const clearance =
        distanceToRoute(route, pad.position) -
        pad.radius -
        PROTOTYPE_MAP.roadWidth / 2;

      expect(
        clearance,
        `pad ${pad.id} overlaps the road`,
      ).toBeGreaterThanOrEqual(MIN_ROAD_CLEARANCE);
    }
  });

  it("defines a positive road width", () => {
    expect(PROTOTYPE_MAP.roadWidth).toBeGreaterThan(0);
  });

  it("has a route long enough to read as a lane", () => {
    const route = PROTOTYPE_MAP.routes[0];

    expect(route).toBeDefined();
    expect(route ? getRouteLength(route) : 0).toBeGreaterThan(60);
  });
});

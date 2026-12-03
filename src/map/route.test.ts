import { describe, expect, it } from "vitest";
import { distanceToRoute, getRouteLength, sampleRoute } from "./route";
import type { WaypointRoute } from "./types";

const route: WaypointRoute = {
  id: "test",
  points: [
    { x: 0, z: 0 },
    { x: 3, z: 0 },
    { x: 3, z: 4 },
  ],
};

describe("getRouteLength", () => {
  it("sums every segment", () => {
    expect(getRouteLength(route)).toBe(7);
  });
});

describe("sampleRoute", () => {
  it("samples the start and faces the first segment", () => {
    const sample = sampleRoute(route, 0);

    expect(sample.position).toEqual({ x: 0, z: 0 });
    expect(sample.direction).toEqual({ x: 1, z: 0 });
    expect(sample.distance).toBe(0);
  });

  it("interpolates inside a segment", () => {
    const sample = sampleRoute(route, 1.5);

    expect(sample.position).toEqual({ x: 1.5, z: 0 });
    expect(sample.direction).toEqual({ x: 1, z: 0 });
  });

  it("faces the outgoing segment at an interior corner", () => {
    const sample = sampleRoute(route, 3);

    expect(sample.position).toEqual({ x: 3, z: 0 });
    expect(sample.direction).toEqual({ x: 0, z: 1 });
  });

  it("interpolates the final segment", () => {
    const sample = sampleRoute(route, 5);

    expect(sample.position).toEqual({ x: 3, z: 2 });
    expect(sample.direction).toEqual({ x: 0, z: 1 });
  });

  it("clamps beyond the end", () => {
    const sample = sampleRoute(route, 100);

    expect(sample.position).toEqual({ x: 3, z: 4 });
    expect(sample.direction).toEqual({ x: 0, z: 1 });
    expect(sample.distance).toBe(7);
  });

  it("clamps negative distances", () => {
    const sample = sampleRoute(route, -10);

    expect(sample.position).toEqual({ x: 0, z: 0 });
    expect(sample.direction).toEqual({ x: 1, z: 0 });
    expect(sample.distance).toBe(0);
  });

  it("skips a zero-length segment", () => {
    const duplicated: WaypointRoute = {
      id: "duplicated",
      points: [
        { x: 0, z: 0 },
        { x: 0, z: 0 },
        { x: 2, z: 0 },
      ],
    };

    const start = sampleRoute(duplicated, 0);
    const middle = sampleRoute(duplicated, 1);

    expect(start.direction).toEqual({ x: 1, z: 0 });
    expect(middle.position).toEqual({ x: 1, z: 0 });
    expect(middle.direction).toEqual({ x: 1, z: 0 });
  });

  it("treats a non-finite distance as the start", () => {
    expect(sampleRoute(route, Number.NaN).position).toEqual({ x: 0, z: 0 });
  });

  it("rejects a route with fewer than two points", () => {
    expect(() =>
      sampleRoute({ id: "empty", points: [{ x: 0, z: 0 }] }, 0),
    ).toThrow();
  });
});

describe("distanceToRoute", () => {
  it("measures the shortest distance to the lane", () => {
    expect(distanceToRoute(route, { x: 3, z: 2 })).toBe(0);
    expect(distanceToRoute(route, { x: 0, z: 3 })).toBe(3);
  });

  it("clamps to the segment ends", () => {
    expect(distanceToRoute(route, { x: -2, z: 0 })).toBe(2);
    expect(distanceToRoute(route, { x: 3, z: 6 })).toBe(2);
  });

  it("measures against the closest segment, not the first one", () => {
    expect(distanceToRoute(route, { x: 1.5, z: 4 })).toBeCloseTo(1.5);
  });
});

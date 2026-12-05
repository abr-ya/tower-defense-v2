import { describe, expect, it } from "vitest";
import { STARTER_VISUAL_KEYS } from "../render/visuals/procedural";
import { validateDecorationLayer } from "./decorations";
import { PROTOTYPE_DECORATIONS } from "./prototypeDecorations";
import { PROTOTYPE_MAP } from "./prototypeMap";

const STARTER_KEYS = new Set<string>(STARTER_VISUAL_KEYS);
const ROAD_CLEARANCE = 3.5;
const PAD_CLEARANCE = 4;
const ENDPOINT_CLEARANCE = 3;

describe("PROTOTYPE_DECORATIONS", () => {
  it("binds to the prototype map", () => {
    expect(PROTOTYPE_DECORATIONS.mapId).toBe(PROTOTYPE_MAP.id);
  });

  it("contains the forest and camp props", () => {
    const counts = new Map<string, number>();

    for (const anchor of PROTOTYPE_DECORATIONS.anchors) {
      counts.set(anchor.visualKey, (counts.get(anchor.visualKey) ?? 0) + 1);
    }

    expect(counts.get("prop.tree")).toBe(28);
    expect(counts.get("prop.rock")).toBe(7);
    expect(counts.get("prop.tent")).toBe(2);
    expect(counts.get("prop.fence")).toBe(3);
    expect(counts.get("prop.cart")).toBe(1);
    expect(counts.get("prop.lamp")).toBe(2);
    expect(counts.get("prop.ruin")).toBe(1);
  });

  it("keeps anchors clear of the route, pads, spawn, and goal", () => {
    const route = PROTOTYPE_MAP.routes[0]?.points ?? [];

    for (const anchor of PROTOTYPE_DECORATIONS.anchors) {
      const { x, z } = anchor.position;

      expect(distanceToPolyline(x, z, route)).toBeGreaterThanOrEqual(
        ROAD_CLEARANCE,
      );
      expect(
        Math.hypot(x - PROTOTYPE_MAP.spawn.x, z - PROTOTYPE_MAP.spawn.z),
      ).toBeGreaterThanOrEqual(ENDPOINT_CLEARANCE);
      expect(
        Math.hypot(x - PROTOTYPE_MAP.goal.x, z - PROTOTYPE_MAP.goal.z),
      ).toBeGreaterThanOrEqual(ENDPOINT_CLEARANCE);

      for (const pad of PROTOTYPE_MAP.pads) {
        expect(
          Math.hypot(x - pad.position.x, z - pad.position.z),
        ).toBeGreaterThanOrEqual(PAD_CLEARANCE);
      }
    }
  });

  it("passes validation against the starter visuals", () => {
    expect(
      validateDecorationLayer(PROTOTYPE_DECORATIONS, {
        map: PROTOTYPE_MAP,
        knownVisualKeys: STARTER_KEYS,
      }),
    ).toEqual([]);
  });
});

function distanceToPolyline(
  x: number,
  z: number,
  points: ReadonlyArray<{ x: number; z: number }>,
): number {
  let best = Number.POSITIVE_INFINITY;

  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];

    if (!start || !end) {
      continue;
    }

    best = Math.min(best, distanceToSegment(x, z, start, end));
  }

  return best;
}

function distanceToSegment(
  x: number,
  z: number,
  start: { x: number; z: number },
  end: { x: number; z: number },
): number {
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const lengthSquared = dx * dx + dz * dz;

  if (lengthSquared === 0) {
    return Math.hypot(x - start.x, z - start.z);
  }

  const t = Math.min(
    1,
    Math.max(0, ((x - start.x) * dx + (z - start.z) * dz) / lengthSquared),
  );

  return Math.hypot(x - start.x - dx * t, z - start.z - dz * t);
}

import { Box3, Mesh, Object3D, Vector3 } from "three";
import { describe, expect, it, vi } from "vitest";
import { PROTOTYPE_MAP } from "../map/prototypeMap";
import { createIslandOutline } from "./terrain";
import {
  RIVER,
  createRiverCut,
  createWaterFeature,
  distanceToRiver,
} from "./water";

describe("createRiverCut", () => {
  it("splits the island top into two land polygons", () => {
    const cut = createRiverCut(createIslandOutline(PROTOTYPE_MAP));

    expect(cut).not.toBeNull();

    if (!cut) {
      return;
    }

    expect(cut.main.length).toBeGreaterThanOrEqual(3);
    expect(cut.bank.length).toBeGreaterThanOrEqual(3);
    expect(cut.water).toHaveLength(4);

    for (const point of [...cut.main, ...cut.bank, ...cut.water]) {
      expect(Number.isFinite(point.x)).toBe(true);
      expect(Number.isFinite(point.z)).toBe(true);
    }
  });

  it("leaves the water polygon between the two banks", () => {
    const cut = createRiverCut(createIslandOutline(PROTOTYPE_MAP));

    expect(cut).not.toBeNull();

    if (!cut) {
      return;
    }

    for (const point of cut.water) {
      const distance = distanceToRiver(point);

      expect(distance).toBeGreaterThan(RIVER.width / 2 - 1e-3);
      expect(distance).toBeLessThan(RIVER.width / 2 + 1e-3);
    }
  });
});

describe("createWaterFeature", () => {
  it("creates the river, waterfall, bridge, and foam", () => {
    const water = createWaterFeature(
      PROTOTYPE_MAP,
      createIslandOutline(PROTOTYPE_MAP),
    );

    expect(water.group.getObjectByName("water-river")).toBeInstanceOf(Mesh);
    expect(water.group.getObjectByName("water-waterfall")).toBeInstanceOf(Mesh);
    expect(water.group.getObjectByName("water-bridge")).toBeDefined();
    expect(water.group.getObjectByName("water-bridge-deck")).toBeInstanceOf(Mesh);
    expect(
      water.group.getObjectByName("water-bridge-arch"),
    ).toBeInstanceOf(Mesh);

    water.dispose();
  });

  it("keeps the water below the meadow and the waterfall below the water", () => {
    const water = createWaterFeature(
      PROTOTYPE_MAP,
      createIslandOutline(PROTOTYPE_MAP),
    );
    const river = water.group.getObjectByName("water-river") as Mesh;
    const waterfall = water.group.getObjectByName("water-waterfall") as Mesh;
    const riverBounds = new Box3().setFromObject(river);
    const waterfallBounds = new Box3().setFromObject(waterfall);

    expect(riverBounds.max.y).toBeCloseTo(RIVER.waterY);
    expect(waterfallBounds.max.y).toBeCloseTo(RIVER.waterY);
    expect(waterfallBounds.min.y).toBeCloseTo(RIVER.bedY - 0.2);

    water.dispose();
  });

  it("centers the bridge on the route and spans the river", () => {
    const water = createWaterFeature(
      PROTOTYPE_MAP,
      createIslandOutline(PROTOTYPE_MAP),
    );
    const bridge = water.group.getObjectByName("water-bridge");
    const deck = water.group.getObjectByName("water-bridge-deck") as Mesh;
    const size = new Box3().setFromObject(deck).getSize(new Vector3());

    expect(bridge).toBeDefined();

    if (!bridge) {
      return;
    }

    expect(distanceToRoute(bridge.position.x, bridge.position.z)).toBeLessThan(
      0.001,
    );
    expect(Math.max(size.x, size.z)).toBeGreaterThan(RIVER.width + 2);

    water.dispose();
  });

  it("scrolls the waterfall foam without leaving the fall", () => {
    const water = createWaterFeature(
      PROTOTYPE_MAP,
      createIslandOutline(PROTOTYPE_MAP),
    );
    const strips = collectByName(water.group, "water-waterfall-foam");
    const before = strips.map((strip) => strip.position.y);
    const span = RIVER.waterY - RIVER.bedY;

    expect(strips).toHaveLength(3);

    water.update(0.5);

    const after = strips.map((strip) => strip.position.y);

    expect(after).not.toEqual(before);

    for (let step = 0; step < 100; step += 1) {
      water.update(0.1);
    }

    for (const strip of strips) {
      expect(Number.isFinite(strip.position.y)).toBe(true);
      expect(strip.position.y).toBeLessThanOrEqual(RIVER.waterY);
      expect(strip.position.y).toBeGreaterThan(RIVER.waterY - span - 1e-6);
    }

    water.dispose();
  });

  it("disposes water resources", () => {
    const water = createWaterFeature(
      PROTOTYPE_MAP,
      createIslandOutline(PROTOTYPE_MAP),
    );
    const river = water.group.getObjectByName("water-river") as Mesh;
    const geometrySpy = vi.spyOn(river.geometry, "dispose");

    water.dispose();

    expect(geometrySpy).toHaveBeenCalled();
  });
});

function collectByName(root: Object3D, name: string): Mesh[] {
  const matches: Mesh[] = [];

  root.traverse((object) => {
    if (object.name === name && object instanceof Mesh) {
      matches.push(object);
    }
  });

  return matches;
}

function distanceToRoute(x: number, z: number): number {
  const points = PROTOTYPE_MAP.routes[0]?.points ?? [];
  let best = Number.POSITIVE_INFINITY;

  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];

    if (!start || !end) {
      continue;
    }

    best = Math.min(best, segmentDistance(x, z, start, end));
  }

  return best;
}

function segmentDistance(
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

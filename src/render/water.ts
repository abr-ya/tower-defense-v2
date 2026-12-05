import {
  BoxGeometry,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  TorusGeometry,
} from "three";
import type { MapDefinition, WorldPoint } from "../map/types";
import { MATERIALS, PALETTE } from "./visuals/kit";

export const RIVER = {
  start: { x: 43.4, z: -1.1 },
  end: { x: -0.8, z: 28.1 },
  width: 6,
  waterY: -1.2,
  bedY: -2.4,
  foamSpeed: 0.9,
} as const;

const EPSILON = 1e-4;
const BRIDGE_MARGIN = 1.8;
const FOAM_BAND_WIDTH = 0.55;
const WATERFALL_FOAM_LENGTH = 0.16;
const WATERFALL_BOTTOM_Y = RIVER.bedY - 0.2;
const WATERFALL_OUTSET = 0.8;

interface Segment {
  start: WorldPoint;
  end: WorldPoint;
}

export interface RiverCut {
  main: WorldPoint[];
  bank: WorldPoint[];
  water: WorldPoint[];
  mainBankEdge: Segment;
  bankBankEdge: Segment;
  downstreamEdge: Segment;
}

export interface WaterView {
  group: Group;
  update: (deltaSeconds: number) => void;
  dispose: () => void;
}

interface ScrollingFoam {
  mesh: Mesh;
  offset: number;
}

interface RouteCrossing {
  point: WorldPoint;
  direction: WorldPoint;
  span: number;
}

export function createRiverCut(
  outline: readonly WorldPoint[],
): RiverCut | null {
  const direction = normalizeVector(
    RIVER.end.x - RIVER.start.x,
    RIVER.end.z - RIVER.start.z,
  );
  const normal = { x: -direction.z, z: direction.x };
  const halfWidth = RIVER.width / 2;
  const mainLinePoint = {
    x: RIVER.start.x + normal.x * halfWidth,
    z: RIVER.start.z + normal.z * halfWidth,
  };
  const bankLinePoint = {
    x: RIVER.start.x - normal.x * halfWidth,
    z: RIVER.start.z - normal.z * halfWidth,
  };

  const main = clipPolygon(outline, mainLinePoint, normal, 1);
  const bank = clipPolygon(outline, bankLinePoint, normal, -1);

  if (!main || !bank) {
    return null;
  }

  const mainBankEdge = findBankEdge(main, mainLinePoint, normal);
  const bankBankEdge = findBankEdge(bank, bankLinePoint, normal);

  if (!mainBankEdge || !bankBankEdge) {
    return null;
  }

  const water = orderWaterQuad(mainBankEdge, bankBankEdge);
  const downstreamEdge = findDownstreamEdge(water);

  if (!downstreamEdge) {
    return null;
  }

  return {
    main,
    bank,
    water,
    mainBankEdge,
    bankBankEdge,
    downstreamEdge,
  };
}

/**
 * Distance from a point to the river centerline segment.
 *
 * Used by the terrain shell to keep perimeter rocks out of the channel.
 */
export function distanceToRiver(point: WorldPoint): number {
  return distanceToSegment(point, RIVER.start, RIVER.end);
}

export function createWaterFeature(
  map: MapDefinition,
  outline: readonly WorldPoint[],
): WaterView {
  const group = new Group();
  group.name = "water-feature";
  const disposables: Array<{ dispose: () => void }> = [];
  const foam: ScrollingFoam[] = [];
  const cut = createRiverCut(outline);

  if (cut) {
    addWaterSurface(group, cut, disposables);
    addWaterfall(group, cut, disposables, foam);
    addBridge(group, map, disposables);
  }

  return {
    group,
    update: (deltaSeconds) => {
      if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) {
        return;
      }

      const span = RIVER.waterY - WATERFALL_BOTTOM_Y;

      for (const item of foam) {
        item.offset -= RIVER.foamSpeed * deltaSeconds;

        if (item.offset <= -span) {
          item.offset += span;
        }

        item.mesh.position.y = RIVER.waterY + item.offset;
      }
    },
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }

      group.removeFromParent();
    },
  };
}

function addWaterSurface(
  group: Group,
  cut: RiverCut,
  disposables: Array<{ dispose: () => void }>,
): void {
  const geometry = polygonGeometry(cut.water, RIVER.waterY);
  const material = MATERIALS.matte(PALETTE.water);
  material.side = DoubleSide;
  disposables.push(geometry, material);

  const river = new Mesh(geometry, material);
  river.name = "water-river";
  group.add(river);

  const normal = riverNormal();
  const foamMaterial = MATERIALS.unlit(PALETTE.foam);
  foamMaterial.side = DoubleSide;
  disposables.push(foamMaterial);

  const mainFoam = createBankFoam(
    cut.mainBankEdge,
    { x: -normal.x, z: -normal.z },
    foamMaterial,
  );
  mainFoam.name = "water-foam-main";
  const bankFoam = createBankFoam(
    cut.bankBankEdge,
    normal,
    foamMaterial,
  );
  bankFoam.name = "water-foam-bank";

  for (const mesh of [mainFoam, bankFoam]) {
    disposables.push(mesh.geometry);
    group.add(mesh);
  }
}

function addWaterfall(
  group: Group,
  cut: RiverCut,
  disposables: Array<{ dispose: () => void }>,
  foam: ScrollingFoam[],
): void {
  const { start, end } = cut.downstreamEdge;
  const direction = normalizeVector(
    RIVER.end.x - RIVER.start.x,
    RIVER.end.z - RIVER.start.z,
  );
  const fallStart = {
    x: start.x + direction.x * WATERFALL_OUTSET,
    z: start.z + direction.z * WATERFALL_OUTSET,
  };
  const fallEnd = {
    x: end.x + direction.x * WATERFALL_OUTSET,
    z: end.z + direction.z * WATERFALL_OUTSET,
  };
  const geometry = verticalQuadGeometry(
    fallStart,
    fallEnd,
    RIVER.waterY,
    WATERFALL_BOTTOM_Y,
  );
  const material = MATERIALS.matte(PALETTE.waterLight);
  material.side = DoubleSide;
  disposables.push(geometry, material);

  const waterfall = new Mesh(geometry, material);
  waterfall.name = "water-waterfall";
  group.add(waterfall);

  const foamMaterial = MATERIALS.unlit(PALETTE.foam);
  foamMaterial.side = DoubleSide;
  disposables.push(foamMaterial);

  const crest = new Mesh(
    polygonGeometry(
      [
        start,
        end,
        {
          x: end.x - direction.x * 0.7,
          z: end.z - direction.z * 0.7,
        },
        {
          x: start.x - direction.x * 0.7,
          z: start.z - direction.z * 0.7,
        },
      ],
      RIVER.waterY + 0.02,
    ),
    foamMaterial,
  );
  crest.name = "water-waterfall-crest";
  disposables.push(crest.geometry);
  group.add(crest);

  const span = RIVER.waterY - WATERFALL_BOTTOM_Y;

  for (const fraction of [0, 1 / 3, 2 / 3]) {
    const stripGeometry = waterfallStripGeometry(
      fallStart,
      fallEnd,
      WATERFALL_FOAM_LENGTH,
    );
    const strip = new Mesh(stripGeometry, foamMaterial);
    strip.name = "water-waterfall-foam";
    strip.position.y = RIVER.waterY + fraction * span;
    disposables.push(stripGeometry);
    group.add(strip);
    foam.push({ mesh: strip, offset: fraction * span });
  }
}

function addBridge(
  group: Group,
  map: MapDefinition,
  disposables: Array<{ dispose: () => void }>,
): void {
  const crossing = findRouteCrossing(map);

  if (!crossing) {
    return;
  }

  const bridge = new Group();
  bridge.name = "water-bridge";
  bridge.position.set(crossing.point.x, 0, crossing.point.z);
  bridge.rotation.y = angleForDirection(crossing.direction);
  group.add(bridge);

  const deckWidth = map.roadWidth + 1.6;
  const deckLength = Math.max(crossing.span + BRIDGE_MARGIN, RIVER.width + 4);
  const stone = MATERIALS.flat(PALETTE.stone);
  const lightStone = MATERIALS.matte(PALETTE.padRim);
  const wood = MATERIALS.matte(PALETTE.plank);
  disposables.push(stone, lightStone, wood);

  const deckGeometry = new BoxGeometry(deckLength, 0.24, deckWidth);
  const deck = new Mesh(deckGeometry, stone);
  deck.name = "water-bridge-deck";
  deck.position.y = 0.1;
  disposables.push(deckGeometry);
  bridge.add(deck);

  const plankGeometry = new BoxGeometry(
    deckLength - 1.2,
    0.05,
    deckWidth - 0.7,
  );
  const planks = new Mesh(plankGeometry, wood);
  planks.name = "water-bridge-planks";
  planks.position.y = 0.235;
  disposables.push(plankGeometry);
  bridge.add(planks);

  const railGeometry = new BoxGeometry(deckLength, 0.5, 0.18);
  const railOffset = deckWidth / 2 - 0.09;
  disposables.push(railGeometry);

  for (const side of [-1, 1]) {
    const rail = new Mesh(railGeometry, lightStone);
    rail.name = `water-bridge-rail-${side < 0 ? "left" : "right"}`;
    rail.position.set(0, 0.46, side * railOffset);
    bridge.add(rail);
  }

  const postGeometry = new BoxGeometry(0.24, 0.7, 0.24);
  disposables.push(postGeometry);
  const postX = deckLength / 2 - 0.35;

  for (const x of [-postX, postX]) {
    for (const side of [-1, 1]) {
      const post = new Mesh(postGeometry, stone);
      post.name = "water-bridge-post";
      post.position.set(x, 0.4, side * railOffset);
      bridge.add(post);
    }
  }

  const abutmentGeometry = new BoxGeometry(1.4, 1.5, deckWidth + 0.6);
  disposables.push(abutmentGeometry);

  for (const sign of [-1, 1]) {
    const abutment = new Mesh(abutmentGeometry, stone);
    abutment.name = "water-bridge-abutment";
    abutment.position.set(sign * (deckLength / 2 + 0.5), -0.55, 0);
    bridge.add(abutment);
  }

  const archGeometry = new TorusGeometry(1, 0.24, 6, 16, Math.PI);
  const arch = new Mesh(archGeometry, lightStone);
  arch.name = "water-bridge-arch";
  arch.position.y = -1.15;
  arch.scale.set(Math.max(deckLength / 2 - 1, 1), 0.35, 1);
  disposables.push(archGeometry);
  bridge.add(arch);
}

function findRouteCrossing(map: MapDefinition): RouteCrossing | null {
  const route = map.routes[0];

  if (!route) {
    return null;
  }

  const riverSegment = {
    x: RIVER.end.x - RIVER.start.x,
    z: RIVER.end.z - RIVER.start.z,
  };
  const riverDirection = normalizeVector(riverSegment.x, riverSegment.z);

  for (let index = 0; index < route.points.length - 1; index += 1) {
    const start = route.points[index];
    const end = route.points[index + 1];

    if (!start || !end) {
      continue;
    }

    const segment = {
      x: end.x - start.x,
      z: end.z - start.z,
    };
    const denominator = cross(segment, riverSegment);

    if (Math.abs(denominator) < 1e-6) {
      continue;
    }

    const delta = {
      x: RIVER.start.x - start.x,
      z: RIVER.start.z - start.z,
    };
    const t = cross(delta, riverSegment) / denominator;
    const u = cross(delta, segment) / denominator;

    if (t < 0 || t > 1 || u < 0 || u > 1) {
      continue;
    }

    const point = {
      x: start.x + segment.x * t,
      z: start.z + segment.z * t,
    };
    const direction = normalizeVector(segment.x, segment.z);
    const normal = { x: -riverDirection.z, z: riverDirection.x };
    const halfWidth = RIVER.width / 2;
    const mainLinePoint = {
      x: RIVER.start.x + normal.x * halfWidth,
      z: RIVER.start.z + normal.z * halfWidth,
    };
    const bankLinePoint = {
      x: RIVER.start.x - normal.x * halfWidth,
      z: RIVER.start.z - normal.z * halfWidth,
    };
    const mainT = lineIntersectionParameter(
      point,
      direction,
      mainLinePoint,
      riverDirection,
    );
    const bankT = lineIntersectionParameter(
      point,
      direction,
      bankLinePoint,
      riverDirection,
    );
    const measuredSpan = Math.abs(mainT - bankT);
    const span =
      Number.isFinite(measuredSpan) && measuredSpan > 0
        ? measuredSpan
        : RIVER.width;

    return { point, direction, span };
  }

  return null;
}

function clipPolygon(
  points: readonly WorldPoint[],
  linePoint: WorldPoint,
  normal: WorldPoint,
  side: 1 | -1,
): WorldPoint[] | null {
  const result: WorldPoint[] = [];

  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];

    if (!current || !next) {
      continue;
    }

    const currentDistance =
      side * dot(current, linePoint, normal);
    const nextDistance = side * dot(next, linePoint, normal);

    if (currentDistance >= -EPSILON) {
      result.push(current);
    }

    const crosses =
      (currentDistance > EPSILON && nextDistance < -EPSILON) ||
      (currentDistance < -EPSILON && nextDistance > EPSILON);

    if (crosses) {
      const denominator = currentDistance - nextDistance;

      if (Math.abs(denominator) > 1e-9) {
        const t = currentDistance / denominator;
        result.push({
          x: current.x + (next.x - current.x) * t,
          z: current.z + (next.z - current.z) * t,
        });
      }
    }
  }

  return result.length >= 3 ? result : null;
}

function findBankEdge(
  polygon: readonly WorldPoint[],
  linePoint: WorldPoint,
  normal: WorldPoint,
): Segment | null {
  for (let index = 0; index < polygon.length; index += 1) {
    const start = polygon[index];
    const end = polygon[(index + 1) % polygon.length];

    if (!start || !end) {
      continue;
    }

    if (
      Math.abs(dot(start, linePoint, normal)) < EPSILON &&
      Math.abs(dot(end, linePoint, normal)) < EPSILON
    ) {
      return { start, end };
    }
  }

  return null;
}

function orderWaterQuad(main: Segment, bank: Segment): WorldPoint[] {
  const direct =
    distance(main.start, bank.start) + distance(main.end, bank.end);
  const crossed =
    distance(main.start, bank.end) + distance(main.end, bank.start);

  if (direct <= crossed) {
    return [main.start, main.end, bank.end, bank.start];
  }

  return [main.start, main.end, bank.start, bank.end];
}

function findDownstreamEdge(polygon: readonly WorldPoint[]): Segment | null {
  let best: Segment | null = null;
  let bestDepth = -Infinity;

  for (let index = 0; index < polygon.length; index += 1) {
    const start = polygon[index];
    const end = polygon[(index + 1) % polygon.length];

    if (!start || !end) {
      continue;
    }

    const depth = (start.z + end.z) / 2;

    if (depth > bestDepth) {
      bestDepth = depth;
      best = { start, end };
    }
  }

  return best;
}

function createBankFoam(
  edge: Segment,
  inward: WorldPoint,
  material: Mesh["material"],
): Mesh {
  const innerStart = {
    x: edge.start.x + inward.x * FOAM_BAND_WIDTH,
    z: edge.start.z + inward.z * FOAM_BAND_WIDTH,
  };
  const innerEnd = {
    x: edge.end.x + inward.x * FOAM_BAND_WIDTH,
    z: edge.end.z + inward.z * FOAM_BAND_WIDTH,
  };
  const geometry = polygonGeometry(
    [edge.start, edge.end, innerEnd, innerStart],
    RIVER.waterY + 0.012,
  );

  return new Mesh(geometry, material);
}

function polygonGeometry(
  points: readonly WorldPoint[],
  y: number,
): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (const point of points) {
    positions.push(point.x, y, point.z);
  }

  for (let index = 1; index < points.length - 1; index += 1) {
    indices.push(0, index, index + 1);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

function verticalQuadGeometry(
  start: WorldPoint,
  end: WorldPoint,
  topY: number,
  bottomY: number,
): BufferGeometry {
  const positions = [
    start.x,
    topY,
    start.z,
    end.x,
    topY,
    end.z,
    start.x,
    bottomY,
    start.z,
    end.x,
    bottomY,
    end.z,
  ];
  const indices = [0, 2, 1, 1, 2, 3];
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

function waterfallStripGeometry(
  start: WorldPoint,
  end: WorldPoint,
  length: number,
): BufferGeometry {
  return verticalQuadGeometry(start, end, 0, -length);
}

function riverNormal(): WorldPoint {
  const direction = normalizeVector(
    RIVER.end.x - RIVER.start.x,
    RIVER.end.z - RIVER.start.z,
  );

  return { x: -direction.z, z: direction.x };
}

function lineIntersectionParameter(
  origin: WorldPoint,
  direction: WorldPoint,
  linePoint: WorldPoint,
  lineDirection: WorldPoint,
): number {
  const denominator = cross(direction, lineDirection);

  if (Math.abs(denominator) < 1e-9) {
    return 0;
  }

  return (
    cross(
      { x: linePoint.x - origin.x, z: linePoint.z - origin.z },
      lineDirection,
    ) / denominator
  );
}

function angleForDirection(direction: WorldPoint): number {
  return Math.atan2(-direction.z, direction.x);
}

function dot(point: WorldPoint, origin: WorldPoint, normal: WorldPoint): number {
  return (point.x - origin.x) * normal.x + (point.z - origin.z) * normal.z;
}

function cross(a: WorldPoint, b: WorldPoint): number {
  return a.x * b.z - a.z * b.x;
}

function normalizeVector(x: number, z: number): WorldPoint {
  const length = Math.hypot(x, z);

  if (length === 0) {
    return { x: 0, z: 0 };
  }

  return { x: x / length, z: z / length };
}

function distance(a: WorldPoint, b: WorldPoint): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function distanceToSegment(
  point: WorldPoint,
  start: WorldPoint,
  end: WorldPoint,
): number {
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const lengthSquared = dx * dx + dz * dz;

  if (lengthSquared === 0) {
    return distance(point, start);
  }

  const t = Math.min(
    1,
    Math.max(
      0,
      ((point.x - start.x) * dx + (point.z - start.z) * dz) / lengthSquared,
    ),
  );

  return distance(point, {
    x: start.x + dx * t,
    z: start.z + dz * t,
  });
}

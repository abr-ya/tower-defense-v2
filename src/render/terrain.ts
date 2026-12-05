import {
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  Object3D,
  Shape,
  ShapeGeometry,
} from "three";
import type { MapDefinition, WorldPoint } from "../map/types";
import {
  RIVER,
  createRiverCut,
  distanceToRiver,
  type RiverCut,
} from "./water";
import { MATERIALS, PALETTE } from "./visuals/kit";

const ISLAND_MARGIN = 1.5;
const CLIFF_DEPTH = 2.4;
const CLIFF_UPPER_DEPTH = 1.2;
const TERRACE_HEIGHT = 0.4;
const PATCH_Y = 0.015;

interface Disposable {
  dispose: () => void;
}

interface RockTransform {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  sx: number;
  sy: number;
  sz: number;
}

const GROUND_PATCHES = [
  { x: -28, z: 12, sx: 8, sz: 5, rotation: 0.3, color: "light" },
  { x: 24, z: 10, sx: 7, sz: 4, rotation: -0.5, color: "dark" },
  { x: -4, z: -14, sx: 9, sz: 5, rotation: 0.1, color: "moss" },
  { x: 30, z: -2, sx: 5, sz: 3, rotation: 0.7, color: "light" },
  { x: -30, z: -10, sx: 6, sz: 4, rotation: -0.2, color: "dark" },
  { x: 10, z: 17, sx: 6, sz: 3, rotation: 0.4, color: "light" },
] as const;

const TERRACES = [
  { x: -32, z: 16, sx: 5.5, sz: 4.5 },
  { x: 28, z: -19, sx: 4.5, sz: 4 },
] as const;

export interface TerrainView {
  group: Group;
  dispose: () => void;
}

export function createTerrainShell(map: MapDefinition): TerrainView {
  const group = new Group();
  group.name = "terrain-shell";
  const disposables: Disposable[] = [];
  const outline = createIslandOutline(map);
  const cut = createRiverCut(outline);

  const topMaterial = MATERIALS.matte(PALETTE.grass);
  disposables.push(topMaterial);

  const tops = cut
    ? [
        { points: cut.main, name: "terrain-top-main" },
        { points: cut.bank, name: "terrain-top-bank" },
      ]
    : [{ points: outline, name: "terrain-top" }];

  for (const top of tops) {
    const geometry = createIslandTopGeometry(top.points);
    disposables.push(geometry);
    const mesh = new Mesh(geometry, topMaterial);
    mesh.name = top.name;
    group.add(mesh);
  }

  const upperCliffMaterial = MATERIALS.flat(PALETTE.cliff);
  upperCliffMaterial.side = DoubleSide;
  const lowerCliffMaterial = MATERIALS.flat(PALETTE.cliffDark);
  lowerCliffMaterial.side = DoubleSide;
  const outerSegments = cut
    ? collectOuterSegments(cut)
    : polygonSegments(outline);
  const upperCliffGeometry = buildCliffSkirtGeometry(
    outerSegments,
    0,
    -CLIFF_UPPER_DEPTH,
  );
  const lowerCliffGeometry = buildCliffSkirtGeometry(
    outerSegments,
    -CLIFF_UPPER_DEPTH,
    -CLIFF_DEPTH,
  );
  disposables.push(
    upperCliffMaterial,
    lowerCliffMaterial,
    upperCliffGeometry,
    lowerCliffGeometry,
  );

  const upperCliff = new Mesh(upperCliffGeometry, upperCliffMaterial);
  upperCliff.name = "terrain-cliff-upper";
  const lowerCliff = new Mesh(lowerCliffGeometry, lowerCliffMaterial);
  lowerCliff.name = "terrain-cliff-lower";
  group.add(upperCliff, lowerCliff);

  if (cut) {
    const bankMaterial = MATERIALS.flat(PALETTE.cliffDark);
    bankMaterial.side = DoubleSide;
    const bankGeometry = buildCliffSkirtGeometry(
      [cut.mainBankEdge, cut.bankBankEdge],
      0,
      RIVER.waterY,
    );
    disposables.push(bankMaterial, bankGeometry);
    const bankWalls = new Mesh(bankGeometry, bankMaterial);
    bankWalls.name = "terrain-bank-walls";
    group.add(bankWalls);
  }

  addGroundPatches(group, disposables);
  addTerraces(group, disposables);
  addCliffRocks(group, outline, disposables);

  return {
    group,
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
      group.removeFromParent();
    },
  };
}

export function createIslandOutline(map: MapDefinition): WorldPoint[] {
  const halfWidth = map.bounds.width / 2 + ISLAND_MARGIN;
  const halfDepth = map.bounds.depth / 2 + ISLAND_MARGIN;
  const chamfer = 3.5;

  return [
    { x: -halfWidth + chamfer, z: -halfDepth },
    { x: halfWidth - chamfer, z: -halfDepth },
    { x: halfWidth, z: -halfDepth + chamfer },
    { x: halfWidth, z: halfDepth - chamfer },
    { x: halfWidth - chamfer, z: halfDepth },
    { x: -halfWidth + chamfer, z: halfDepth },
    { x: -halfWidth, z: halfDepth - chamfer },
    { x: -halfWidth, z: -halfDepth + chamfer },
  ];
}

function createIslandTopGeometry(outline: readonly WorldPoint[]): BufferGeometry {
  const first = outline[0];

  if (!first) {
    throw new Error("Terrain outline needs at least one point");
  }

  const shape = new Shape();
  shape.moveTo(first.x, -first.z);

  for (let index = 1; index < outline.length; index += 1) {
    const point = outline[index];

    if (point) {
      shape.lineTo(point.x, -point.z);
    }
  }

  shape.closePath();
  const geometry = new ShapeGeometry(shape);
  geometry.rotateX(-Math.PI / 2);

  return geometry;
}

function buildCliffSkirtGeometry(
  segments: ReadonlyArray<{ start: WorldPoint; end: WorldPoint }>,
  topY: number,
  bottomY: number,
): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (const segment of segments) {
    const { start, end } = segment;
    const base = positions.length / 3;
    positions.push(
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
    );
    indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

function collectOuterSegments(
  cut: RiverCut,
): Array<{ start: WorldPoint; end: WorldPoint }> {
  return [
    ...polygonSegments(cut.main).filter(
      (segment) => !isSameSegment(segment, cut.mainBankEdge),
    ),
    ...polygonSegments(cut.bank).filter(
      (segment) => !isSameSegment(segment, cut.bankBankEdge),
    ),
  ];
}

function polygonSegments(
  points: readonly WorldPoint[],
): Array<{ start: WorldPoint; end: WorldPoint }> {
  const segments: Array<{ start: WorldPoint; end: WorldPoint }> = [];

  for (let index = 0; index < points.length; index += 1) {
    const start = points[index];
    const end = points[(index + 1) % points.length];

    if (start && end) {
      segments.push({ start, end });
    }
  }

  return segments;
}

function isSameSegment(
  segment: { start: WorldPoint; end: WorldPoint },
  edge: { start: WorldPoint; end: WorldPoint },
): boolean {
  const direct =
    samePoint(segment.start, edge.start) && samePoint(segment.end, edge.end);
  const reversed =
    samePoint(segment.start, edge.end) && samePoint(segment.end, edge.start);

  return direct || reversed;
}

function samePoint(a: WorldPoint, b: WorldPoint): boolean {
  return Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.z - b.z) < 1e-6;
}

function addGroundPatches(
  group: Group,
  disposables: Disposable[],
): void {
  const patchGeometry = new CircleGeometry(1, 7);
  patchGeometry.rotateX(-Math.PI / 2);
  const materials = {
    light: MATERIALS.matte(PALETTE.grassLight),
    dark: MATERIALS.matte(PALETTE.grassDark),
    moss: MATERIALS.matte(PALETTE.moss),
  };
  disposables.push(patchGeometry, ...Object.values(materials));

  GROUND_PATCHES.forEach((patch, index) => {
    const clearance =
      RIVER.width / 2 + Math.max(patch.sx, patch.sz) + 0.4;

    if (distanceToRiver({ x: patch.x, z: patch.z }) < clearance) {
      return;
    }

    const mesh = new Mesh(patchGeometry, materials[patch.color]);
    mesh.name = `terrain-patch-${index}`;
    mesh.position.set(patch.x, PATCH_Y, patch.z);
    mesh.rotation.y = patch.rotation;
    mesh.scale.set(patch.sx, 1, patch.sz);
    group.add(mesh);
  });
}

function addTerraces(group: Group, disposables: Disposable[]): void {
  const geometry = new CylinderGeometry(1, 1, 1, 8);
  const sideMaterial = MATERIALS.flat(PALETTE.cliff);
  const topMaterial = MATERIALS.matte(PALETTE.grassLight);
  disposables.push(geometry, sideMaterial, topMaterial);

  TERRACES.forEach((terrace, index) => {
    const mesh = new Mesh(geometry, [sideMaterial, topMaterial, sideMaterial]);
    mesh.name = `terrain-terrace-${index}`;
    mesh.scale.set(terrace.sx, TERRACE_HEIGHT, terrace.sz);
    mesh.position.set(
      terrace.x,
      TERRACE_HEIGHT / 2,
      terrace.z,
    );
    group.add(mesh);
  });
}

function addCliffRocks(
  group: Group,
  outline: readonly WorldPoint[],
  disposables: Disposable[],
): void {
  const geometry = new IcosahedronGeometry(1, 0);
  const material = MATERIALS.flat(PALETTE.cliff);
  disposables.push(geometry, material);

  const transforms = createRockTransforms(outline);
  const rocks = new InstancedMesh(geometry, material, transforms.length);
  rocks.name = "terrain-cliff-rocks";
  const dummy = new Object3D();

  transforms.forEach((transform, index) => {
    dummy.position.set(transform.x, transform.y, transform.z);
    dummy.rotation.set(transform.rx, transform.ry, transform.rz);
    dummy.scale.set(transform.sx, transform.sy, transform.sz);
    dummy.updateMatrix();
    rocks.setMatrixAt(index, dummy.matrix);
  });

  rocks.instanceMatrix.needsUpdate = true;
  group.add(rocks);
  disposables.push({
    dispose: () => {
      rocks.dispose();
    },
  });
}

function createRockTransforms(outline: readonly WorldPoint[]): RockTransform[] {
  const transforms: RockTransform[] = [];
  let seed = 1;
  const next = (): number => hash01(seed++);

  for (let index = 0; index < outline.length; index += 1) {
    const start = outline[index];
    const end = outline[(index + 1) % outline.length];

    if (!start || !end) {
      continue;
    }

    const length = Math.hypot(end.x - start.x, end.z - start.z);
    const count = Math.max(1, Math.round(length / 3.2));

    for (let step = 0; step < count; step += 1) {
      const progress = (step + 0.5) / count;
      const scale = 0.45 + next() * 0.55;

      transforms.push({
        x: start.x + (end.x - start.x) * progress + (next() - 0.5) * 0.8,
        y: scale * 0.25,
        z: start.z + (end.z - start.z) * progress + (next() - 0.5) * 0.8,
        rx: next() * 0.5,
        ry: next() * Math.PI * 2,
        rz: next() * 0.5,
        sx: scale,
        sy: scale * (0.65 + next() * 0.35),
        sz: scale,
      });
    }
  }

  return transforms.filter(
    (transform) =>
      distanceToRiver({ x: transform.x, z: transform.z }) >
      RIVER.width / 2 + 1.2,
  );
}

function hash01(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;

  return value - Math.floor(value);
}

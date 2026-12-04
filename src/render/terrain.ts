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

  const topMaterial = MATERIALS.matte(PALETTE.grass);
  const topGeometry = createIslandTopGeometry(outline);
  disposables.push(topGeometry, topMaterial);

  const top = new Mesh(topGeometry, topMaterial);
  top.name = "terrain-top";
  group.add(top);

  const upperCliffMaterial = MATERIALS.flat(PALETTE.cliff);
  upperCliffMaterial.side = DoubleSide;
  const lowerCliffMaterial = MATERIALS.flat(PALETTE.cliffDark);
  lowerCliffMaterial.side = DoubleSide;
  const upperCliffGeometry = buildCliffSkirtGeometry(
    outline,
    0,
    -CLIFF_UPPER_DEPTH,
  );
  const lowerCliffGeometry = buildCliffSkirtGeometry(
    outline,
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
  outline: readonly WorldPoint[],
  topY: number,
  bottomY: number,
): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let index = 0; index < outline.length; index += 1) {
    const start = outline[index];
    const end = outline[(index + 1) % outline.length];

    if (!start || !end) {
      continue;
    }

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

  return transforms;
}

function hash01(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;

  return value - Math.floor(value);
}

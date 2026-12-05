import {
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  RingGeometry,
  Scene,
  TorusGeometry,
} from "three";
import type { MapDefinition, WorldPoint } from "../map/types";
import type { DecorationLayer } from "../map/decorations";
import { createCastleGate } from "./castleGate";
import { createDecorationsView } from "./decorationsView";
import { createIslandOutline, createTerrainShell } from "./terrain";
import { createWaterFeature } from "./water";
import { MATERIALS, PALETTE } from "./visuals/kit";
import { createStarterVisualRegistry } from "./visuals/procedural";

const ROAD_EDGE_OVERSET = 0.7;
const ROAD_Y = 0.02;
const ROAD_EDGE_Y = 0.01;

export interface MapView {
  padObjects: ReadonlyMap<string, Group>;
  update: (deltaSeconds: number) => void;
  dispose: () => void;
}

export function createMapView(
  scene: Scene,
  map: MapDefinition,
  decorations?: DecorationLayer,
): MapView {
  const group = new Group();
  group.name = `map-${map.id}`;
  const disposables: Array<{ dispose: () => void }> = [];
  const terrain = createTerrainShell(map);
  const water = createWaterFeature(map, createIslandOutline(map));
  const castleGate = createCastleGate(map);
  const decorationsView = decorations
    ? createDecorationsView(decorations, createStarterVisualRegistry())
    : null;
  group.add(terrain.group, water.group, castleGate.group);

  if (decorationsView) {
    group.add(decorationsView.group);
  }

  const route = map.routes[0];

  if (route && route.points.length >= 2) {
    const edgeGeometry = track(
      buildRibbonGeometry(
        route.points,
        map.roadWidth + ROAD_EDGE_OVERSET,
        ROAD_EDGE_Y,
      ),
    );
    const edgeMaterial = track(MATERIALS.matte(PALETTE.roadEdge));
    group.add(new Mesh(edgeGeometry, edgeMaterial));

    const roadGeometry = track(
      buildRibbonGeometry(route.points, map.roadWidth, ROAD_Y),
    );
    const roadMaterial = track(MATERIALS.matte(PALETTE.road));
    group.add(new Mesh(roadGeometry, roadMaterial));
  }

  const padMaterial = track(MATERIALS.matte(PALETTE.pad));
  const rimMaterial = track(MATERIALS.matte(PALETTE.padRim));
  const padObjects = new Map<string, Group>();

  for (const pad of map.pads) {
    const padGroup = new Group();
    padGroup.name = `pad-${pad.id}`;
    padGroup.userData.padId = pad.id;

    const padGeometry = track(
      new CylinderGeometry(pad.radius, pad.radius, 0.12, 32),
    );
    const padMesh = new Mesh(padGeometry, padMaterial);
    padMesh.position.set(pad.position.x, 0.06, pad.position.z);
    padGroup.add(padMesh);

    const rimGeometry = track(
      new TorusGeometry(pad.radius, 0.14, 8, 40),
    );
    const rimMesh = new Mesh(rimGeometry, rimMaterial);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.set(pad.position.x, 0.13, pad.position.z);
    padGroup.add(rimMesh);

    padObjects.set(pad.id, padGroup);
    group.add(padGroup);
  }

  const spawnGeometry = track(new RingGeometry(1.1, 1.5, 32));
  const spawnMaterial = track(MATERIALS.unlit(PALETTE.spawn));
  spawnMaterial.side = DoubleSide;
  const spawnMarker = new Mesh(spawnGeometry, spawnMaterial);
  spawnMarker.rotation.x = -Math.PI / 2;
  spawnMarker.position.set(map.spawn.x, 0.03, map.spawn.z);
  group.add(spawnMarker);

  const goalGeometry = track(new RingGeometry(1.6, 2.1, 40));
  const goalMaterial = track(MATERIALS.unlit(PALETTE.goal));
  goalMaterial.side = DoubleSide;
  const goalMarker = new Mesh(goalGeometry, goalMaterial);
  goalMarker.rotation.x = -Math.PI / 2;
  goalMarker.position.set(map.goal.x, 0.03, map.goal.z);
  group.add(goalMarker);

  scene.add(group);

  return {
    padObjects,
    update: (deltaSeconds) => {
      water.update(deltaSeconds);
    },
    dispose: () => {
      decorationsView?.dispose();
      castleGate.dispose();
      water.dispose();
      terrain.dispose();
      for (const item of disposables) {
        item.dispose();
      }
      scene.remove(group);
    },
  };

  function track<T extends { dispose: () => void }>(item: T): T {
    disposables.push(item);
    return item;
  }
}

/**
 * Builds a flat triangle strip along a polyline using mitered offsets.
 *
 * Duplicate and near-reversing points fall back to a segment normal instead of
 * producing an unbounded miter, which keeps the ribbon finite for messy routes.
 */
export function buildRibbonGeometry(
  points: WorldPoint[],
  width: number,
  y: number,
): BufferGeometry {
  const halfWidth = width / 2;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let index = 0; index < points.length; index += 1) {
    const point = points[index];

    if (!point) {
      continue;
    }

    const offset = miterOffset(points, index, halfWidth);
    positions.push(
      point.x + offset.direction.x * offset.scale,
      y,
      point.z + offset.direction.z * offset.scale,
      point.x - offset.direction.x * offset.scale,
      y,
      point.z - offset.direction.z * offset.scale,
    );
  }

  for (let index = 0; index < points.length - 1; index += 1) {
    const left = index * 2;
    const right = left + 1;
    const nextLeft = left + 2;
    const nextRight = left + 3;

    indices.push(left, nextLeft, right, right, nextLeft, nextRight);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

interface MiterOffset {
  direction: WorldPoint;
  scale: number;
}

function miterOffset(
  points: WorldPoint[],
  index: number,
  halfWidth: number,
): MiterOffset {
  const point = points[index];

  if (!point) {
    return { direction: { x: 0, z: 0 }, scale: halfWidth };
  }

  const previous = points[index - 1] ?? point;
  const next = points[index + 1] ?? point;
  const previousDirection = normalize(
    point.x - previous.x,
    point.z - previous.z,
  );
  const nextDirection = normalize(next.x - point.x, next.z - point.z);
  const direction =
    normalize(
      (previousDirection?.x ?? 0) + (nextDirection?.x ?? 0),
      (previousDirection?.z ?? 0) + (nextDirection?.z ?? 0),
    ) ??
    nextDirection ??
    previousDirection;

  if (!direction) {
    return { direction: { x: 0, z: 0 }, scale: halfWidth };
  }

  const previousNormal = previousDirection
    ? { x: -previousDirection.z, z: previousDirection.x }
    : null;
  const nextNormal = nextDirection
    ? { x: -nextDirection.z, z: nextDirection.x }
    : null;
  const miter =
    normalize(
      (previousNormal?.x ?? 0) + (nextNormal?.x ?? 0),
      (previousNormal?.z ?? 0) + (nextNormal?.z ?? 0),
    ) ??
    previousNormal ??
    nextNormal;

  if (!miter) {
    return { direction: { x: 0, z: 0 }, scale: halfWidth };
  }

  const denominator = previousNormal
    ? miter.x * previousNormal.x + miter.z * previousNormal.z
    : 1;

  if (denominator < 0.35) {
    return {
      direction: previousNormal ?? miter,
      scale: halfWidth,
    };
  }

  return {
    direction: miter,
    scale: Math.min(halfWidth / denominator, halfWidth * 3),
  };
}

function normalize(x: number, z: number): WorldPoint | null {
  const length = Math.hypot(x, z);

  if (length === 0) {
    return null;
  }

  return { x: x / length, z: z / length };
}

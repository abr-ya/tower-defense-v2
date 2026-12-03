import {
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  RingGeometry,
  Scene,
  TorusGeometry,
} from "three";
import type { MapDefinition, WorldPoint } from "../map/types";

const ROAD_EDGE_OVERSET = 0.7;
const ROAD_Y = 0.02;
const ROAD_EDGE_Y = 0.01;
const BASE_MARGIN = 12;

export interface MapView {
  dispose: () => void;
}

export function createMapView(scene: Scene, map: MapDefinition): MapView {
  const group = new Group();
  group.name = `map-${map.id}`;
  const disposables: Array<{ dispose: () => void }> = [];

  const baseGeometry = track(
    new PlaneGeometry(
      map.bounds.width + BASE_MARGIN,
      map.bounds.depth + BASE_MARGIN,
    ),
  );
  const baseMaterial = track(
    new MeshStandardMaterial({ color: 0x2f4a35, roughness: 1 }),
  );
  const base = new Mesh(baseGeometry, baseMaterial);
  base.rotation.x = -Math.PI / 2;
  base.position.y = -0.08;
  group.add(base);

  const groundGeometry = track(
    new PlaneGeometry(map.bounds.width, map.bounds.depth),
  );
  const groundMaterial = track(
    new MeshStandardMaterial({ color: 0x6f8f3a, roughness: 1 }),
  );
  const ground = new Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);

  const route = map.routes[0];

  if (route && route.points.length >= 2) {
    const edgeGeometry = track(
      buildRibbonGeometry(
        route.points,
        map.roadWidth + ROAD_EDGE_OVERSET,
        ROAD_EDGE_Y,
      ),
    );
    const edgeMaterial = track(
      new MeshStandardMaterial({ color: 0x9a8765, roughness: 1 }),
    );
    group.add(new Mesh(edgeGeometry, edgeMaterial));

    const roadGeometry = track(
      buildRibbonGeometry(route.points, map.roadWidth, ROAD_Y),
    );
    const roadMaterial = track(
      new MeshStandardMaterial({ color: 0xd9a45c, roughness: 1 }),
    );
    group.add(new Mesh(roadGeometry, roadMaterial));
  }

  const padMaterial = track(
    new MeshStandardMaterial({ color: 0xb08f5c, roughness: 1 }),
  );
  const rimMaterial = track(
    new MeshStandardMaterial({ color: 0xc9b79a, roughness: 1 }),
  );

  for (const pad of map.pads) {
    const padGeometry = track(
      new CylinderGeometry(pad.radius, pad.radius, 0.12, 32),
    );
    const padMesh = new Mesh(padGeometry, padMaterial);
    padMesh.position.set(pad.position.x, 0.06, pad.position.z);
    group.add(padMesh);

    const rimGeometry = track(
      new TorusGeometry(pad.radius, 0.14, 8, 40),
    );
    const rimMesh = new Mesh(rimGeometry, rimMaterial);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.set(pad.position.x, 0.13, pad.position.z);
    group.add(rimMesh);
  }

  const spawnGeometry = track(new RingGeometry(1.1, 1.5, 32));
  const spawnMaterial = track(
    new MeshStandardMaterial({
      color: 0x4fb6d8,
      roughness: 0.8,
      side: DoubleSide,
    }),
  );
  const spawnMarker = new Mesh(spawnGeometry, spawnMaterial);
  spawnMarker.rotation.x = -Math.PI / 2;
  spawnMarker.position.set(map.spawn.x, 0.03, map.spawn.z);
  group.add(spawnMarker);

  const goalGeometry = track(new RingGeometry(1.6, 2.1, 40));
  const goalMaterial = track(
    new MeshStandardMaterial({
      color: 0xe0b23f,
      roughness: 0.7,
      side: DoubleSide,
    }),
  );
  const goalMarker = new Mesh(goalGeometry, goalMaterial);
  goalMarker.rotation.x = -Math.PI / 2;
  goalMarker.position.set(map.goal.x, 0.03, map.goal.z);
  group.add(goalMarker);

  scene.add(group);

  return {
    dispose: () => {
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

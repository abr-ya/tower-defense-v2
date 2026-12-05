import { BoxGeometry, ConeGeometry, Group, Mesh } from "three";
import type { MapDefinition, WorldPoint } from "../map/types";
import { MATERIALS, PALETTE } from "./visuals/kit";

export const CASTLE_GATE_OFFSET = 6.6;

const PLATFORM_TOP = 0.5;
const DOOR_HEIGHT = 2.9;

interface BoxSize {
  x: number;
  y: number;
  z: number;
}

interface Position {
  x: number;
  y: number;
  z: number;
}

export interface CastleGateView {
  group: Group;
  dispose: () => void;
}

export function createCastleGate(map: MapDefinition): CastleGateView {
  const group = new Group();
  group.name = "castle-gate";

  const placement = getPlacement(map);
  group.position.set(placement.center.x, 0, placement.center.z);
  group.rotation.y = placement.rotationY;

  const disposables: Array<{ dispose: () => void }> = [];
  const boxGeometry = new BoxGeometry(1, 1, 1);
  const flameGeometry = new ConeGeometry(0.2, 0.5, 6);
  disposables.push(boxGeometry, flameGeometry);

  const stone = MATERIALS.flat(PALETTE.stone);
  const lightStone = MATERIALS.matte(PALETTE.padRim);
  const darkStone = MATERIALS.flat(PALETTE.cliffDark);
  const wood = MATERIALS.matte(PALETTE.wood);
  const banner = MATERIALS.matte(PALETTE.banner);
  const gold = MATERIALS.matte(PALETTE.goal);
  const flame = MATERIALS.unlit(PALETTE.flame);
  disposables.push(stone, lightStone, darkStone, wood, banner, gold, flame);

  const addBox = (
    name: string,
    material: Mesh["material"],
    size: BoxSize,
    position: Position,
    rotationZ = 0,
  ): Mesh => {
    const mesh = new Mesh(boxGeometry, material);
    mesh.name = name;
    mesh.scale.set(size.x, size.y, size.z);
    mesh.position.set(position.x, position.y, position.z);

    if (rotationZ !== 0) {
      mesh.rotation.z = rotationZ;
    }

    group.add(mesh);

    return mesh;
  };

  addBox(
    "castle-gate-platform",
    stone,
    { x: 13, y: PLATFORM_TOP, z: 4.4 },
    { x: 0, y: PLATFORM_TOP / 2, z: -0.4 },
  );
  addBox(
    "castle-gate-platform-rim",
    lightStone,
    { x: 13.2, y: 0.12, z: 0.4 },
    { x: 0, y: PLATFORM_TOP + 0.06, z: 1.55 },
  );

  for (let index = 0; index < 4; index += 1) {
    const top = 0.4 - index * 0.1;

    addBox(
      `castle-gate-step-${index}`,
      lightStone,
      { x: 5.4, y: top, z: 0.55 },
      { x: 0, y: top / 2, z: 2.05 + index * 0.55 },
    );
  }

  addBox(
    "castle-gate-tower-left",
    stone,
    { x: 2, y: 5, z: 2.2 },
    { x: -3.9, y: PLATFORM_TOP + 2.5, z: -0.4 },
  );
  addBox(
    "castle-gate-tower-right",
    stone,
    { x: 2, y: 5, z: 2.2 },
    { x: 3.9, y: PLATFORM_TOP + 2.5, z: -0.4 },
  );
  addBox(
    "castle-gate-wall",
    stone,
    { x: 5.8, y: 4.6, z: 0.9 },
    { x: 0, y: PLATFORM_TOP + 2.3, z: -0.4 },
  );

  addBox(
    "castle-gate-door-post-left",
    darkStone,
    { x: 0.35, y: 3.2, z: 0.35 },
    { x: -1.95, y: PLATFORM_TOP + 1.6, z: 0.1 },
  );
  addBox(
    "castle-gate-door-post-right",
    darkStone,
    { x: 0.35, y: 3.2, z: 0.35 },
    { x: 1.95, y: PLATFORM_TOP + 1.6, z: 0.1 },
  );
  addBox(
    "castle-gate-door-lintel",
    darkStone,
    { x: 4.3, y: 0.35, z: 0.35 },
    { x: 0, y: PLATFORM_TOP + 3.25, z: 0.1 },
  );

  addBox(
    "castle-gate-door-left",
    wood,
    { x: 1.6, y: DOOR_HEIGHT, z: 0.14 },
    { x: -0.82, y: PLATFORM_TOP + DOOR_HEIGHT / 2, z: 0.2 },
  );
  addBox(
    "castle-gate-door-right",
    wood,
    { x: 1.6, y: DOOR_HEIGHT, z: 0.14 },
    { x: 0.82, y: PLATFORM_TOP + DOOR_HEIGHT / 2, z: 0.2 },
  );

  for (const bandY of [1.15, 2.45]) {
    addBox(
      "castle-gate-door-band",
      darkStone,
      { x: 1.5, y: 0.08, z: 0.05 },
      { x: -0.82, y: bandY, z: 0.29 },
    );
    addBox(
      "castle-gate-door-band",
      darkStone,
      { x: 1.5, y: 0.08, z: 0.05 },
      { x: 0.82, y: bandY, z: 0.29 },
    );
  }

  for (let index = 0; index < 7; index += 1) {
    const angle = (Math.PI * index) / 6;
    const radius = 1.8;

    addBox(
      `castle-gate-arch-${index}`,
      lightStone,
      { x: 0.75, y: 0.45, z: 0.35 },
      {
        x: Math.cos(angle) * radius,
        y: 3.2 + Math.sin(angle) * radius,
        z: 0.25,
      },
      angle - Math.PI / 2,
    );
  }

  for (const sign of [-1, 1]) {
    const towerX = sign * 3.9;
    const sideName = sign < 0 ? "left" : "right";

    for (const offset of [-0.65, 0, 0.65]) {
      addBox(
        `castle-gate-crenellation-${sideName}`,
        lightStone,
        { x: 0.6, y: 0.5, z: 0.6 },
        { x: towerX + offset, y: PLATFORM_TOP + 5.25, z: 0.55 },
      );
    }

    for (const zOffset of [-0.55, 0.55]) {
      addBox(
        `castle-gate-crenellation-${sideName}`,
        lightStone,
        { x: 0.6, y: 0.5, z: 0.6 },
        { x: towerX + sign * 0.9, y: PLATFORM_TOP + 5.25, z: -0.4 + zOffset },
      );
    }

    addBox(
      `castle-gate-side-wall-${sideName}`,
      stone,
      { x: 1.6, y: 2.4, z: 0.8 },
      { x: sign * 5.7, y: PLATFORM_TOP + 1.2, z: -0.4 },
    );

    for (const zOffset of [-0.35, 0.35]) {
      addBox(
        `castle-gate-crenellation-${sideName}`,
        lightStone,
        { x: 0.6, y: 0.5, z: 0.6 },
        { x: sign * 5.7, y: PLATFORM_TOP + 2.65, z: -0.4 + zOffset },
      );
    }

    addBox(
      `castle-gate-banner-${sideName}`,
      banner,
      { x: 1.1, y: 2.2, z: 0.06 },
      { x: towerX, y: 3.8, z: 0.78 },
    );
    addBox(
      `castle-gate-banner-bar-${sideName}`,
      gold,
      { x: 1.25, y: 0.12, z: 0.12 },
      { x: towerX, y: 4.95, z: 0.78 },
    );
    addBox(
      `castle-gate-banner-emblem-${sideName}`,
      gold,
      { x: 0.35, y: 0.5, z: 0.04 },
      { x: towerX, y: 3.9, z: 0.83 },
    );

    addBox(
      `castle-gate-torch-${sideName}`,
      darkStone,
      { x: 0.28, y: 0.55, z: 0.3 },
      { x: sign * 2.35, y: 1.9, z: 0.55 },
    );
  }

  const flameLeft = new Mesh(flameGeometry, flame);
  flameLeft.name = "castle-gate-torch-flame-left";
  flameLeft.position.set(-2.35, 2.35, 0.6);
  group.add(flameLeft);

  const flameRight = new Mesh(flameGeometry, flame);
  flameRight.name = "castle-gate-torch-flame-right";
  flameRight.position.set(2.35, 2.35, 0.6);
  group.add(flameRight);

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

function getPlacement(map: MapDefinition): {
  center: WorldPoint;
  rotationY: number;
} {
  const route = map.routes[0];
  const points = route?.points ?? [];
  const previous = points[points.length - 2];
  const approach = previous
    ? normalizeVector(map.goal.x - previous.x, map.goal.z - previous.z)
    : null;
  const direction = approach ?? { x: 0, z: 1 };
  const center = {
    x: map.goal.x + direction.x * CASTLE_GATE_OFFSET,
    z: map.goal.z + direction.z * CASTLE_GATE_OFFSET,
  };

  return {
    center,
    rotationY: Math.atan2(-direction.x, -direction.z),
  };
}

function normalizeVector(x: number, z: number): WorldPoint | null {
  const length = Math.hypot(x, z);

  if (length === 0) {
    return null;
  }

  return { x: x / length, z: z / length };
}

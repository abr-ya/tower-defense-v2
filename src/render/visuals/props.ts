import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  type BufferGeometry,
  type MeshStandardMaterial,
} from "three";
import { MATERIALS, PALETTE } from "./kit";
import type { VisualInstance } from "./types";

interface PinePart {
  geometry: BufferGeometry;
  material: MeshStandardMaterial;
}

export interface PineParts {
  trunk: PinePart;
  lowerCanopy: PinePart;
  upperCanopy: PinePart;
}

export interface RockParts {
  geometry: BufferGeometry;
  material: MeshStandardMaterial;
}

export function createPineParts(): PineParts {
  const trunkGeometry = new CylinderGeometry(0.16, 0.28, 3, 6);
  trunkGeometry.translate(0, 1.5, 0);
  const lowerCanopyGeometry = new ConeGeometry(1.7, 3.4, 7);
  lowerCanopyGeometry.translate(0, 3.6, 0);
  const upperCanopyGeometry = new ConeGeometry(1.15, 2.4, 7);
  upperCanopyGeometry.translate(0, 5, 0);

  return {
    trunk: {
      geometry: trunkGeometry,
      material: MATERIALS.matte(PALETTE.wood),
    },
    lowerCanopy: {
      geometry: lowerCanopyGeometry,
      material: MATERIALS.flat(PALETTE.foliage),
    },
    upperCanopy: {
      geometry: upperCanopyGeometry,
      material: MATERIALS.flat(PALETTE.moss),
    },
  };
}

export function createRockParts(): RockParts {
  const geometry = new IcosahedronGeometry(1, 0);
  geometry.scale(1, 0.75, 1);
  geometry.translate(0, 0.75, 0);

  return {
    geometry,
    material: MATERIALS.flat(PALETTE.stone),
  };
}

export function createPineVisual(): VisualInstance {
  const group = new Group();
  group.name = "prop-tree";
  const parts = createPineParts();

  for (const [name, part] of [
    ["trunk", parts.trunk],
    ["canopy-lower", parts.lowerCanopy],
    ["canopy-upper", parts.upperCanopy],
  ] as const) {
    const mesh = new Mesh(part.geometry, part.material);
    mesh.name = `prop-tree-${name}`;
    group.add(mesh);
  }

  return {
    object: group,
    dispose: () => {
      for (const part of [
        parts.trunk,
        parts.lowerCanopy,
        parts.upperCanopy,
      ]) {
        part.geometry.dispose();
        part.material.dispose();
      }
    },
  };
}

export function createRockVisual(): VisualInstance {
  const group = new Group();
  group.name = "prop-rock";
  const parts = createRockParts();

  const rock = new Mesh(parts.geometry, parts.material);
  rock.name = "prop-rock-mesh";
  group.add(rock);

  return {
    object: group,
    dispose: () => {
      parts.geometry.dispose();
      parts.material.dispose();
    },
  };
}

export function createTentVisual(): VisualInstance {
  const group = new Group();
  group.name = "prop-tent";

  const bodyGeometry = new BoxGeometry(2, 1.2, 1.4);
  const bodyMaterial = MATERIALS.matte(PALETTE.padRim);
  const body = new Mesh(bodyGeometry, bodyMaterial);
  body.name = "prop-tent-body";
  body.position.y = 0.6;

  const roofGeometry = new ConeGeometry(1.15, 0.8, 4);
  const roofMaterial = MATERIALS.flat(PALETTE.banner);
  const roof = new Mesh(roofGeometry, roofMaterial);
  roof.name = "prop-tent-roof";
  roof.position.y = 1.59;

  const doorGeometry = new BoxGeometry(0.5, 0.9, 0.08);
  const doorMaterial = MATERIALS.matte(PALETTE.wood);
  const door = new Mesh(doorGeometry, doorMaterial);
  door.name = "prop-tent-door";
  door.position.set(0, 0.45, 0.72);

  group.add(body, roof, door);

  return {
    object: group,
    dispose: () => {
      bodyGeometry.dispose();
      roofGeometry.dispose();
      doorGeometry.dispose();
      bodyMaterial.dispose();
      roofMaterial.dispose();
      doorMaterial.dispose();
    },
  };
}

export function createFenceVisual(): VisualInstance {
  const group = new Group();
  group.name = "prop-fence";

  const postGeometry = new BoxGeometry(0.12, 1.1, 0.12);
  const railGeometry = new BoxGeometry(2.4, 0.1, 0.08);
  const material = MATERIALS.matte(PALETTE.wood);

  for (const x of [-1.1, 0, 1.1]) {
    const post = new Mesh(postGeometry, material);
    post.name = "prop-fence-post";
    post.position.set(x, 0.55, 0);
    group.add(post);
  }

  for (const y of [0.45, 0.85]) {
    const rail = new Mesh(railGeometry, material);
    rail.name = "prop-fence-rail";
    rail.position.y = y;
    group.add(rail);
  }

  return {
    object: group,
    dispose: () => {
      postGeometry.dispose();
      railGeometry.dispose();
      material.dispose();
    },
  };
}

export function createCartVisual(): VisualInstance {
  const group = new Group();
  group.name = "prop-cart";

  const bedGeometry = new BoxGeometry(1.7, 0.35, 1);
  const wheelGeometry = new CylinderGeometry(0.5, 0.5, 0.12, 6, 1, true);
  const handleGeometry = new BoxGeometry(0.3, 0.08, 0.08);
  const wood = MATERIALS.matte(PALETTE.plank);
  const darkWood = MATERIALS.matte(PALETTE.wood);

  const bed = new Mesh(bedGeometry, wood);
  bed.name = "prop-cart-bed";
  bed.position.y = 0.65;

  const wheels: Mesh[] = [];

  for (const z of [-0.55, 0.55]) {
    const wheel = new Mesh(wheelGeometry, darkWood);
    wheel.name = "prop-cart-wheel";
    wheel.position.set(0.15, 0.5, z);
    wheel.rotation.x = Math.PI / 2;
    wheels.push(wheel);
  }

  const handles: Mesh[] = [];

  for (const z of [-0.3, 0.3]) {
    const handle = new Mesh(handleGeometry, darkWood);
    handle.name = "prop-cart-handle";
    handle.position.set(-1, 0.7, z);
    handles.push(handle);
  }

  group.add(bed, ...wheels, ...handles);

  return {
    object: group,
    dispose: () => {
      bedGeometry.dispose();
      wheelGeometry.dispose();
      handleGeometry.dispose();
      wood.dispose();
      darkWood.dispose();
    },
  };
}

export function createLampVisual(): VisualInstance {
  const group = new Group();
  group.name = "prop-lamp";

  const postGeometry = new CylinderGeometry(0.09, 0.12, 1.4, 6);
  const postMaterial = MATERIALS.matte(PALETTE.wood);
  const post = new Mesh(postGeometry, postMaterial);
  post.name = "prop-lamp-post";
  post.position.y = 0.7;

  const lanternGeometry = new BoxGeometry(0.36, 0.5, 0.36);
  const lanternMaterial = MATERIALS.matte(PALETTE.padRim);
  const lantern = new Mesh(lanternGeometry, lanternMaterial);
  lantern.name = "prop-lamp-lantern";
  lantern.position.y = 1.45;

  const flameGeometry = new ConeGeometry(0.12, 0.3, 4);
  const flameMaterial = MATERIALS.unlit(PALETTE.flame);
  const flame = new Mesh(flameGeometry, flameMaterial);
  flame.name = "prop-lamp-flame";
  flame.position.y = 1.65;

  group.add(post, lantern, flame);

  return {
    object: group,
    dispose: () => {
      postGeometry.dispose();
      lanternGeometry.dispose();
      flameGeometry.dispose();
      postMaterial.dispose();
      lanternMaterial.dispose();
      flameMaterial.dispose();
    },
  };
}

export function createRuinVisual(): VisualInstance {
  const group = new Group();
  group.name = "prop-ruin";

  const pillarGeometry = new BoxGeometry(0.4, 1.5, 0.4);
  const blockGeometry = new BoxGeometry(0.8, 0.4, 0.5);
  const lintelGeometry = new BoxGeometry(1.2, 0.3, 0.5);
  const stone = MATERIALS.flat(PALETTE.stone);
  const lightStone = MATERIALS.flat(PALETTE.padRim);

  const pillars: Mesh[] = [];

  for (const x of [-1, 1]) {
    const pillar = new Mesh(pillarGeometry, stone);
    pillar.name = "prop-ruin-pillar";
    pillar.position.set(x, 0.75, 0);
    pillars.push(pillar);
  }

  const blocks: Mesh[] = [];

  for (const [x, rotation] of [
    [-0.6, 0.25],
    [0.6, -0.25],
  ] as const) {
    const block = new Mesh(blockGeometry, lightStone);
    block.name = "prop-ruin-block";
    block.position.set(x, 1.5, 0);
    block.rotation.z = rotation;
    blocks.push(block);
  }

  const lintel = new Mesh(lintelGeometry, stone);
  lintel.name = "prop-ruin-lintel";
  lintel.position.y = 1.75;

  group.add(...pillars, ...blocks, lintel);

  return {
    object: group,
    dispose: () => {
      pillarGeometry.dispose();
      blockGeometry.dispose();
      lintelGeometry.dispose();
      stone.dispose();
      lightStone.dispose();
    },
  };
}

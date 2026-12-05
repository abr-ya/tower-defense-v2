import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  Object3D,
  PlaneGeometry,
  type BufferGeometry,
  type Material,
} from "three";
import { MATERIALS, PALETTE } from "./kit";
import type { VisualInstance } from "./types";

export function createArcherTowerVisual(): VisualInstance {
  const group = new Group();
  group.name = "tower-archer";
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];

  const addMesh = (
    geometry: BufferGeometry,
    material: Material,
    position: readonly [number, number, number],
  ): Mesh => {
    geometries.push(geometry);
    materials.push(material);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...position);
    group.add(mesh);
    return mesh;
  };

  addMesh(
    new CylinderGeometry(1.7, 2.0, 0.8, 8),
    MATERIALS.flat(PALETTE.stone),
    [0, 0.4, 0],
  );

  const postGeometry = new CylinderGeometry(0.18, 0.22, 3.4, 6);
  const postMaterial = MATERIALS.matte(PALETTE.wood);

  const posts = [
    [-1.0, -1.0],
    [1.0, -1.0],
    [-1.0, 1.0],
    [1.0, 1.0],
  ] as const;

  for (const [x, z] of posts) {
    addMesh(postGeometry, postMaterial, [x, 2.5, z]);
  }

  addMesh(
    new BoxGeometry(2.6, 0.35, 2.6),
    MATERIALS.flat(PALETTE.wood),
    [0, 4.3, 0],
  );

  addMesh(
    new ConeGeometry(1.9, 1.6, 4),
    MATERIALS.flat(PALETTE.banner),
    [0, 5.3, 0],
  );

  addMesh(
    new CylinderGeometry(0.05, 0.05, 1.1, 6),
    MATERIALS.matte(PALETTE.wood),
    [0, 6.4, 0],
  );

  const flagGeometry = new PlaneGeometry(0.9, 0.5);
  const flagMaterial = MATERIALS.unlit(PALETTE.goal);
  flagMaterial.side = DoubleSide;
  const flag = addMesh(flagGeometry, flagMaterial, [0.4, 6.65, 0]);
  flag.name = "tower-archer-flag";

  const muzzle = new Object3D();
  muzzle.name = "tower-archer-muzzle";
  muzzle.position.set(0, 4.4, 1.5);
  group.add(muzzle);

  return {
    object: group,
    attachments: { muzzle },
    dispose: () => {
      for (const geometry of geometries) {
        geometry.dispose();
      }
      for (const material of materials) {
        material.dispose();
      }
    },
  };
}

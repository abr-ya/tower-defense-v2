import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
} from "three";
import { MATERIALS, PALETTE } from "./kit";
import { createVisualRegistry } from "./registry";
import type { VisualInstance, VisualRegistry } from "./types";

export const STARTER_VISUAL_KEYS = ["prop.tree", "prop.rock"] as const;

export type StarterVisualKey = (typeof STARTER_VISUAL_KEYS)[number];

export function createStarterVisualRegistry(): VisualRegistry {
  const registry = createVisualRegistry({ fallback: createFallbackVisual });

  registry.register("prop.tree", createTreeVisual);
  registry.register("prop.rock", createRockVisual);

  return registry;
}

export function createTreeVisual(): VisualInstance {
  const group = new Group();
  group.name = "prop-tree";

  const trunkGeometry = new CylinderGeometry(0.18, 0.28, 3, 6);
  const trunkMaterial = MATERIALS.matte(PALETTE.wood);
  const trunk = new Mesh(trunkGeometry, trunkMaterial);
  trunk.position.y = 1.5;

  const canopyGeometry = new ConeGeometry(1.6, 3.5, 7);
  const canopyMaterial = MATERIALS.flat(PALETTE.foliage);
  const canopy = new Mesh(canopyGeometry, canopyMaterial);
  canopy.position.y = 4.5;

  group.add(trunk, canopy);

  return {
    object: group,
    dispose: () => {
      trunkGeometry.dispose();
      trunkMaterial.dispose();
      canopyGeometry.dispose();
      canopyMaterial.dispose();
    },
  };
}

export function createRockVisual(): VisualInstance {
  const group = new Group();
  group.name = "prop-rock";

  const geometry = new IcosahedronGeometry(1, 0);
  const material = MATERIALS.flat(PALETTE.stone);
  const rock = new Mesh(geometry, material);
  rock.scale.set(1, 0.75, 1);
  rock.position.y = 0.75;
  group.add(rock);

  return {
    object: group,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

export function createFallbackVisual(): VisualInstance {
  const group = new Group();
  group.name = "visual-fallback-root";
  group.userData.visualFallback = true;

  const geometry = new BoxGeometry(1, 1.6, 1);
  const material = MATERIALS.unlit(PALETTE.warning);
  const marker = new Mesh(geometry, material);
  marker.name = "visual-fallback";
  marker.position.y = 0.8;
  marker.userData.visualFallback = true;
  group.add(marker);

  return {
    object: group,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from "three";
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

  const trunkGeometry = new CylinderGeometry(0.12, 0.18, 1, 6);
  const trunkMaterial = new MeshStandardMaterial({
    color: 0x7a4a2c,
    roughness: 1,
  });
  const trunk = new Mesh(trunkGeometry, trunkMaterial);
  trunk.position.y = 0.5;

  const canopyGeometry = new ConeGeometry(0.85, 2.2, 7);
  const canopyMaterial = new MeshStandardMaterial({
    color: 0x356338,
    roughness: 1,
    flatShading: true,
  });
  const canopy = new Mesh(canopyGeometry, canopyMaterial);
  canopy.position.y = 2;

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

  const geometry = new IcosahedronGeometry(0.7, 0);
  const material = new MeshStandardMaterial({
    color: 0x8a7a66,
    roughness: 1,
    flatShading: true,
  });
  const rock = new Mesh(geometry, material);
  rock.scale.set(1, 0.7, 1);
  rock.position.y = 0.35;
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
  const material = new MeshBasicMaterial({ color: 0xff2bd6 });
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

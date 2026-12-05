import { BoxGeometry, Group, Mesh } from "three";
import { createEnemyVisual } from "./enemies";
import { MATERIALS, PALETTE } from "./kit";
import { createArcherTowerVisual } from "./towers";
import {
  createCartVisual,
  createFenceVisual,
  createLampVisual,
  createPineVisual,
  createRockVisual,
  createRuinVisual,
  createTentVisual,
} from "./props";
import { createVisualRegistry } from "./registry";
import type { VisualInstance, VisualRegistry } from "./types";

export const STARTER_VISUAL_KEYS = [
  "prop.tree",
  "prop.rock",
  "prop.tent",
  "prop.fence",
  "prop.cart",
  "prop.lamp",
  "prop.ruin",
  "enemy.orc",
  "tower.archer",
] as const;

export type StarterVisualKey = (typeof STARTER_VISUAL_KEYS)[number];

export function createStarterVisualRegistry(): VisualRegistry {
  const registry = createVisualRegistry({ fallback: createFallbackVisual });

  registry.register("prop.tree", createPineVisual);
  registry.register("prop.rock", createRockVisual);
  registry.register("prop.tent", createTentVisual);
  registry.register("prop.fence", createFenceVisual);
  registry.register("prop.cart", createCartVisual);
  registry.register("prop.lamp", createLampVisual);
  registry.register("prop.ruin", createRuinVisual);
  registry.register("enemy.orc", createEnemyVisual);
  registry.register("tower.archer", createArcherTowerVisual);

  return registry;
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

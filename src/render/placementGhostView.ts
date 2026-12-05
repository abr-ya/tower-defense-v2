import {
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  Scene,
} from "three";
import type { WorldPoint } from "../map/types";
import { MATERIALS, PALETTE, type PaletteColor } from "./visuals/kit";
import type { VisualRegistry } from "./visuals/types";

export type GhostState = "hidden" | "neutral" | "allowed" | "denied";

export interface PlacementGhost {
  update: (state: GhostState, position: WorldPoint | null) => void;
  dispose: () => void;
}

interface GhostStyle {
  color: PaletteColor;
  opacity: number;
}

const STYLES: Record<Exclude<GhostState, "hidden">, GhostStyle> = {
  neutral: { color: PALETTE.stone, opacity: 0.4 },
  allowed: { color: PALETTE.grassLight, opacity: 0.55 },
  denied: { color: PALETTE.warning, opacity: 0.3 },
};

export function createPlacementGhost(
  scene: Scene,
  registry: VisualRegistry,
): PlacementGhost {
  const visual = registry.create("tower.archer");
  const group = new Group();
  group.name = "placement-ghost";
  group.visible = false;
  group.add(visual.object);

  const ringGeometry = new RingGeometry(2.4, 2.75, 40);
  const ringMaterial = MATERIALS.unlit(PALETTE.stone);
  ringMaterial.transparent = true;
  ringMaterial.opacity = 0.55;
  ringMaterial.side = DoubleSide;
  ringMaterial.depthWrite = false;
  const ring = new Mesh(ringGeometry, ringMaterial);
  ring.name = "placement-ghost-ring";
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  ring.visible = false;
  group.add(ring);
  scene.add(group);

  const ghostMaterials = new Set<MeshStandardMaterial | MeshBasicMaterial>();

  visual.object.traverse((child) => {
    if (!(child instanceof Mesh)) {
      return;
    }

    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];

    for (const material of materials) {
      if (
        material instanceof MeshStandardMaterial ||
        material instanceof MeshBasicMaterial
      ) {
        material.transparent = true;
        material.depthWrite = false;
        ghostMaterials.add(material);
      }
    }
  });

  const applyStyle = (style: GhostStyle): void => {
    for (const material of ghostMaterials) {
      material.color.setHex(style.color);
      material.opacity = style.opacity;
      material.needsUpdate = true;
    }

    ringMaterial.color.setHex(style.color);
    ringMaterial.opacity = style.opacity + 0.1;
    ringMaterial.needsUpdate = true;
  };

  return {
    update: (state, position) => {
      if (state === "hidden" || !position) {
        group.visible = false;
        ring.visible = false;
        return;
      }

      const style = STYLES[state];
      group.visible = true;
      group.position.set(position.x, 0, position.z);
      ring.visible = state !== "neutral";
      applyStyle(style);
    },
    dispose: () => {
      visual.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      scene.remove(group);
    },
  };
}

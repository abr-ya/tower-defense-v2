import { BoxGeometry, Group, Mesh, Object3D } from "three";
import { MATERIALS, PALETTE } from "./kit";
import type { VisualInstance } from "./types";

export function createEnemyVisual(): VisualInstance {
  const group = new Group();
  group.name = "enemy-orc";

  const torsoGeometry = new BoxGeometry(0.6, 1.2, 0.4);
  const torsoMaterial = MATERIALS.matte(PALETTE.foliage);
  const torso = new Mesh(torsoGeometry, torsoMaterial);
  torso.name = "enemy-orc-torso";
  torso.position.y = 1.1;

  const headGeometry = new BoxGeometry(0.4, 0.4, 0.4);
  const headMaterial = MATERIALS.flat(PALETTE.grassDark);
  const head = new Mesh(headGeometry, headMaterial);
  head.name = "enemy-orc-head";
  head.position.y = 1.9;

  const shieldGeometry = new BoxGeometry(0.22, 0.7, 0.08);
  const shieldMaterial = MATERIALS.flat(PALETTE.wood);
  const shield = new Mesh(shieldGeometry, shieldMaterial);
  shield.name = "enemy-orc-shield";
  shield.position.set(-0.38, 1.15, 0.05);

  const legGeometry = new BoxGeometry(0.2, 0.5, 0.2);
  const legMaterial = MATERIALS.matte(PALETTE.stone);
  const leftLeg = new Mesh(legGeometry, legMaterial);
  leftLeg.name = "enemy-orc-leg-left";
  leftLeg.position.set(-0.18, 0.25, 0);
  const rightLeg = new Mesh(legGeometry, legMaterial);
  rightLeg.name = "enemy-orc-leg-right";
  rightLeg.position.set(0.18, 0.25, 0);

  const healthBar = new Object3D();
  healthBar.name = "enemy-orc-health-bar-anchor";
  healthBar.position.y = 2.3;

  group.add(torso, head, shield, leftLeg, rightLeg, healthBar);

  return {
    object: group,
    attachments: { healthBar },
    dispose: () => {
      torsoGeometry.dispose();
      headGeometry.dispose();
      shieldGeometry.dispose();
      legGeometry.dispose();
      torsoMaterial.dispose();
      headMaterial.dispose();
      shieldMaterial.dispose();
      legMaterial.dispose();
    },
  };
}

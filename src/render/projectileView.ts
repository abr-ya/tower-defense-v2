import { Group, Mesh, Scene, SphereGeometry } from "three";
import type { ProjectileSnapshot } from "../game/towerCombat";
import { MATERIALS, PALETTE } from "./visuals/kit";

const PROJECTILE_HEIGHT = 4;
const PROJECTILE_RADIUS = 0.26;

export interface ProjectileView {
  sync: (snapshots: readonly ProjectileSnapshot[]) => void;
  dispose: () => void;
}

export function createProjectileView(scene: Scene): ProjectileView {
  const group = new Group();
  group.name = "projectile-view";
  scene.add(group);
  const geometry = new SphereGeometry(PROJECTILE_RADIUS, 8, 6);
  const material = MATERIALS.unlit(PALETTE.spawn);
  const entries = new Map<string, Mesh>();

  return {
    sync: (snapshots) => {
      const activeIds = new Set(snapshots.map((snapshot) => snapshot.id));

      for (const [id, mesh] of entries) {
        if (!activeIds.has(id)) {
          mesh.removeFromParent();
          entries.delete(id);
        }
      }

      for (const snapshot of snapshots) {
        let mesh = entries.get(snapshot.id);

        if (!mesh) {
          mesh = new Mesh(geometry, material);
          mesh.name = `projectile-${snapshot.id}`;
          group.add(mesh);
          entries.set(snapshot.id, mesh);
        }

        mesh.position.set(
          snapshot.position.x,
          PROJECTILE_HEIGHT,
          snapshot.position.z,
        );
      }
    },
    dispose: () => {
      for (const mesh of entries.values()) {
        mesh.removeFromParent();
      }

      entries.clear();
      geometry.dispose();
      material.dispose();
      scene.remove(group);
    },
  };
}

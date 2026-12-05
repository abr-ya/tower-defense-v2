import {
  Camera,
  DoubleSide,
  Group,
  Mesh,
  Object3D,
  PlaneGeometry,
  Scene,
  Vector3,
} from "three";
import type { EnemySnapshot } from "../game/enemies";
import { MATERIALS, PALETTE } from "./visuals/kit";
import type { VisualInstance, VisualRegistry } from "./visuals/types";

const BAR_WIDTH = 1.8;
const BAR_HEIGHT = 0.5;
const BAR_FALLBACK_HEIGHT = 2.2;

interface BarParts {
  group: Group;
  fill: Mesh;
  geometry: PlaneGeometry;
  backgroundMaterial: ReturnType<typeof MATERIALS.unlit>;
  fillMaterial: ReturnType<typeof MATERIALS.unlit>;
}

interface EnemyEntry {
  visual: VisualInstance;
  bar: BarParts;
}

export interface EnemyView {
  sync: (snapshots: readonly EnemySnapshot[]) => void;
  dispose: () => void;
}

export function createEnemyView(
  scene: Scene,
  camera: Camera,
  registry: VisualRegistry,
): EnemyView {
  const group = new Group();
  group.name = "enemy-view";
  scene.add(group);
  const entries = new Map<string, EnemyEntry>();
  const anchorPosition = new Vector3();

  const createBar = (): BarParts => {
    const geometry = new PlaneGeometry(1, 1);
    const backgroundMaterial = MATERIALS.unlit(PALETTE.cliffDark);
    backgroundMaterial.side = DoubleSide;
    const fillMaterial = MATERIALS.unlit(PALETTE.grassLight);
    fillMaterial.side = DoubleSide;
    const bar = new Group();
    bar.name = "enemy-health-bar";

    const background = new Mesh(geometry, backgroundMaterial);
    background.name = "enemy-health-background";
    background.scale.set(BAR_WIDTH, BAR_HEIGHT, 1);

    const fill = new Mesh(geometry, fillMaterial);
    fill.name = "enemy-health-fill";
    fill.position.z = 0.01;
    fill.scale.set(BAR_WIDTH, BAR_HEIGHT * 0.65, 1);

    bar.add(background, fill);

    return { group: bar, fill, geometry, backgroundMaterial, fillMaterial };
  };

  const removeEntry = (entry: EnemyEntry): void => {
    entry.visual.dispose();
    entry.visual.object.removeFromParent();
    entry.bar.group.removeFromParent();
    entry.bar.geometry.dispose();
    entry.bar.backgroundMaterial.dispose();
    entry.bar.fillMaterial.dispose();
  };

  const updateBar = (
    entry: EnemyEntry,
    snapshot: EnemySnapshot,
    root: Object3D,
  ): void => {
    const anchor = entry.visual.attachments?.healthBar;

    if (anchor) {
      anchor.getWorldPosition(anchorPosition);
    } else {
      anchorPosition.set(
        root.position.x,
        root.position.y + BAR_FALLBACK_HEIGHT,
        root.position.z,
      );
    }

    entry.bar.group.position.copy(anchorPosition);
    entry.bar.group.quaternion.copy(camera.quaternion);

    const ratio = snapshot.maxHealth > 0
      ? clamp(snapshot.health / snapshot.maxHealth, 0, 1)
      : 0;
    const fillWidth = BAR_WIDTH * ratio;

    entry.bar.fill.scale.x = Math.max(fillWidth, 0.001);
    entry.bar.fill.position.x = -(BAR_WIDTH - fillWidth) / 2;
  };

  return {
    sync: (snapshots) => {
      const activeIds = new Set(snapshots.map((snapshot) => snapshot.id));

      for (const [id, entry] of entries) {
        if (!activeIds.has(id)) {
          removeEntry(entry);
          entries.delete(id);
        }
      }

      for (const snapshot of snapshots) {
        let entry = entries.get(snapshot.id);

        if (!entry) {
          const visual = registry.create("enemy.orc");
          group.add(visual.object);
          const bar = createBar();
          bar.group.name = `enemy-health-bar-${snapshot.id}`;
          group.add(bar.group);
          entry = { visual, bar };
          entries.set(snapshot.id, entry);
        }

        entry.visual.object.position.set(
          snapshot.position.x,
          0,
          snapshot.position.z,
        );
        entry.visual.object.rotation.y = Math.atan2(
          snapshot.direction.x,
          snapshot.direction.z,
        );
        entry.visual.object.updateMatrixWorld(true);
        updateBar(entry, snapshot, entry.visual.object);
      }
    },
    dispose: () => {
      for (const entry of entries.values()) {
        removeEntry(entry);
      }

      entries.clear();
      group.removeFromParent();
    },
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

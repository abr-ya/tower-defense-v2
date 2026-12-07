import { Group, Scene } from "three";
import type { Tower } from "../game/towerPlacement";
import type { VisualInstance, VisualRegistry } from "./visuals/types";

export interface TowerView {
  add: (tower: Tower) => void;
  remove: (towerId: string) => void;
  clear: () => void;
  dispose: () => void;
}

export function createTowerView(
  scene: Scene,
  registry: VisualRegistry,
): TowerView {
  const group = new Group();
  group.name = "tower-view";
  scene.add(group);
  const entries = new Map<string, VisualInstance>();

  const removeEntry = (towerId: string): void => {
    const entry = entries.get(towerId);

    if (!entry) {
      return;
    }

    entry.dispose();
    entry.object.removeFromParent();
    entries.delete(towerId);
  };

  return {
    add: (tower) => {
      if (entries.has(tower.id)) {
        return;
      }

      const visual = registry.create(tower.definition.visualKey);
      visual.object.position.set(tower.position.x, 0, tower.position.z);
      group.add(visual.object);
      entries.set(tower.id, visual);
    },
    remove: removeEntry,
    clear: () => {
      for (const towerId of [...entries.keys()]) {
        removeEntry(towerId);
      }
    },
    dispose: () => {
      for (const towerId of [...entries.keys()]) {
        removeEntry(towerId);
      }

      scene.remove(group);
    },
  };
}

import type { VisualKey } from "./types";

export type VisualCategory =
  | "road"
  | "pad"
  | "tower"
  | "enemy"
  | "tree"
  | "rock"
  | "prop"
  | "grass";

export interface VisualFootprint {
  category: VisualCategory;
  label: string;
  radius?: number;
  width?: number;
  height: readonly [number, number];
  pivot: "ground" | "base-center";
  forward: "route" | "+Z";
  notes: string;
}

export const VISUAL_FOOTPRINTS: Record<VisualCategory, VisualFootprint> = {
  road: {
    category: "road",
    label: "Road",
    width: 4.2,
    height: [0, 0],
    pivot: "ground",
    forward: "route",
    notes: "Ribbon follows the route center.",
  },
  pad: {
    category: "pad",
    label: "Tower pad",
    radius: 2.4,
    height: [0, 0],
    pivot: "ground",
    forward: "route",
    notes: "Flat placement ring.",
  },
  tower: {
    category: "tower",
    label: "Tower",
    radius: 2.4,
    height: [6, 8],
    pivot: "base-center",
    forward: "+Z",
    notes: "Base radius must not exceed the pad radius.",
  },
  enemy: {
    category: "enemy",
    label: "Enemy",
    width: 1,
    height: [1.8, 2.5],
    pivot: "ground",
    forward: "route",
    notes: "Body width; route progress is gameplay data.",
  },
  tree: {
    category: "tree",
    label: "Tree",
    radius: 2,
    height: [5, 9],
    pivot: "ground",
    forward: "+Z",
    notes: "Canopy radius.",
  },
  rock: {
    category: "rock",
    label: "Rock / boulder",
    radius: 1.2,
    height: [1, 2],
    pivot: "ground",
    forward: "+Z",
    notes: "Base radius.",
  },
  prop: {
    category: "prop",
    label: "Prop",
    radius: 1.2,
    height: [1, 2],
    pivot: "ground",
    forward: "+Z",
    notes: "Generic prop fallback.",
  },
  grass: {
    category: "grass",
    label: "Grass tuft",
    radius: 0.4,
    height: [0, 0.3],
    pivot: "ground",
    forward: "+Z",
    notes: "Decorative ground patch.",
  },
};

const KEY_CATEGORIES: Record<string, VisualCategory> = {
  "prop.tree": "tree",
  "prop.rock": "rock",
};

export function getFootprintForVisualKey(key: VisualKey): VisualFootprint {
  return VISUAL_FOOTPRINTS[KEY_CATEGORIES[key] ?? categoryFromPrefix(key)];
}

function categoryFromPrefix(key: VisualKey): VisualCategory {
  if (key.startsWith("tower.")) {
    return "tower";
  }
  if (key.startsWith("enemy.")) {
    return "enemy";
  }
  if (key.startsWith("prop.")) {
    return "prop";
  }
  if (key === "road") {
    return "road";
  }
  if (key === "pad") {
    return "pad";
  }
  if (key === "grass") {
    return "grass";
  }
  return "prop";
}

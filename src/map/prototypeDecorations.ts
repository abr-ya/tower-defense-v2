import type { DecorationLayer } from "./decorations";
import { PROTOTYPE_MAP } from "./prototypeMap";

export const PROTOTYPE_DECORATIONS: DecorationLayer = {
  mapId: PROTOTYPE_MAP.id,
  anchors: [
    {
      visualKey: "prop.tree",
      position: { x: -34, z: 18 },
      rotationY: 0.4,
      scale: 1,
    },
    {
      visualKey: "prop.tree",
      position: { x: -34, z: -18 },
      rotationY: -0.7,
      scale: 0.9,
    },
    {
      visualKey: "prop.rock",
      position: { x: 34, z: -18 },
      rotationY: 1.2,
      scale: 1.1,
      seed: 7,
    },
  ],
};

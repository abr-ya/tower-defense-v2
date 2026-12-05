import type { DecorationAnchor, DecorationLayer } from "./decorations";
import { PROTOTYPE_MAP } from "./prototypeMap";

const PINES: ReadonlyArray<[number, number]> = [
  [-36, -18],
  [-33, -16],
  [-36, -13],
  [-32, -10],
  [-35, -7],
  [-31, -4],
  [-36, -1],
  [-33, 2],
  [-36, 5],
  [-32, 8],
  [-35, 11],
  [-33, 14],
  [-36, 17],
  [-31, 18],
  [-28, -20],
  [-24, -19],
  [-20, -20],
  [-15, -19],
  [-10, -20],
  [-5, -19],
  [0, -20],
  [5, -19],
  [10, -20],
  [15, -19],
  [20, -20],
  [24, -19],
  [28, -20],
  [30, -18],
];

const ROCKS: ReadonlyArray<[number, number]> = [
  [-38, -4],
  [-34, 20],
  [-13, -21],
  [3, -21],
  [18, -21],
  [33, -22],
  [-29, -20],
];

const pineAnchors: DecorationAnchor[] = PINES.map(([x, z], index) => ({
  visualKey: "prop.tree",
  position: { x, z },
  rotationY: (index * 0.73) % (Math.PI * 2),
  scale: 0.9 + (index % 5) * 0.08,
  seed: index + 1,
}));

const rockAnchors: DecorationAnchor[] = ROCKS.map(([x, z], index) => ({
  visualKey: "prop.rock",
  position: { x, z },
  rotationY: (index * 1.1) % (Math.PI * 2),
  scale: 0.9 + (index % 3) * 0.15,
  seed: index + 101,
}));

const CAMP_ANCHORS: DecorationAnchor[] = [
  {
    visualKey: "prop.tent",
    position: { x: -28, z: 4 },
    rotationY: 0.35,
    scale: 1,
  },
  {
    visualKey: "prop.tent",
    position: { x: -31, z: -2 },
    rotationY: -0.4,
    scale: 0.9,
  },
  {
    visualKey: "prop.fence",
    position: { x: -24, z: 7 },
    rotationY: Math.PI / 2,
    scale: 1,
  },
  {
    visualKey: "prop.fence",
    position: { x: -24, z: 9.5 },
    rotationY: Math.PI / 2,
    scale: 1,
  },
  {
    visualKey: "prop.fence",
    position: { x: -24, z: 12 },
    rotationY: Math.PI / 2,
    scale: 1,
  },
  {
    visualKey: "prop.cart",
    position: { x: -26, z: 8.5 },
    rotationY: 0.7,
    scale: 1,
  },
  {
    visualKey: "prop.lamp",
    position: { x: -22, z: 5 },
    rotationY: 0,
    scale: 1,
  },
  {
    visualKey: "prop.lamp",
    position: { x: -20, z: 12 },
    rotationY: 0,
    scale: 1,
  },
  {
    visualKey: "prop.ruin",
    position: { x: -31, z: 10 },
    rotationY: 0.15,
    scale: 1,
  },
];

export const PROTOTYPE_DECORATIONS: DecorationLayer = {
  mapId: PROTOTYPE_MAP.id,
  anchors: [...pineAnchors, ...rockAnchors, ...CAMP_ANCHORS],
};

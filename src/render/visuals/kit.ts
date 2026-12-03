import { MeshBasicMaterial, MeshStandardMaterial } from "three";

export const PALETTE = {
  ground: 0x6f8f3a,
  groundBase: 0x2f4a35,
  road: 0xd9a45c,
  roadEdge: 0x9a8765,
  pad: 0xb08f5c,
  padRim: 0xc9b79a,
  stone: 0x8a7a66,
  wood: 0x7a4a2c,
  foliage: 0x356338,
  spawn: 0x4fb6d8,
  goal: 0xe0b23f,
  warning: 0xff2bd6,
} as const;

export type PaletteColor = (typeof PALETTE)[keyof typeof PALETTE];

export const MATERIALS = {
  matte: (color: PaletteColor): MeshStandardMaterial =>
    new MeshStandardMaterial({ color, roughness: 1 }),
  flat: (color: PaletteColor): MeshStandardMaterial =>
    new MeshStandardMaterial({ color, roughness: 1, flatShading: true }),
  unlit: (color: PaletteColor): MeshBasicMaterial =>
    new MeshBasicMaterial({ color }),
} as const;

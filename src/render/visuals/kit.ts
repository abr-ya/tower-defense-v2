import { MeshBasicMaterial, MeshStandardMaterial } from "three";

export const PALETTE = {
  ground: 0x6f8f3a,
  grass: 0x8fae3f,
  grassLight: 0xa7c05a,
  grassDark: 0x6f8f3a,
  groundBase: 0x2f4a35,
  cliff: 0x8a7a66,
  cliffDark: 0x6c6152,
  moss: 0x55622f,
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
  water: 0x4fb6d8,
  waterLight: 0x66d6e8,
  waterDeep: 0x2a6fa8,
  foam: 0xe4faff,
  plank: 0xc77b30,
  banner: 0x2f4fa8,
  flame: 0xffa53d,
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

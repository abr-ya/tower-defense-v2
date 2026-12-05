import type { Object3D } from "three";

export type VisualKey = string;

export interface VisualInstance {
  object: Object3D;
  attachments?: Readonly<Record<string, Object3D>>;
  dispose: () => void;
}

export type VisualFactory = () => VisualInstance;

export interface VisualRegistry {
  register: (key: VisualKey, factory: VisualFactory) => void;
  has: (key: VisualKey) => boolean;
  keys: () => VisualKey[];
  create: (key: VisualKey) => VisualInstance;
}

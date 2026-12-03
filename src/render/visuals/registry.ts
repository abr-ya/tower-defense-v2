import type {
  VisualFactory,
  VisualKey,
  VisualRegistry,
} from "./types";

export interface VisualRegistryOptions {
  fallback: VisualFactory;
}

export function createVisualRegistry({
  fallback,
}: VisualRegistryOptions): VisualRegistry {
  const factories = new Map<VisualKey, VisualFactory>();

  return {
    register: (key, factory) => {
      if (factories.has(key)) {
        throw new Error(`Visual key already registered: ${key}`);
      }

      factories.set(key, factory);
    },
    has: (key) => factories.has(key),
    keys: () => [...factories.keys()],
    create: (key) => {
      const factory = factories.get(key) ?? fallback;
      return factory();
    },
  };
}

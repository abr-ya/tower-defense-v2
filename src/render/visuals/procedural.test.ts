import { Mesh, MeshBasicMaterial } from "three";
import { describe, expect, it } from "vitest";
import {
  createStarterVisualRegistry,
  STARTER_VISUAL_KEYS,
} from "./procedural";

describe("createStarterVisualRegistry", () => {
  it("registers the starter keys", () => {
    const registry = createStarterVisualRegistry();

    expect(registry.keys()).toEqual([...STARTER_VISUAL_KEYS]);
  });

  it("creates and disposes every starter visual", () => {
    const registry = createStarterVisualRegistry();

    for (const key of STARTER_VISUAL_KEYS) {
      const instance = registry.create(key);

      expect(instance.object.children.length).toBeGreaterThan(0);
      expect(() => instance.dispose()).not.toThrow();
    }
  });

  it("creates finite geometry for every starter visual", () => {
    const registry = createStarterVisualRegistry();

    for (const key of STARTER_VISUAL_KEYS) {
      const instance = registry.create(key);

      instance.object.traverse((child) => {
        if (!(child instanceof Mesh)) {
          return;
        }

        const position = child.geometry.getAttribute("position");
        expect(position).toBeDefined();

        if (!position) {
          return;
        }

        for (let index = 0; index < position.count; index += 1) {
          expect(Number.isFinite(position.getX(index))).toBe(true);
          expect(Number.isFinite(position.getY(index))).toBe(true);
          expect(Number.isFinite(position.getZ(index))).toBe(true);
        }
      });

      instance.dispose();
    }
  });

  it("creates independent starter instances", () => {
    const registry = createStarterVisualRegistry();
    const first = registry.create("prop.tree");
    const second = registry.create("prop.tree");

    expect(first.object).not.toBe(second.object);

    first.dispose();

    expect(second.object.children.length).toBeGreaterThan(0);
    expect(() => second.dispose()).not.toThrow();
  });

  it("returns a visible marked fallback for an unknown key", () => {
    const registry = createStarterVisualRegistry();
    const fallback = registry.create("prop.unknown");
    const marker = fallback.object.getObjectByName("visual-fallback");

    expect(fallback.object.userData.visualFallback).toBe(true);
    expect(marker).toBeInstanceOf(Mesh);

    const material = (marker as Mesh).material;
    expect(material).toBeInstanceOf(MeshBasicMaterial);
    expect((material as MeshBasicMaterial).color.getHex()).toBe(0xff2bd6);

    fallback.dispose();
  });
});

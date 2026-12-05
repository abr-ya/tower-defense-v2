import { Box3, Mesh, MeshBasicMaterial } from "three";
import { describe, expect, it } from "vitest";
import { getFootprintForVisualKey } from "./footprints";
import { PALETTE } from "./kit";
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

  it("fits starter visuals inside their footprints", () => {
    const registry = createStarterVisualRegistry();

    for (const key of STARTER_VISUAL_KEYS) {
      const instance = registry.create(key);
      const footprint = getFootprintForVisualKey(key);
      const bounds = new Box3().setFromObject(instance.object);

      expect(bounds.min.y).toBeGreaterThanOrEqual(-0.01);
      expect(bounds.max.y).toBeGreaterThanOrEqual(footprint.height[0]);
      expect(bounds.max.y).toBeLessThanOrEqual(footprint.height[1]);

      if (footprint.radius !== undefined) {
        const radius = Math.max(
          Math.abs(bounds.min.x),
          Math.abs(bounds.max.x),
          Math.abs(bounds.min.z),
          Math.abs(bounds.max.z),
        );

        expect(radius).toBeLessThanOrEqual(footprint.radius + 0.01);
      }

      if (footprint.width !== undefined) {
        expect(bounds.max.x - bounds.min.x).toBeLessThanOrEqual(
          footprint.width + 0.01,
        );
      }

      instance.dispose();
    }
  });

  it("exposes the enemy health-bar attachment", () => {
    const registry = createStarterVisualRegistry();
    const enemy = registry.create("enemy.orc");

    expect(enemy.attachments?.healthBar).toBeDefined();

    enemy.dispose();
  });

  it("keeps every starter visual within its category budget", () => {
    const registry = createStarterVisualRegistry();

    for (const key of STARTER_VISUAL_KEYS) {
      const instance = registry.create(key);
      const footprint = getFootprintForVisualKey(key);
      const budget = footprint.category === "tower" || footprint.category === "enemy"
        ? 300
        : 60;
      let triangles = 0;

      instance.object.traverse((child) => {
        if (!(child instanceof Mesh)) {
          return;
        }

        const index = child.geometry.getIndex();
        triangles += index
          ? Math.floor(index.count / 3)
          : Math.floor(
              (child.geometry.getAttribute("position")?.count ?? 0) / 3,
            );
      });

      expect(triangles).toBeLessThanOrEqual(budget);

      instance.dispose();
    }
  });

  it("returns a visible marked fallback for an unknown key", () => {
    const registry = createStarterVisualRegistry();
    const fallback = registry.create("prop.unknown");
    const marker = fallback.object.getObjectByName("visual-fallback");

    expect(fallback.object.userData.visualFallback).toBe(true);
    expect(marker).toBeInstanceOf(Mesh);

    const material = (marker as Mesh).material;
    expect(material).toBeInstanceOf(MeshBasicMaterial);
    expect((material as MeshBasicMaterial).color.getHex()).toBe(PALETTE.warning);

    fallback.dispose();
  });
});

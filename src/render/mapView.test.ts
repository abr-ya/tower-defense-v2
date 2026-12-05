import { Scene } from "three";
import { describe, expect, it } from "vitest";
import { PROTOTYPE_DECORATIONS } from "../map/prototypeDecorations";
import { PROTOTYPE_MAP } from "../map/prototypeMap";
import { buildRibbonGeometry, createMapView } from "./mapView";

describe("buildRibbonGeometry", () => {
  const points = [
    { x: 0, z: 0 },
    { x: 5, z: 0 },
    { x: 5, z: 5 },
  ];

  it("creates two vertices per waypoint", () => {
    const geometry = buildRibbonGeometry(points, 4, 0.02);
    const position = geometry.getAttribute("position");

    expect(position.count).toBe(points.length * 2);
    expect(geometry.getIndex()?.count).toBe((points.length - 1) * 6);

    geometry.dispose();
  });

  it("keeps every coordinate finite at a corner", () => {
    const geometry = buildRibbonGeometry(points, 4, 0.02);
    const position = geometry.getAttribute("position");

    for (let index = 0; index < position.count; index += 1) {
      expect(Number.isFinite(position.getX(index))).toBe(true);
      expect(Number.isFinite(position.getY(index))).toBe(true);
      expect(Number.isFinite(position.getZ(index))).toBe(true);
    }

    geometry.dispose();
  });

  it("survives duplicated waypoints", () => {
    const geometry = buildRibbonGeometry(
      [
        { x: 0, z: 0 },
        { x: 0, z: 0 },
        { x: 5, z: 0 },
      ],
      4,
      0.02,
    );
    const position = geometry.getAttribute("position");

    for (let index = 0; index < position.count; index += 1) {
      expect(Number.isFinite(position.getX(index))).toBe(true);
      expect(Number.isFinite(position.getZ(index))).toBe(true);
    }

    geometry.dispose();
  });
});

describe("createMapView", () => {
  it("adds one map group and removes it on dispose", () => {
    const scene = new Scene();
    const view = createMapView(scene, PROTOTYPE_MAP, PROTOTYPE_DECORATIONS);

    expect(scene.children).toHaveLength(1);
    expect(scene.children[0]?.getObjectByName("terrain-shell")).toBeDefined();
    expect(scene.children[0]?.getObjectByName("water-feature")).toBeDefined();
    expect(scene.children[0]?.getObjectByName("castle-gate")).toBeDefined();
    expect(
      scene.children[0]?.getObjectByName("map-decorations"),
    ).toBeDefined();

    view.dispose();

    expect(scene.children).toHaveLength(0);
  });

  it("exposes one pickable object per pad", () => {
    const scene = new Scene();
    const view = createMapView(scene, PROTOTYPE_MAP, PROTOTYPE_DECORATIONS);

    expect(view.padObjects.size).toBe(PROTOTYPE_MAP.pads.length);

    for (const pad of PROTOTYPE_MAP.pads) {
      const object = view.padObjects.get(pad.id);
      expect(object?.userData.padId).toBe(pad.id);
      expect(object?.children.length).toBeGreaterThan(0);
    }

    view.dispose();
  });

  it("advances the water animation without throwing", () => {
    const scene = new Scene();
    const view = createMapView(scene, PROTOTYPE_MAP, PROTOTYPE_DECORATIONS);

    expect(() => {
      view.update(0.016);
    }).not.toThrow();

    view.dispose();
  });
});

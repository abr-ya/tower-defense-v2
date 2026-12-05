import { Mesh, PerspectiveCamera, Scene } from "three";
import { describe, expect, it, vi } from "vitest";
import type { EnemySnapshot } from "../game/enemies";
import { createEnemyView } from "./enemyView";
import { createStarterVisualRegistry } from "./visuals/procedural";

const SNAPSHOT: EnemySnapshot = {
  id: "enemy-1",
  progress: 3,
  position: { x: 3, z: 0 },
  direction: { x: 1, z: 0 },
  health: 50,
  maxHealth: 100,
};

describe("createEnemyView", () => {
  it("renders an enemy at the snapshot position and facing", () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    camera.position.set(0, 10, 14);
    const view = createEnemyView(
      scene,
      camera,
      createStarterVisualRegistry(),
    );

    view.sync([SNAPSHOT]);

    const root = scene.getObjectByName("enemy-orc");
    const bar = scene.getObjectByName("enemy-health-bar-enemy-1");

    expect(root).toBeDefined();
    expect(root?.position.x).toBeCloseTo(3);
    expect(root?.position.z).toBeCloseTo(0);
    expect(root?.rotation.y).toBeCloseTo(Math.PI / 2);
    expect(bar).toBeDefined();

    view.dispose();
  });

  it("updates the health bar ratio and faces the camera", () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    camera.position.set(0, 10, 14);
    const view = createEnemyView(
      scene,
      camera,
      createStarterVisualRegistry(),
    );

    view.sync([SNAPSHOT]);

    const bar = scene.getObjectByName("enemy-health-bar-enemy-1");
    const fill = bar?.getObjectByName("enemy-health-fill") as Mesh;

    expect(fill.scale.x).toBeCloseTo(0.9);
    expect(bar?.quaternion.angleTo(camera.quaternion)).toBeCloseTo(0);

    view.sync([{ ...SNAPSHOT, health: 25 }]);

    expect(fill.scale.x).toBeCloseTo(0.45);

    view.dispose();
  });

  it("removes and disposes enemies missing from the snapshot", () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    camera.position.set(0, 10, 14);
    const view = createEnemyView(
      scene,
      camera,
      createStarterVisualRegistry(),
    );

    view.sync([SNAPSHOT]);

    const root = scene.getObjectByName("enemy-orc");
    const torso = root?.getObjectByName("enemy-orc-torso") as Mesh;
    const geometrySpy = vi.spyOn(torso.geometry, "dispose");

    view.sync([]);

    expect(scene.getObjectByName("enemy-orc")).toBeUndefined();
    expect(scene.getObjectByName("enemy-health-bar-enemy-1")).toBeUndefined();
    expect(geometrySpy).toHaveBeenCalled();

    view.dispose();
  });

  it("disposes the view group", () => {
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    const view = createEnemyView(
      scene,
      camera,
      createStarterVisualRegistry(),
    );

    view.sync([SNAPSHOT]);
    view.dispose();

    expect(scene.getObjectByName("enemy-view")).toBeUndefined();
  });
});

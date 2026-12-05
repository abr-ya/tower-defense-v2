import { Mesh, Scene } from "three";
import { describe, expect, it } from "vitest";
import type { ProjectileSnapshot } from "../game/towerCombat";
import { createProjectileView } from "./projectileView";

const PROJECTILE: ProjectileSnapshot = {
  id: "projectile-1",
  position: { x: 3, z: 4 },
  targetId: "enemy-1",
};

describe("createProjectileView", () => {
  it("renders a projectile at its position and height", () => {
    const scene = new Scene();
    const view = createProjectileView(scene);
    view.sync([PROJECTILE]);

    const group = scene.getObjectByName("projectile-view");
    const mesh = group?.children[0];

    expect(group?.children).toHaveLength(1);
    expect(mesh?.position.x).toBeCloseTo(3);
    expect(mesh?.position.y).toBeCloseTo(4);
    expect(mesh?.position.z).toBeCloseTo(4);

    view.dispose();
  });

  it("updates a projectile by id instead of duplicating it", () => {
    const scene = new Scene();
    const view = createProjectileView(scene);
    view.sync([PROJECTILE]);
    view.sync([{ ...PROJECTILE, position: { x: 5, z: 6 } }]);

    const group = scene.getObjectByName("projectile-view");
    expect(group?.children).toHaveLength(1);
    expect(group?.children[0]?.position.x).toBeCloseTo(5);

    view.dispose();
  });

  it("removes projectiles missing from a sync", () => {
    const scene = new Scene();
    const view = createProjectileView(scene);
    view.sync([PROJECTILE]);
    view.sync([]);

    const group = scene.getObjectByName("projectile-view");
    expect(group?.children).toHaveLength(0);

    view.dispose();
  });

  it("disposes the view group and shared resources", () => {
    const scene = new Scene();
    const view = createProjectileView(scene);
    view.sync([PROJECTILE]);

    const mesh = scene
      .getObjectByName("projectile-view")
      ?.children[0] as Mesh;
    let disposed = false;
    mesh.geometry.addEventListener("dispose", () => {
      disposed = true;
    });

    view.dispose();

    expect(scene.getObjectByName("projectile-view")).toBeUndefined();
    expect(disposed).toBe(true);
  });
});

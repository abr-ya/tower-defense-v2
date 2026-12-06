import { Scene } from "three";
import { describe, expect, it } from "vitest";
import { ARCHER_TOWER } from "../content/towers";
import { createTowerPlacement } from "../game/towerPlacement";
import { createStarterVisualRegistry } from "./visuals/procedural";
import { createTowerView } from "./towerView";

const pad = {
  id: "p1",
  position: { x: -16, z: -1.5 },
  radius: 2.4,
};

function placeTower() {
  const placement = createTowerPlacement();
  const result = placement.place(pad, ARCHER_TOWER, 100);

  if (!result.ok) {
    throw new Error("Test setup failed to place a tower");
  }

  return result.tower;
}

describe("createTowerView", () => {
  it("adds a tower visual at the tower position", () => {
    const scene = new Scene();
    const view = createTowerView(scene, createStarterVisualRegistry());
    const tower = placeTower();

    view.add(tower);

    const group = scene.getObjectByName("tower-view");
    expect(group?.children).toHaveLength(1);
    expect(group?.children[0]?.position.x).toBe(tower.position.x);
    expect(group?.children[0]?.position.z).toBe(tower.position.z);

    view.dispose();
  });

  it("removes a tower visual by id", () => {
    const scene = new Scene();
    const view = createTowerView(scene, createStarterVisualRegistry());
    const tower = placeTower();

    view.add(tower);
    view.remove(tower.id);

    const group = scene.getObjectByName("tower-view");
    expect(group?.children).toHaveLength(0);

    view.dispose();
  });

  it("clears tower visuals while keeping the view group reusable", () => {
    const scene = new Scene();
    const view = createTowerView(scene, createStarterVisualRegistry());
    const tower = placeTower();
    view.add(tower);

    view.clear();

    const group = scene.getObjectByName("tower-view");
    expect(group?.children).toHaveLength(0);

    view.add(tower);
    expect(group?.children).toHaveLength(1);

    view.dispose();
  });

  it("removes the view group on dispose", () => {
    const scene = new Scene();
    const view = createTowerView(scene, createStarterVisualRegistry());
    view.add(placeTower());

    view.dispose();

    expect(scene.getObjectByName("tower-view")).toBeUndefined();
  });
});

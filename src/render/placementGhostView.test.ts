import { Mesh, Scene, type MeshBasicMaterial, type MeshStandardMaterial } from "three";
import { describe, expect, it } from "vitest";
import { createStarterVisualRegistry } from "./visuals/procedural";
import { PALETTE } from "./visuals/kit";
import { createPlacementGhost } from "./placementGhostView";

function createGhost() {
  const scene = new Scene();
  const ghost = createPlacementGhost(scene, createStarterVisualRegistry());
  return { scene, ghost };
}

describe("createPlacementGhost", () => {
  it("starts hidden", () => {
    const { scene, ghost } = createGhost();

    expect(scene.getObjectByName("placement-ghost")?.visible).toBe(false);

    ghost.dispose();
  });

  it("shows an allowed ghost with a ring at the position", () => {
    const { scene, ghost } = createGhost();
    ghost.update("allowed", { x: 1, z: 2 });

    const group = scene.getObjectByName("placement-ghost");
    const ring = scene.getObjectByName("placement-ghost-ring");

    expect(group?.visible).toBe(true);
    expect(group?.position.x).toBe(1);
    expect(group?.position.z).toBe(2);
    expect(ring?.visible).toBe(true);
    expect((ring as Mesh).material).toBeDefined();
    expect(
      ((ring as Mesh).material as MeshBasicMaterial).color.getHex(),
    ).toBe(PALETTE.grassLight);

    ghost.dispose();
  });

  it("changes the ghost material and ring to the denied style", () => {
    const { scene, ghost } = createGhost();
    ghost.update("denied", { x: 1, z: 2 });

    const ring = scene.getObjectByName("placement-ghost-ring") as Mesh;
    const ringMaterial = ring.material as MeshBasicMaterial;
    const tower = scene.getObjectByName("tower-archer");
    const body = tower?.children.find((child) => child instanceof Mesh) as Mesh;
    const bodyMaterial = body.material as MeshStandardMaterial;

    expect(ringMaterial.color.getHex()).toBe(PALETTE.warning);
    expect(bodyMaterial.color.getHex()).toBe(PALETTE.warning);
    expect(bodyMaterial.transparent).toBe(true);

    ghost.dispose();
  });

  it("shows neutral without a ring", () => {
    const { scene, ghost } = createGhost();
    ghost.update("neutral", { x: 3, z: 4 });

    expect(scene.getObjectByName("placement-ghost")?.visible).toBe(true);
    expect(scene.getObjectByName("placement-ghost-ring")?.visible).toBe(false);

    ghost.dispose();
  });

  it("hides on hidden or a null position", () => {
    const { scene, ghost } = createGhost();
    ghost.update("allowed", { x: 1, z: 2 });
    ghost.update("hidden", null);
    expect(scene.getObjectByName("placement-ghost")?.visible).toBe(false);

    ghost.update("allowed", { x: 1, z: 2 });
    ghost.update("allowed", null);
    expect(scene.getObjectByName("placement-ghost")?.visible).toBe(false);

    ghost.dispose();
  });

  it("removes the ghost and ring on dispose", () => {
    const { scene, ghost } = createGhost();
    ghost.update("allowed", { x: 1, z: 2 });

    ghost.dispose();

    expect(scene.getObjectByName("placement-ghost")).toBeUndefined();
    expect(scene.getObjectByName("placement-ghost-ring")).toBeUndefined();
  });
});

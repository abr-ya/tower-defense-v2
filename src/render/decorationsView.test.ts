import { Box3, InstancedMesh, Matrix4 } from "three";
import { describe, expect, it, vi } from "vitest";
import { PROTOTYPE_DECORATIONS } from "../map/prototypeDecorations";
import { PROTOTYPE_MAP } from "../map/prototypeMap";
import { createCastleGate } from "./castleGate";
import { createDecorationsView } from "./decorationsView";
import { RIVER, distanceToRiver } from "./water";
import { createStarterVisualRegistry } from "./visuals/procedural";

describe("createDecorationsView", () => {
  it("instances pines and rocks and adds the unique camp props", () => {
    const view = createDecorationsView(
      PROTOTYPE_DECORATIONS,
      createStarterVisualRegistry(),
    );
    const pines = view.group.getObjectByName(
      "decorations-pine-trunk",
    ) as InstancedMesh;
    const rocks = view.group.getObjectByName(
      "decorations-rock",
    ) as InstancedMesh;

    expect(pines).toBeInstanceOf(InstancedMesh);
    expect(rocks).toBeInstanceOf(InstancedMesh);
    expect(pines.count).toBe(28);
    expect(rocks.count).toBe(7);
    expect(view.group.children).toHaveLength(13);

    view.dispose();
  });

  it("uses finite instance matrices on the ground", () => {
    const view = createDecorationsView(
      PROTOTYPE_DECORATIONS,
      createStarterVisualRegistry(),
    );
    const meshes = [
      view.group.getObjectByName("decorations-pine-trunk"),
      view.group.getObjectByName("decorations-pine-lower"),
      view.group.getObjectByName("decorations-pine-upper"),
      view.group.getObjectByName("decorations-rock"),
    ] as InstancedMesh[];
    const matrix = new Matrix4();

    for (const mesh of meshes) {
      for (let index = 0; index < mesh.count; index += 1) {
        mesh.getMatrixAt(index, matrix);

        for (const value of matrix.elements) {
          expect(Number.isFinite(value)).toBe(true);
        }

        expect(matrix.elements[13]).toBeCloseTo(0);
      }
    }

    view.dispose();
  });

  it("keeps anchors out of the river and castle gate", () => {
    const gate = createCastleGate(PROTOTYPE_MAP);
    gate.group.updateMatrixWorld(true);
    const gateBounds = new Box3().setFromObject(gate.group);

    for (const anchor of PROTOTYPE_DECORATIONS.anchors) {
      const { x, z } = anchor.position;

      expect(distanceToRiver({ x, z })).toBeGreaterThan(RIVER.width / 2 + 1.2);
      expect(
        x > gateBounds.min.x &&
          x < gateBounds.max.x &&
          z > gateBounds.min.z &&
          z < gateBounds.max.z,
      ).toBe(false);
    }

    gate.dispose();
  });

  it("disposes instanced resources", () => {
    const view = createDecorationsView(
      PROTOTYPE_DECORATIONS,
      createStarterVisualRegistry(),
    );
    const pines = view.group.getObjectByName(
      "decorations-pine-trunk",
    ) as InstancedMesh;
    const geometrySpy = vi.spyOn(pines.geometry, "dispose");

    view.dispose();

    expect(geometrySpy).toHaveBeenCalled();
  });
});

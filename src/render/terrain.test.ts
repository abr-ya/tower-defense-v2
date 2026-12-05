import { Box3, InstancedMesh, Matrix4, Mesh } from "three";
import { describe, expect, it, vi } from "vitest";
import { PROTOTYPE_MAP } from "../map/prototypeMap";
import { createIslandOutline, createTerrainShell } from "./terrain";

describe("createTerrainShell", () => {
  it("creates the island shell and terrain detail", () => {
    const terrain = createTerrainShell(PROTOTYPE_MAP);

    expect(
      terrain.group.getObjectByName("terrain-top-main"),
    ).toBeInstanceOf(Mesh);
    expect(
      terrain.group.getObjectByName("terrain-top-bank"),
    ).toBeInstanceOf(Mesh);
    expect(
      terrain.group.getObjectByName("terrain-cliff-upper"),
    ).toBeInstanceOf(Mesh);
    expect(
      terrain.group.getObjectByName("terrain-cliff-lower"),
    ).toBeInstanceOf(Mesh);
    expect(
      terrain.group.getObjectByName("terrain-bank-walls"),
    ).toBeInstanceOf(Mesh);
    expect(
      terrain.group.getObjectByName("terrain-patch-0"),
    ).toBeInstanceOf(Mesh);
    expect(
      terrain.group.getObjectByName("terrain-terrace-0"),
    ).toBeInstanceOf(Mesh);
    expect(
      terrain.group.getObjectByName("terrain-cliff-rocks"),
    ).toBeInstanceOf(InstancedMesh);

    terrain.dispose();
  });

  it("keeps the meadow tops flat at ground level", () => {
    const terrain = createTerrainShell(PROTOTYPE_MAP);
    const tops = [
      terrain.group.getObjectByName("terrain-top-main") as Mesh,
      terrain.group.getObjectByName("terrain-top-bank") as Mesh,
    ];

    for (const top of tops) {
      const bounds = new Box3().setFromObject(top);

      expect(bounds.min.y).toBeCloseTo(0);
      expect(bounds.max.y).toBeCloseTo(0);
    }

    terrain.dispose();
  });

  it("uses finite instanced rock matrices", () => {
    const terrain = createTerrainShell(PROTOTYPE_MAP);
    const rocks = terrain.group.getObjectByName(
      "terrain-cliff-rocks",
    ) as InstancedMesh;
    const matrix = new Matrix4();

    expect(rocks.count).toBeGreaterThan(0);

    for (let index = 0; index < rocks.count; index += 1) {
      rocks.getMatrixAt(index, matrix);

      for (const value of matrix.elements) {
        expect(Number.isFinite(value)).toBe(true);
      }
    }

    terrain.dispose();
  });

  it("disposes terrain resources", () => {
    const terrain = createTerrainShell(PROTOTYPE_MAP);
    const top = terrain.group.getObjectByName("terrain-top-main") as Mesh;
    const geometrySpy = vi.spyOn(top.geometry, "dispose");

    terrain.dispose();

    expect(geometrySpy).toHaveBeenCalled();
  });

  it("keeps the island outline finite", () => {
    const outline = createIslandOutline(PROTOTYPE_MAP);

    expect(outline.length).toBeGreaterThanOrEqual(8);

    for (const point of outline) {
      expect(Number.isFinite(point.x)).toBe(true);
      expect(Number.isFinite(point.z)).toBe(true);
    }
  });
});

import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three";
import { describe, expect, it } from "vitest";
import { findPadId } from "./padPicker";

describe("findPadId", () => {
  it("finds the pad id on the object itself", () => {
    const pad = new Group();
    pad.userData.padId = "p1";

    expect(findPadId(pad)).toBe("p1");
  });

  it("walks up from a child mesh to the pad group", () => {
    const pad = new Group();
    pad.userData.padId = "p3";
    const geometry = new BoxGeometry(1, 1, 1);
    const material = new MeshBasicMaterial();
    const mesh = new Mesh(geometry, material);
    pad.add(mesh);

    expect(findPadId(mesh)).toBe("p3");

    geometry.dispose();
    material.dispose();
  });

  it("returns null when no ancestor has a pad id", () => {
    const root = new Group();
    const child = new Group();
    root.add(child);

    expect(findPadId(child)).toBeNull();
    expect(findPadId(null)).toBeNull();
  });
});

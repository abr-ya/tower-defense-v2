import { MeshBasicMaterial, MeshStandardMaterial } from "three";
import { describe, expect, it } from "vitest";
import { MATERIALS, PALETTE } from "./kit";

describe("visual kit", () => {
  it("exposes the shared palette colors", () => {
    expect(PALETTE.ground).toBe(0x6f8f3a);
    expect(PALETTE.warning).toBe(0xff2bd6);
  });

  it("creates a matte material", () => {
    const material = MATERIALS.matte(PALETTE.stone);

    expect(material).toBeInstanceOf(MeshStandardMaterial);
    expect(material.color.getHex()).toBe(PALETTE.stone);
    expect(material.roughness).toBe(1);
    expect(material.flatShading).toBe(false);

    material.dispose();
  });

  it("creates a flat-shaded material", () => {
    const material = MATERIALS.flat(PALETTE.foliage);

    expect(material).toBeInstanceOf(MeshStandardMaterial);
    expect(material.color.getHex()).toBe(PALETTE.foliage);
    expect(material.flatShading).toBe(true);

    material.dispose();
  });

  it("creates an unlit material", () => {
    const material = MATERIALS.unlit(PALETTE.warning);

    expect(material).toBeInstanceOf(MeshBasicMaterial);
    expect(material.color.getHex()).toBe(PALETTE.warning);

    material.dispose();
  });
});

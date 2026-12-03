import { describe, expect, it } from "vitest";
import { STARTER_VISUAL_KEYS } from "../render/visuals/procedural";
import { validateDecorationLayer } from "./decorations";
import { PROTOTYPE_DECORATIONS } from "./prototypeDecorations";
import { PROTOTYPE_MAP } from "./prototypeMap";

const STARTER_KEYS = new Set<string>(STARTER_VISUAL_KEYS);

describe("PROTOTYPE_DECORATIONS", () => {
  it("binds to the prototype map", () => {
    expect(PROTOTYPE_DECORATIONS.mapId).toBe(PROTOTYPE_MAP.id);
  });

  it("contains two trees and one rock", () => {
    const keys = PROTOTYPE_DECORATIONS.anchors.map((anchor) => anchor.visualKey);

    expect(keys.filter((key) => key === "prop.tree")).toHaveLength(2);
    expect(keys.filter((key) => key === "prop.rock")).toHaveLength(1);
  });

  it("passes validation against the starter visuals", () => {
    expect(
      validateDecorationLayer(PROTOTYPE_DECORATIONS, {
        map: PROTOTYPE_MAP,
        knownVisualKeys: STARTER_KEYS,
      }),
    ).toEqual([]);
  });
});

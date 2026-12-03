import { describe, expect, it } from "vitest";
import type { DecorationAnchor, DecorationLayer } from "./decorations";
import { validateDecorationLayer } from "./decorations";
import { PROTOTYPE_MAP } from "./prototypeMap";

const KNOWN_KEYS = new Set<string>(["prop.tree", "prop.rock"]);

function createLayer(
  anchors: readonly DecorationAnchor[] = [],
): DecorationLayer {
  return { mapId: PROTOTYPE_MAP.id, anchors };
}

function validate(anchors: readonly DecorationAnchor[]) {
  return validateDecorationLayer(createLayer(anchors), {
    map: PROTOTYPE_MAP,
    knownVisualKeys: KNOWN_KEYS,
  });
}

describe("validateDecorationLayer", () => {
  it("accepts a valid layer", () => {
    expect(
      validate([
        {
          visualKey: "prop.tree",
          position: { x: 0, z: 0 },
          rotationY: 0.5,
          scale: 1.2,
          seed: 3,
        },
      ]),
    ).toEqual([]);
  });

  it("reports unknown and empty visual keys", () => {
    const issues = validate([
      { visualKey: "prop.unknown", position: { x: 0, z: 0 } },
      { visualKey: "", position: { x: 1, z: 1 } },
    ]);

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: "anchors[0].visualKey",
          message: expect.stringContaining("Unknown visual key"),
        }),
        expect.objectContaining({
          path: "anchors[1].visualKey",
          message: expect.stringContaining("required"),
        }),
      ]),
    );
  });

  it("reports a map id mismatch", () => {
    const issues = validateDecorationLayer(
      { mapId: "other-map", anchors: [] },
      { map: PROTOTYPE_MAP, knownVisualKeys: KNOWN_KEYS },
    );

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: "mapId",
          message: expect.stringContaining("Expected map id"),
        }),
      ]),
    );
  });

  it("reports positions outside the map bounds", () => {
    const issues = validate([
      { visualKey: "prop.tree", position: { x: 100, z: 0 } },
    ]);

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: "anchors[0].position",
          message: expect.stringContaining("outside map bounds"),
        }),
      ]),
    );
  });

  it("reports every invalid transform and scale", () => {
    const issues = validate([
      {
        visualKey: "prop.tree",
        position: { x: Number.NaN, z: 0 },
        rotationY: Number.POSITIVE_INFINITY,
        scale: 0,
        seed: Number.NaN,
      },
    ]);
    const paths = issues.map((issue) => issue.path);

    expect(paths).toEqual(
      expect.arrayContaining([
        "anchors[0].position",
        "anchors[0].rotationY",
        "anchors[0].scale",
        "anchors[0].seed",
      ]),
    );
  });
});

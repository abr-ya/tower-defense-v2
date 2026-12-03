import { describe, expect, it } from "vitest";
import { getFootprintForVisualKey, VISUAL_FOOTPRINTS } from "./footprints";

const CATEGORIES = [
  "enemy",
  "grass",
  "pad",
  "prop",
  "road",
  "rock",
  "tower",
  "tree",
] as const;

describe("visual footprints", () => {
  it("defines every category", () => {
    expect(Object.keys(VISUAL_FOOTPRINTS).sort()).toEqual([...CATEGORIES]);
  });

  it("resolves known and prefixed keys", () => {
    expect(getFootprintForVisualKey("prop.tree").category).toBe("tree");
    expect(getFootprintForVisualKey("prop.rock").category).toBe("rock");
    expect(getFootprintForVisualKey("tower.archer").category).toBe("tower");
    expect(getFootprintForVisualKey("enemy.orc").category).toBe("enemy");
    expect(getFootprintForVisualKey("prop.tent").category).toBe("prop");
    expect(getFootprintForVisualKey("road").category).toBe("road");
    expect(getFootprintForVisualKey("pad").category).toBe("pad");
    expect(getFootprintForVisualKey("grass").category).toBe("grass");
  });

  it("defines finite ranges and a positive footprint", () => {
    for (const footprint of Object.values(VISUAL_FOOTPRINTS)) {
      expect(footprint.height[0]).toBeLessThanOrEqual(footprint.height[1]);
      expect(footprint.radius ?? footprint.width ?? 0).toBeGreaterThan(0);
    }
  });
});

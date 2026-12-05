import { Box3 } from "three";
import { describe, expect, it } from "vitest";
import { createArcherTowerVisual } from "./towers";

describe("createArcherTowerVisual", () => {
  it("builds a watchtower that fits the tower footprint", () => {
    const visual = createArcherTowerVisual();
    const box = new Box3().setFromObject(visual.object);
    const height = box.max.y - box.min.y;

    expect(visual.object.name).toBe("tower-archer");
    expect(height).toBeGreaterThanOrEqual(5);
    expect(height).toBeLessThanOrEqual(8);
    expect(box.min.y).toBeGreaterThanOrEqual(-0.01);

    visual.dispose();
  });

  it("provides a muzzle attachment for later combat", () => {
    const visual = createArcherTowerVisual();

    expect(visual.attachments?.muzzle).toBeDefined();
    expect(visual.attachments?.muzzle?.name).toBe("tower-archer-muzzle");

    visual.dispose();
  });
});

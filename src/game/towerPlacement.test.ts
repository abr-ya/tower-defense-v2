import { describe, expect, it } from "vitest";
import { ARCHER_TOWER } from "../content/towers";
import type { TowerPad } from "../map/types";
import { createTowerPlacement } from "./towerPlacement";

const PAD_A: TowerPad = {
  id: "p1",
  position: { x: -16, z: -1.5 },
  radius: 2.4,
};

const PAD_B: TowerPad = {
  id: "p3",
  position: { x: 17, z: -11.5 },
  radius: 2.4,
};

describe("ARCHER_TOWER", () => {
  it("defines positive placement and combat values", () => {
    expect(ARCHER_TOWER.cost).toBeGreaterThan(0);
    expect(ARCHER_TOWER.range).toBeGreaterThan(0);
    expect(ARCHER_TOWER.fireInterval).toBeGreaterThan(0);
    expect(ARCHER_TOWER.damage).toBeGreaterThan(0);
    expect(ARCHER_TOWER.projectileSpeed).toBeGreaterThan(0);
    expect(ARCHER_TOWER.visualKey).toBe("tower.archer");
  });
});

describe("createTowerPlacement", () => {
  it("places a tower on an empty pad and reports its cost", () => {
    const placement = createTowerPlacement();
    const result = placement.place(PAD_A, ARCHER_TOWER, 100);

    expect(result.ok).toBe(true);

    if (!result.ok) {
      return;
    }

    expect(result.cost).toBe(ARCHER_TOWER.cost);
    expect(result.tower.padId).toBe(PAD_A.id);
    expect(result.tower.position).toEqual(PAD_A.position);
    expect(result.tower.definition).toBe(ARCHER_TOWER);
    expect(placement.getTowers()).toEqual([result.tower]);
  });

  it("rejects an occupied pad before the money check", () => {
    const placement = createTowerPlacement();
    placement.place(PAD_A, ARCHER_TOWER, 100);

    const result = placement.place(PAD_A, ARCHER_TOWER, 0);

    expect(result).toEqual({ ok: false, reason: "occupied" });
    expect(placement.getTowers()).toHaveLength(1);
  });

  it("rejects insufficient funds", () => {
    const placement = createTowerPlacement();
    const result = placement.place(PAD_A, ARCHER_TOWER, ARCHER_TOWER.cost - 1);

    expect(result).toEqual({ ok: false, reason: "insufficient-funds" });
    expect(placement.getTowers()).toHaveLength(0);
  });

  it("rejects a non-finite money value", () => {
    const placement = createTowerPlacement();

    expect(placement.place(PAD_A, ARCHER_TOWER, Number.NaN)).toEqual({
      ok: false,
      reason: "insufficient-funds",
    });
  });

  it("assigns unique tower identifiers", () => {
    const placement = createTowerPlacement();
    const first = placement.place(PAD_A, ARCHER_TOWER, 100);
    const second = placement.place(PAD_B, ARCHER_TOWER, 100);

    expect(first.ok && second.ok).toBe(true);

    if (!first.ok || !second.ok) {
      return;
    }

    expect(first.tower.id).not.toBe(second.tower.id);
  });

  it("detects occupancy from the owned tower list", () => {
    const placement = createTowerPlacement();
    placement.place(PAD_A, ARCHER_TOWER, 100);
    placement.place(PAD_B, ARCHER_TOWER, 100);

    expect(placement.getTowers()).toHaveLength(2);
    expect(placement.place(PAD_B, ARCHER_TOWER, 100)).toEqual({
      ok: false,
      reason: "occupied",
    });
  });

  it("clears towers and ids on reset", () => {
    const placement = createTowerPlacement();
    placement.place(PAD_A, ARCHER_TOWER, 100);
    placement.reset();

    expect(placement.getTowers()).toHaveLength(0);

    const result = placement.place(PAD_B, ARCHER_TOWER, 100);

    expect(result.ok).toBe(true);

    if (result.ok) {
      expect(result.tower.id).toBe("tower-1");
    }
  });
});

describe("TowerPlacement.canPlace", () => {
  it("returns null for an empty affordable pad without adding a tower", () => {
    const placement = createTowerPlacement();

    expect(placement.canPlace(PAD_A, ARCHER_TOWER, 100)).toBeNull();
    expect(placement.getTowers()).toHaveLength(0);
  });

  it("reports an occupied pad", () => {
    const placement = createTowerPlacement();
    placement.place(PAD_A, ARCHER_TOWER, 100);

    expect(placement.canPlace(PAD_A, ARCHER_TOWER, 100)).toBe("occupied");
    expect(placement.getTowers()).toHaveLength(1);
  });

  it("reports insufficient funds", () => {
    const placement = createTowerPlacement();

    expect(
      placement.canPlace(PAD_A, ARCHER_TOWER, ARCHER_TOWER.cost - 1),
    ).toBe("insufficient-funds");
    expect(placement.getTowers()).toHaveLength(0);
  });

  it("does not mutate money or towers while checking", () => {
    const placement = createTowerPlacement();

    placement.canPlace(PAD_A, ARCHER_TOWER, 100);

    expect(placement.getTowers()).toHaveLength(0);
    expect(placement.place(PAD_A, ARCHER_TOWER, 100)).toMatchObject({
      ok: true,
      cost: ARCHER_TOWER.cost,
    });
  });
});

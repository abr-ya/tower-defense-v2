import { describe, expect, it } from "vitest";
import { MVP_WAVE_COUNT } from "../content/waves";
import { isDefeated, isFinalWave } from "./matchOutcome";

describe("isFinalWave", () => {
  it("uses the MVP wave count by default", () => {
    expect(isFinalWave(MVP_WAVE_COUNT - 1)).toBe(false);
    expect(isFinalWave(MVP_WAVE_COUNT)).toBe(true);
    expect(isFinalWave(MVP_WAVE_COUNT + 1)).toBe(true);
  });

  it("accepts a custom total", () => {
    expect(isFinalWave(2, 2)).toBe(true);
    expect(isFinalWave(1, 2)).toBe(false);
  });
});

describe("isDefeated", () => {
  it("treats zero or negative lives as defeat", () => {
    expect(isDefeated(0)).toBe(true);
    expect(isDefeated(-1)).toBe(true);
  });

  it("keeps positive lives alive", () => {
    expect(isDefeated(1)).toBe(false);
  });
});

import { describe, expect, it, vi } from "vitest";
import {
  createDevelopmentControlEntries,
  formatBuildLabel,
  formatMuteLabel,
} from "./hud";

describe("formatBuildLabel", () => {
  it("shows the archer cost", () => {
    expect(formatBuildLabel(50)).toBe("Build archer · 50g");
  });
});

describe("formatMuteLabel", () => {
  it("reflects the mute state", () => {
    expect(formatMuteLabel(false)).toBe("Mute");
    expect(formatMuteLabel(true)).toBe("Unmute");
  });
});

describe("createDevelopmentControlEntries", () => {
  it("returns no entries when development controls are disabled", () => {
    expect(createDevelopmentControlEntries()).toEqual([]);
  });

  it("wires all three development callbacks with readable labels", () => {
    const onSpawnEnemy = vi.fn();
    const onSpawnPair = vi.fn();
    const onDamage = vi.fn();
    const entries = createDevelopmentControlEntries({
      onSpawnEnemy,
      onSpawnPair,
      onDamage,
    });

    expect(entries.map((entry) => entry.label)).toEqual([
      "Spawn 1",
      "Spawn 2",
      "Damage 25",
    ]);

    for (const entry of entries) {
      entry.handler();
    }

    expect(onSpawnEnemy).toHaveBeenCalledOnce();
    expect(onSpawnPair).toHaveBeenCalledOnce();
    expect(onDamage).toHaveBeenCalledOnce();
  });
});

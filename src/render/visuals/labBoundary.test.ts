import { describe, expect, it } from "vitest";

const labModules = import.meta.glob("../lab.ts", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const labSource = Object.values(labModules)[0] ?? "";

describe("visual lab boundary", () => {
  it("loads the lab source", () => {
    expect(labSource.length).toBeGreaterThan(0);
  });

  it("does not import game, map, or UI modules", () => {
    expect(labSource).not.toMatch(
      /from\s+["']\.\.\/(?:game|map|ui)(?:\/|["'])/,
    );
  });
});

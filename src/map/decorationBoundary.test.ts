import { describe, expect, it } from "vitest";

const modules = import.meta.glob(
  ["./decorations.ts", "./prototypeDecorations.ts"],
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
) as Record<string, string>;

const sources = Object.entries(modules);

describe("decoration data boundary", () => {
  it("loads both decoration modules", () => {
    expect(sources).toHaveLength(2);
  });

  it("does not import three", () => {
    const offenders = sources
      .filter(([, source]) => /from\s+["']three["']/.test(source))
      .map(([path]) => path);

    expect(offenders).toEqual([]);
  });
});

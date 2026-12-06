import { describe, expect, it } from "vitest";
import { getMatchOverlayCopy } from "./matchOverlay";

describe("getMatchOverlayCopy", () => {
  it("returns victory copy", () => {
    expect(getMatchOverlayCopy("victory")).toEqual({
      title: "Victory",
      message: "The castle stands.",
    });
  });

  it("returns defeat copy", () => {
    expect(getMatchOverlayCopy("defeat")).toEqual({
      title: "Defeat",
      message: "The castle has fallen.",
    });
  });
});

import { describe, expect, it } from "vitest";
import { getViewportMetrics } from "./viewportMetrics";

describe("getViewportMetrics", () => {
  it("returns the viewport size and a standard pixel ratio", () => {
    expect(getViewportMetrics(1280, 720, 1)).toEqual({
      width: 1280,
      height: 720,
      pixelRatio: 1,
    });
  });

  it("caps a high-DPI pixel ratio at 2", () => {
    expect(getViewportMetrics(1280, 720, 3).pixelRatio).toBe(2);
  });

  it("falls back to a usable size for zero height", () => {
    expect(getViewportMetrics(1280, 0, 2)).toEqual({
      width: 1280,
      height: 1,
      pixelRatio: 2,
    });
  });

  it("falls back to a pixel ratio of 1 for invalid values", () => {
    expect(getViewportMetrics(1280, 720, Number.NaN).pixelRatio).toBe(1);
  });
});

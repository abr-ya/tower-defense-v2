const MAX_PIXEL_RATIO = 2;

export interface ViewportMetrics {
  width: number;
  height: number;
  pixelRatio: number;
}

export function getViewportMetrics(
  width: number,
  height: number,
  devicePixelRatio: number,
): ViewportMetrics {
  return {
    width: Math.max(1, Math.floor(width)),
    height: Math.max(1, Math.floor(height)),
    pixelRatio: clampPixelRatio(devicePixelRatio),
  };
}

function clampPixelRatio(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 1;
  }

  return Math.min(value, MAX_PIXEL_RATIO);
}

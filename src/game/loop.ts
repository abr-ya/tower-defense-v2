/**
 * Frame-driven game loop.
 *
 * The loop is an adapter: it owns frame scheduling and time measurement, then
 * forwards a clamped delta to the simulation update and asks the renderer to
 * draw. It knows nothing about map, combat, or scene contents.
 */

/**
 * Largest simulation step passed to `update`. Longer real-time gaps, such as a
 * resumed background tab, are clamped so gameplay cannot jump forward.
 */
export const MAX_DELTA_SECONDS = 0.1;

export type FrameCallback = (timestampMilliseconds: number) => void;

export interface GameLoopOptions {
  update: (deltaSeconds: number) => void;
  render: () => void;
  requestFrame?: (callback: FrameCallback) => number;
  cancelFrame?: (handle: number) => void;
  now?: () => number;
}

export interface GameLoop {
  start: () => void;
  stop: () => void;
  dispose: () => void;
}

export function createGameLoop(options: GameLoopOptions): GameLoop {
  const requestFrame = options.requestFrame ?? defaultRequestFrame;
  const cancelFrame = options.cancelFrame ?? defaultCancelFrame;
  const now = options.now ?? defaultNow;

  let frameHandle: number | null = null;
  let running = false;
  let lastTimeMilliseconds: number | null = null;

  const tick: FrameCallback = () => {
    frameHandle = null;

    if (!running) {
      return;
    }

    const timeMilliseconds = now();
    const deltaSeconds =
      lastTimeMilliseconds === null
        ? 0
        : clampDelta(timeMilliseconds - lastTimeMilliseconds);
    lastTimeMilliseconds = timeMilliseconds;

    options.update(deltaSeconds);

    if (running) {
      options.render();
    }

    if (running) {
      frameHandle = requestFrame(tick);
    }
  };

  const start = (): void => {
    if (running) {
      return;
    }

    running = true;
    lastTimeMilliseconds = null;
    frameHandle = requestFrame(tick);
  };

  const stop = (): void => {
    running = false;
    lastTimeMilliseconds = null;

    if (frameHandle !== null) {
      cancelFrame(frameHandle);
      frameHandle = null;
    }
  };

  return {
    start,
    stop,
    dispose: stop,
  };
}

function clampDelta(elapsedMilliseconds: number): number {
  if (!Number.isFinite(elapsedMilliseconds) || elapsedMilliseconds <= 0) {
    return 0;
  }

  return Math.min(elapsedMilliseconds / 1000, MAX_DELTA_SECONDS);
}

function defaultRequestFrame(callback: FrameCallback): number {
  if (typeof globalThis.requestAnimationFrame !== "function") {
    throw new Error(
      "requestAnimationFrame is unavailable; pass a requestFrame option",
    );
  }

  return globalThis.requestAnimationFrame((timestamp) => {
    callback(timestamp);
  });
}

function defaultCancelFrame(handle: number): void {
  if (typeof globalThis.cancelAnimationFrame === "function") {
    globalThis.cancelAnimationFrame(handle);
  }
}

function defaultNow(): number {
  if (typeof globalThis.performance?.now === "function") {
    return globalThis.performance.now();
  }

  return Date.now();
}

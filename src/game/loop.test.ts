import { describe, expect, it } from "vitest";
import {
  createGameLoop,
  MAX_DELTA_SECONDS,
  type FrameCallback,
} from "./loop";

interface LoopHarness {
  loop: ReturnType<typeof createGameLoop>;
  pending: Map<number, FrameCallback>;
  cancelledHandles: number[];
  updates: number[];
  events: string[];
  renderCount: () => number;
  setNow: (milliseconds: number) => void;
  deliverFrame: () => void;
  advanceTo: (milliseconds: number) => void;
}

function createHarness(): LoopHarness {
  let currentTime = 0;
  let nextHandle = 1;
  const pending = new Map<number, FrameCallback>();
  const cancelledHandles: number[] = [];
  const updates: number[] = [];
  const events: string[] = [];
  let renders = 0;

  const loop = createGameLoop({
    update: (deltaSeconds) => {
      updates.push(deltaSeconds);
      events.push("update");
    },
    render: () => {
      renders += 1;
      events.push("render");
    },
    requestFrame: (callback) => {
      const handle = nextHandle;
      nextHandle += 1;
      pending.set(handle, callback);
      return handle;
    },
    cancelFrame: (handle) => {
      cancelledHandles.push(handle);
      pending.delete(handle);
    },
    now: () => currentTime,
  });

  const deliverFrame = (): void => {
    for (const [handle, callback] of [...pending]) {
      pending.delete(handle);
      callback(currentTime);
    }
  };

  return {
    loop,
    pending,
    cancelledHandles,
    updates,
    events,
    renderCount: () => renders,
    setNow: (milliseconds) => {
      currentTime = milliseconds;
    },
    deliverFrame,
    advanceTo: (milliseconds) => {
      currentTime = milliseconds;
      deliverFrame();
    },
  };
}

describe("createGameLoop", () => {
  it("updates before rendering each frame", () => {
    const harness = createHarness();

    harness.loop.start();
    harness.advanceTo(16);

    expect(harness.events).toEqual(["update", "render"]);
  });

  it("uses a zero delta for the first frame", () => {
    const harness = createHarness();
    harness.setNow(5000);

    harness.loop.start();
    harness.deliverFrame();

    expect(harness.updates).toEqual([0]);
  });

  it("clamps a long frame to the maximum step", () => {
    const harness = createHarness();

    harness.loop.start();
    harness.advanceTo(16);
    harness.advanceTo(10_016);

    expect(harness.updates.at(-1)).toBe(MAX_DELTA_SECONDS);
  });

  it("accumulates the same delta at different frame rates", () => {
    const totalMilliseconds = 1000;

    const accumulate = (intervalMilliseconds: number): number => {
      const harness = createHarness();
      harness.loop.start();

      for (
        let time = 0;
        time <= totalMilliseconds;
        time += intervalMilliseconds
      ) {
        harness.advanceTo(time);
      }

      return harness.updates.reduce((total, delta) => total + delta, 0);
    };

    const sixtyFrames = accumulate(50);
    const oneHundredTwentyFrames = accumulate(25);

    expect(sixtyFrames).toBeCloseTo(1, 10);
    expect(oneHundredTwentyFrames).toBeCloseTo(1, 10);
  });

  it("keeps a single pending frame when start is called twice", () => {
    const harness = createHarness();

    harness.loop.start();
    harness.loop.start();

    expect(harness.pending.size).toBe(1);
    expect(harness.cancelledHandles).toEqual([]);
  });

  it("stops updates and cancels the pending frame", () => {
    const harness = createHarness();

    harness.loop.start();
    harness.advanceTo(16);
    const updatesBeforeStop = harness.updates.length;
    const rendersBeforeStop = harness.renderCount();
    const pendingHandle = [...harness.pending.keys()].at(0);

    harness.loop.stop();

    expect(harness.pending.size).toBe(0);
    expect(harness.cancelledHandles).toEqual([pendingHandle]);

    harness.advanceTo(32);

    expect(harness.updates.length).toBe(updatesBeforeStop);
    expect(harness.renderCount()).toBe(rendersBeforeStop);
  });

  it("ignores a frame delivered after stop", () => {
    const harness = createHarness();

    harness.loop.start();
    const pendingCallback = [...harness.pending.values()].at(0);

    harness.loop.stop();
    harness.setNow(500);
    pendingCallback?.(500);

    expect(harness.updates).toEqual([]);
    expect(harness.renderCount()).toBe(0);
  });

  it("cancels the pending frame on dispose", () => {
    const harness = createHarness();

    harness.loop.start();
    const pendingHandle = [...harness.pending.keys()].at(0);

    harness.loop.dispose();

    expect(harness.pending.size).toBe(0);
    expect(harness.cancelledHandles).toEqual([pendingHandle]);
  });

  it("does not render when update stops the loop", () => {
    let renders = 0;
    const scheduler: { pending: FrameCallback | null } = { pending: null };

    const loop = createGameLoop({
      update: () => {
        loop.stop();
      },
      render: () => {
        renders += 1;
      },
      requestFrame: (callback) => {
        scheduler.pending = callback;
        return 1;
      },
      cancelFrame: () => {
        scheduler.pending = null;
      },
      now: () => 0,
    });

    loop.start();
    scheduler.pending?.(0);

    expect(renders).toBe(0);
  });
});

import { describe, expect, it, vi } from "vitest";
import { createAudioManager } from "./audioManager";

class FakeParam {
  value = 1;
  setValueAtTime = vi.fn();
  linearRampToValueAtTime = vi.fn();
  exponentialRampToValueAtTime = vi.fn();
}

class FakeNode {
  connect = vi.fn();
  disconnect = vi.fn();
}

class FakeGain extends FakeNode {
  gain = new FakeParam();
}

class FakeOscillator extends FakeNode {
  type: OscillatorType = "sine";
  frequency = new FakeParam();
  start = vi.fn();
  stop = vi.fn();
}

class FakeContext {
  state: AudioContextState = "suspended";
  currentTime = 1;
  destination = new FakeNode();
  createGain = vi.fn(() => new FakeGain());
  createOscillator = vi.fn(() => new FakeOscillator());
  resume = vi.fn(async () => {
    this.state = "running";
  });
  close = vi.fn(async () => {});
}

function createFakeContext(): FakeContext {
  return new FakeContext();
}

function asContext(context: FakeContext): AudioContext {
  return context as unknown as AudioContext;
}

describe("createAudioManager", () => {
  it("does not create a context or play before unlock", () => {
    const context = createFakeContext();
    const factory = vi.fn(() => asContext(context));
    const manager = createAudioManager({ contextFactory: factory });

    manager.play("shoot");

    expect(factory).not.toHaveBeenCalled();
    expect(context.createOscillator).not.toHaveBeenCalled();
  });

  it("unlocks once and plays a procedural cue", async () => {
    const context = createFakeContext();
    const factory = vi.fn(() => asContext(context));
    const manager = createAudioManager({ contextFactory: factory });

    await manager.unlock();
    await manager.unlock();

    expect(factory).toHaveBeenCalledOnce();
    expect(context.resume).toHaveBeenCalledOnce();
    expect(context.state).toBe("running");

    manager.play("shoot");

    expect(context.createOscillator).toHaveBeenCalledOnce();
    const oscillator = context.createOscillator.mock.results[0]
      ?.value as FakeOscillator;

    expect(oscillator.start).toHaveBeenCalled();
    expect(oscillator.stop).toHaveBeenCalled();
  });

  it("suppresses cues while muted and restores them after unmute", async () => {
    const context = createFakeContext();
    const manager = createAudioManager({
      contextFactory: () => asContext(context),
    });

    await manager.unlock();
    manager.play("hit");
    expect(context.createOscillator).toHaveBeenCalledTimes(1);

    expect(manager.toggleMute()).toBe(true);
    manager.play("hit");
    expect(context.createOscillator).toHaveBeenCalledTimes(1);

    expect(manager.toggleMute()).toBe(false);
    manager.play("enemy-death");
    expect(context.createOscillator).toHaveBeenCalledTimes(2);
  });

  it("disposes safely and stops playing", async () => {
    const context = createFakeContext();
    const manager = createAudioManager({
      contextFactory: () => asContext(context),
    });

    await manager.unlock();
    manager.play("shoot");
    manager.dispose();
    manager.play("hit");
    manager.dispose();

    expect(context.close).toHaveBeenCalledOnce();
    expect(context.createOscillator).toHaveBeenCalledOnce();
  });

  it("stays silent when the context factory throws", async () => {
    const manager = createAudioManager({
      contextFactory: () => {
        throw new Error("no audio");
      },
    });

    await expect(manager.unlock()).resolves.toBeUndefined();
    expect(() => manager.play("shoot")).not.toThrow();
  });
});

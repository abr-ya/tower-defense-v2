import { Group } from "three";
import { describe, expect, it, vi } from "vitest";
import { createVisualRegistry } from "./registry";
import type { VisualInstance } from "./types";

function createStub(name: string): VisualInstance {
  const object = new Group();
  object.name = name;

  return { object, dispose: vi.fn() };
}

function createRegistry() {
  return createVisualRegistry({
    fallback: () => createStub("fallback"),
  });
}

describe("createVisualRegistry", () => {
  it("registers a key and creates its visual", () => {
    const registry = createRegistry();
    registry.register("prop.tree", () => createStub("tree"));

    expect(registry.has("prop.tree")).toBe(true);
    expect(registry.keys()).toEqual(["prop.tree"]);
    expect(registry.create("prop.tree").object.name).toBe("tree");
  });

  it("creates independent instances for one key", () => {
    const registry = createRegistry();
    registry.register("prop.tree", () => createStub("tree"));

    const first = registry.create("prop.tree");
    const second = registry.create("prop.tree");

    expect(first.object).not.toBe(second.object);
  });

  it("rejects duplicate registration", () => {
    const registry = createRegistry();
    registry.register("prop.tree", () => createStub("first"));

    expect(() => {
      registry.register("prop.tree", () => createStub("second"));
    }).toThrow(/already registered/);
  });

  it("lists every registered key once", () => {
    const registry = createRegistry();
    registry.register("prop.tree", () => createStub("tree"));
    registry.register("prop.rock", () => createStub("rock"));

    expect(registry.keys()).toEqual(["prop.tree", "prop.rock"]);
  });

  it("returns the fallback for an unknown key", () => {
    const registry = createRegistry();

    expect(registry.has("prop.unknown")).toBe(false);
    expect(registry.create("prop.unknown").object.name).toBe("fallback");
  });

  it("exposes disposal on created instances", () => {
    const registry = createRegistry();
    const dispose = vi.fn();
    registry.register("prop.tree", () => ({
      object: new Group(),
      dispose,
    }));

    const instance = registry.create("prop.tree");
    instance.dispose();

    expect(dispose).toHaveBeenCalledOnce();
  });
});

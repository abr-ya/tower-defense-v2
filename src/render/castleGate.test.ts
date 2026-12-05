import { Box3, Mesh, MeshBasicMaterial, Vector3 } from "three";
import { describe, expect, it, vi } from "vitest";
import { PROTOTYPE_MAP } from "../map/prototypeMap";
import {
  CASTLE_GATE_OFFSET,
  createCastleGate,
} from "./castleGate";

describe("createCastleGate", () => {
  it("places the gate beyond the goal along the final route segment", () => {
    const gate = createCastleGate(PROTOTYPE_MAP);
    const distance = Math.hypot(
      gate.group.position.x - PROTOTYPE_MAP.goal.x,
      gate.group.position.z - PROTOTYPE_MAP.goal.z,
    );

    expect(distance).toBeCloseTo(CASTLE_GATE_OFFSET);

    gate.dispose();
  });

  it("faces the approaching road", () => {
    const gate = createCastleGate(PROTOTYPE_MAP);
    const points = PROTOTYPE_MAP.routes[0]?.points ?? [];
    const previous = points[points.length - 2];
    const forward = new Vector3(0, 0, 1).applyEuler(gate.group.rotation);

    expect(previous).toBeDefined();

    if (!previous) {
      return;
    }

    const length = Math.hypot(
      PROTOTYPE_MAP.goal.x - previous.x,
      PROTOTYPE_MAP.goal.z - previous.z,
    );
    const approach = {
      x: (PROTOTYPE_MAP.goal.x - previous.x) / length,
      z: (PROTOTYPE_MAP.goal.z - previous.z) / length,
    };

    expect(forward.x).toBeCloseTo(-approach.x);
    expect(forward.z).toBeCloseTo(-approach.z);

    gate.dispose();
  });

  it("keeps the goal ring clear of the stairs", () => {
    const gate = createCastleGate(PROTOTYPE_MAP);
    gate.group.updateMatrixWorld(true);
    const front = gate.group.localToWorld(new Vector3(0, 0, 4.025));
    const clearance = Math.hypot(
      front.x - PROTOTYPE_MAP.goal.x,
      front.z - PROTOTYPE_MAP.goal.z,
    );

    expect(clearance).toBeGreaterThan(2.1);

    gate.dispose();
  });

  it("creates the gate parts and emissive-only torches", () => {
    const gate = createCastleGate(PROTOTYPE_MAP);
    const flames = [
      gate.group.getObjectByName("castle-gate-torch-flame-left"),
      gate.group.getObjectByName("castle-gate-torch-flame-right"),
    ];
    let lights = 0;

    gate.group.traverse((object) => {
      if ((object as { isLight?: boolean }).isLight) {
        lights += 1;
      }
    });

    expect(gate.group.getObjectByName("castle-gate-platform")).toBeInstanceOf(
      Mesh,
    );
    expect(gate.group.getObjectByName("castle-gate-tower-left")).toBeInstanceOf(
      Mesh,
    );
    expect(gate.group.getObjectByName("castle-gate-wall")).toBeInstanceOf(Mesh);
    expect(gate.group.getObjectByName("castle-gate-door-left")).toBeInstanceOf(
      Mesh,
    );
    expect(gate.group.getObjectByName("castle-gate-arch-0")).toBeInstanceOf(
      Mesh,
    );
    expect(gate.group.getObjectByName("castle-gate-banner-left")).toBeInstanceOf(
      Mesh,
    );

    for (const flame of flames) {
      expect(flame).toBeInstanceOf(Mesh);
      expect((flame as Mesh).material).toBeInstanceOf(MeshBasicMaterial);
    }

    expect(lights).toBe(0);

    gate.dispose();
  });

  it("keeps the gate bounds finite", () => {
    const gate = createCastleGate(PROTOTYPE_MAP);
    const bounds = new Box3().setFromObject(gate.group);

    for (const value of [...bounds.min.toArray(), ...bounds.max.toArray()]) {
      expect(Number.isFinite(value)).toBe(true);
    }

    gate.dispose();
  });

  it("disposes gate resources", () => {
    const gate = createCastleGate(PROTOTYPE_MAP);
    const platform = gate.group.getObjectByName(
      "castle-gate-platform",
    ) as Mesh;
    const geometrySpy = vi.spyOn(platform.geometry, "dispose");

    gate.dispose();

    expect(geometrySpy).toHaveBeenCalled();
  });
});

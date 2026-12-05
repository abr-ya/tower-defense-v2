import { Group, InstancedMesh, Object3D } from "three";
import type { DecorationAnchor, DecorationLayer } from "../map/decorations";
import { createPineParts, createRockParts } from "./visuals/props";
import type { VisualInstance, VisualRegistry } from "./visuals/types";

export interface DecorationsView {
  group: Group;
  dispose: () => void;
}

interface Disposable {
  dispose: () => void;
}

export function createDecorationsView(
  layer: DecorationLayer,
  registry: VisualRegistry,
): DecorationsView {
  const group = new Group();
  group.name = "map-decorations";
  const disposables: Disposable[] = [];
  const visuals: VisualInstance[] = [];
  const pines = layer.anchors.filter((anchor) => anchor.visualKey === "prop.tree");
  const rocks = layer.anchors.filter((anchor) => anchor.visualKey === "prop.rock");
  const unique = layer.anchors.filter(
    (anchor) =>
      anchor.visualKey !== "prop.tree" && anchor.visualKey !== "prop.rock",
  );

  if (pines.length > 0) {
    addPineInstances(group, pines, disposables);
  }

  if (rocks.length > 0) {
    addRockInstances(group, rocks, disposables);
  }

  for (const anchor of unique) {
    const visual = registry.create(anchor.visualKey);
    applyAnchor(visual.object, anchor);
    group.add(visual.object);
    visuals.push(visual);
  }

  return {
    group,
    dispose: () => {
      for (const disposable of disposables) {
        disposable.dispose();
      }

      for (const visual of visuals) {
        visual.dispose();
      }

      group.removeFromParent();
    },
  };
}

function addPineInstances(
  group: Group,
  anchors: readonly DecorationAnchor[],
  disposables: Disposable[],
): void {
  const parts = createPineParts();
  const trunk = new InstancedMesh(
    parts.trunk.geometry,
    parts.trunk.material,
    anchors.length,
  );
  trunk.name = "decorations-pine-trunk";
  const lower = new InstancedMesh(
    parts.lowerCanopy.geometry,
    parts.lowerCanopy.material,
    anchors.length,
  );
  lower.name = "decorations-pine-lower";
  const upper = new InstancedMesh(
    parts.upperCanopy.geometry,
    parts.upperCanopy.material,
    anchors.length,
  );
  upper.name = "decorations-pine-upper";

  const dummy = new Object3D();

  anchors.forEach((anchor, index) => {
    dummy.position.set(anchor.position.x, 0, anchor.position.z);
    dummy.rotation.set(0, anchor.rotationY ?? 0, 0);
    dummy.scale.setScalar(anchor.scale ?? 1);
    dummy.updateMatrix();
    trunk.setMatrixAt(index, dummy.matrix);
    lower.setMatrixAt(index, dummy.matrix);
    upper.setMatrixAt(index, dummy.matrix);
  });

  for (const mesh of [trunk, lower, upper]) {
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  disposables.push({
    dispose: () => {
      for (const mesh of [trunk, lower, upper]) {
        mesh.dispose();
      }

      parts.trunk.geometry.dispose();
      parts.trunk.material.dispose();
      parts.lowerCanopy.geometry.dispose();
      parts.lowerCanopy.material.dispose();
      parts.upperCanopy.geometry.dispose();
      parts.upperCanopy.material.dispose();
    },
  });
}

function addRockInstances(
  group: Group,
  anchors: readonly DecorationAnchor[],
  disposables: Disposable[],
): void {
  const parts = createRockParts();
  const rocks = new InstancedMesh(parts.geometry, parts.material, anchors.length);
  rocks.name = "decorations-rock";
  const dummy = new Object3D();

  anchors.forEach((anchor, index) => {
    dummy.position.set(anchor.position.x, 0, anchor.position.z);
    dummy.rotation.set(0, anchor.rotationY ?? 0, 0);
    dummy.scale.setScalar(anchor.scale ?? 1);
    dummy.updateMatrix();
    rocks.setMatrixAt(index, dummy.matrix);
  });

  rocks.instanceMatrix.needsUpdate = true;
  rocks.frustumCulled = false;
  group.add(rocks);
  disposables.push({
    dispose: () => {
      rocks.dispose();
      parts.geometry.dispose();
      parts.material.dispose();
    },
  });
}

function applyAnchor(object: Object3D, anchor: DecorationAnchor): void {
  object.position.set(anchor.position.x, 0, anchor.position.z);
  object.rotation.set(0, anchor.rotationY ?? 0, 0);
  object.scale.setScalar(anchor.scale ?? 1);
}

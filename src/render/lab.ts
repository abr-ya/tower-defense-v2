import {
  CylinderGeometry,
  DoubleSide,
  GridHelper,
  Group,
  Mesh,
  RingGeometry,
  SphereGeometry,
} from "three";
import { createViewport } from "./viewport";
import {
  getFootprintForVisualKey,
  type VisualFootprint,
} from "./visuals/footprints";
import { MATERIALS, PALETTE } from "./visuals/kit";
import { createStarterVisualRegistry } from "./visuals/procedural";
import type { VisualInstance } from "./visuals/types";

const canvas = document.querySelector<HTMLCanvasElement>("#lab");
const info = document.querySelector<HTMLElement>("#lab-info");

if (!canvas) {
  throw new Error("Lab canvas not found");
}

if (!info) {
  throw new Error("Lab info panel not found");
}

const viewport = createViewport(canvas);
const registry = createStarterVisualRegistry();
const labGroup = new Group();
labGroup.name = "visual-lab";
viewport.scene.add(labGroup);

const disposables: Array<{ dispose: () => void }> = [];
const visuals: VisualInstance[] = [];

const grid = new GridHelper(24, 24, PALETTE.goal, PALETTE.stone);
grid.position.y = 0.01;
labGroup.add(grid);
disposables.push({
  dispose: () => {
    grid.geometry.dispose();
    const materials = Array.isArray(grid.material)
      ? grid.material
      : [grid.material];

    for (const material of materials) {
      material.dispose();
    }
  },
});

const poleGeometry = new CylinderGeometry(0.08, 0.08, 1, 8);
const poleTopGeometry = new SphereGeometry(0.12, 8, 6);
const poleMaterial = MATERIALS.unlit(PALETTE.spawn);
const pole = new Mesh(poleGeometry, poleMaterial);
pole.position.y = 0.5;
const poleTop = new Mesh(poleTopGeometry, poleMaterial);
poleTop.position.y = 1;
labGroup.add(pole, poleTop);
disposables.push({
  dispose: () => {
    poleGeometry.dispose();
    poleTopGeometry.dispose();
    poleMaterial.dispose();
  },
});

const keys = registry.keys();
const columns = Math.max(1, Math.ceil(Math.sqrt(keys.length)));
const rows = Math.ceil(keys.length / columns);
const spacing = 6;
const tableBody = createInfoTable(info);

for (const [index, key] of keys.entries()) {
  const footprint = getFootprintForVisualKey(key);
  const column = index % columns;
  const row = Math.floor(index / columns);
  const x = (column - (columns - 1) / 2) * spacing;
  const z = (row - (rows - 1) / 2) * spacing;

  const visual = registry.create(key);
  visual.object.position.x = x;
  visual.object.position.z = z;
  labGroup.add(visual.object);
  visuals.push(visual);

  const radius = footprint.radius ?? (footprint.width ?? 2) / 2;
  const ringGeometry = new RingGeometry(
    Math.max(0.02, radius - 0.06),
    radius + 0.06,
    64,
  );
  const ringMaterial = MATERIALS.unlit(PALETTE.goal);
  ringMaterial.side = DoubleSide;
  ringMaterial.transparent = true;
  ringMaterial.opacity = 0.85;

  const ring = new Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, 0.03, z);
  labGroup.add(ring);
  disposables.push({
    dispose: () => {
      ringGeometry.dispose();
      ringMaterial.dispose();
    },
  });

  addInfoRow(tableBody, key, footprint);
}

viewport.render();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    for (const disposable of disposables) {
      disposable.dispose();
    }

    for (const visual of visuals) {
      visual.dispose();
    }

    viewport.scene.remove(labGroup);
    viewport.dispose();
  });
}

function createInfoTable(container: HTMLElement): HTMLTableSectionElement {
  const heading = document.createElement("h1");
  heading.textContent = "Visual lab";

  const note = document.createElement("p");
  note.textContent =
    "Grid cell = 1 world unit. Rings mark the documented footprint radius.";

  const table = document.createElement("table");
  const head = document.createElement("thead");
  const headerRow = document.createElement("tr");

  for (const label of [
    "Key",
    "Category",
    "Footprint",
    "Height",
    "Pivot",
    "Forward",
  ]) {
    const cell = document.createElement("th");
    cell.textContent = label;
    headerRow.append(cell);
  }

  head.append(headerRow);
  const body = document.createElement("tbody");
  table.append(head, body);
  container.append(heading, note, table);

  return body;
}

function addInfoRow(
  body: HTMLTableSectionElement,
  key: string,
  footprint: VisualFootprint,
): void {
  const row = document.createElement("tr");
  const footprintValue =
    footprint.radius !== undefined
      ? `r ${footprint.radius}`
      : footprint.width !== undefined
        ? `w ${footprint.width}`
        : "—";
  const values = [
    key,
    footprint.label,
    footprintValue,
    `${footprint.height[0]}–${footprint.height[1]}`,
    footprint.pivot,
    footprint.forward,
  ];

  for (const value of values) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  }

  body.append(row);
}

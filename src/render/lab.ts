import {
  Box3,
  CylinderGeometry,
  DoubleSide,
  GridHelper,
  Group,
  Mesh,
  Object3D,
  RingGeometry,
  SphereGeometry,
  Vector3,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createViewport } from "./viewport";
import {
  getFootprintForVisualKey,
  type VisualFootprint,
} from "./visuals/footprints";
import { MATERIALS, PALETTE, type PaletteColor } from "./visuals/kit";
import { createStarterVisualRegistry } from "./visuals/procedural";
import type { VisualInstance } from "./visuals/types";
import rockGlbUrl from "./visuals/research/rock_lowpoly.glb?url";
import rockOrganicGlbUrl from "./visuals/research/rock_organic.glb?url";

const canvas = document.querySelector<HTMLCanvasElement>("#lab");
const info = document.querySelector<HTMLElement>("#lab-info");

if (!canvas) {
  throw new Error("Lab canvas not found");
}

if (!info) {
  throw new Error("Lab info panel not found");
}

const toggle = document.querySelector<HTMLButtonElement>("#lab-toggle");

if (!toggle) {
  throw new Error("Lab info toggle not found");
}

toggle.addEventListener("click", () => {
  const collapsed = info.classList.toggle("collapsed");
  toggle.textContent = collapsed ? "Show info" : "Hide info";
  toggle.setAttribute("aria-expanded", String(!collapsed));
});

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
const comparisonRows = createComparisonSection(info);
let proceduralRock: VisualInstance | null = null;
let proceduralRockPosition: { x: number; z: number } | null = null;
const blenderObjects: Object3D[] = [];
let disposed = false;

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

  if (key === "prop.rock") {
    proceduralRock = visual;
    proceduralRockPosition = { x, z };
  }

  const radius = footprint.radius ?? (footprint.width ?? 2) / 2;
  addRing(x, z, radius, PALETTE.goal, 0.85);

  addInfoRow(tableBody, key, footprint);
}

if (proceduralRock && proceduralRockPosition) {
  setComparisonCells(
    comparisonRows.procedural,
    "Three.js procedural",
    `${countTriangles(proceduralRock.object)}`,
    formatSize(objectSize(proceduralRock.object)),
    "synchronous",
  );
  loadBlenderVariant(
    "Blender base",
    rockGlbUrl,
    { x: proceduralRockPosition.x, z: proceduralRockPosition.z + 6 },
    PALETTE.spawn,
    comparisonRows.base,
  );
  loadBlenderVariant(
    "Blender A organic",
    rockOrganicGlbUrl,
    { x: proceduralRockPosition.x - 6, z: proceduralRockPosition.z + 6 },
    PALETTE.warning,
    comparisonRows.organic,
  );
} else {
  for (const row of [
    comparisonRows.procedural,
    comparisonRows.base,
    comparisonRows.organic,
  ]) {
    setComparisonCells(row, "—", "—", "—", "no comparison anchor");
  }
}

viewport.render();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    disposed = true;

    if (blenderObjects.length > 0) {
      for (const object of blenderObjects) {
        disposeObject(object);
      }

      blenderObjects.length = 0;
    }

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

function addRing(
  x: number,
  z: number,
  radius: number,
  color: PaletteColor,
  opacity: number,
): void {
  const ringGeometry = new RingGeometry(
    Math.max(0.02, radius - 0.06),
    radius + 0.06,
    64,
  );
  const ringMaterial = MATERIALS.unlit(color);
  ringMaterial.side = DoubleSide;
  ringMaterial.transparent = true;
  ringMaterial.opacity = opacity;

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
}

function loadBlenderVariant(
  label: string,
  url: string,
  position: { x: number; z: number },
  ringColor: PaletteColor,
  row: HTMLTableRowElement,
): void {
  const loader = new GLTFLoader();
  const started = performance.now();

  loader.load(
    url,
    (gltf) => {
      if (disposed) {
        disposeObject(gltf.scene);
        return;
      }

      const object = gltf.scene;
      object.name = `blender-rock-${label.toLowerCase().replaceAll(" ", "-")}`;
      object.position.set(position.x, 0, position.z);

      const bounds = new Box3().setFromObject(object);
      object.position.y -= bounds.min.y;

      labGroup.add(object);
      blenderObjects.push(object);
      addRing(position.x, position.z, 1.2, ringColor, 0.9);
      setComparisonCells(
        row,
        label,
        `${countTriangles(object)}`,
        formatSize(objectSize(object)),
        `${Math.round(performance.now() - started)} ms`,
      );
      viewport.render();
    },
    undefined,
    (error) => {
      if (disposed) {
        return;
      }

      setComparisonCells(row, label, "—", "—", "load failed");
      console.error(`Blender rock failed to load: ${label}`, error);
    },
  );
}

function countTriangles(object: Object3D): number {
  let total = 0;

  object.traverse((child) => {
    if (child instanceof Mesh) {
      const geometry = child.geometry;
      const index = geometry.getIndex();
      const count = index
        ? index.count
        : (geometry.getAttribute("position")?.count ?? 0);

      total += Math.floor(count / 3);
    }
  });

  return total;
}

function objectSize(object: Object3D): Vector3 {
  return new Box3().setFromObject(object).getSize(new Vector3());
}

function formatSize(size: Vector3): string {
  return `${size.x.toFixed(2)} × ${size.y.toFixed(2)} × ${size.z.toFixed(2)}`;
}

function disposeObject(object: Object3D): void {
  object.traverse((child) => {
    if (!(child instanceof Mesh)) {
      return;
    }

    child.geometry.dispose();
    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];

    for (const material of materials) {
      material.dispose();
    }
  });
  object.removeFromParent();
}

function createComparisonSection(container: HTMLElement): {
  procedural: HTMLTableRowElement;
  base: HTMLTableRowElement;
  organic: HTMLTableRowElement;
} {
  const heading = document.createElement("h2");
  heading.textContent = "Rock variants";

  const note = document.createElement("p");
  note.textContent =
    "Gold ring: procedural prop.rock. Cyan ring: Blender base one grid row in front. Magenta ring: Blender A organic, 6 units left. Same grid and 1.2 footprint radius.";

  const table = document.createElement("table");
  const head = document.createElement("thead");
  const headerRow = document.createElement("tr");

  for (const label of ["Source", "Triangles", "Size (X × Y × Z)", "Load"]) {
    const cell = document.createElement("th");
    cell.textContent = label;
    headerRow.append(cell);
  }

  const body = document.createElement("tbody");
  const procedural = document.createElement("tr");
  const base = document.createElement("tr");
  const organic = document.createElement("tr");
  setComparisonCells(procedural, "Three.js procedural", "—", "—", "—");
  setComparisonCells(base, "Blender base", "pending", "pending", "pending");
  setComparisonCells(
    organic,
    "Blender A organic",
    "pending",
    "pending",
    "pending",
  );
  body.append(procedural, base, organic);
  table.append(head, body);
  container.append(heading, note, table);

  head.append(headerRow);

  return { procedural, base, organic };
}

function setComparisonCells(
  row: HTMLTableRowElement,
  ...values: string[]
): void {
  row.replaceChildren(
    ...values.map((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      return cell;
    }),
  );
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

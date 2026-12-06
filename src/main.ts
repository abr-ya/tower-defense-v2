import "./style.css";
import { BASIC_ENEMY_REWARD } from "./content/enemies";
import { ARCHER_TOWER } from "./content/towers";
import { MVP_WAVE } from "./content/waves";
import { createEnemyRuntime } from "./game/enemies";
import { createCastleLeakHandler } from "./game/leaks";
import { createGameLoop } from "./game/loop";
import { createGameStateStore } from "./game/stateStore";
import { createTowerCombat } from "./game/towerCombat";
import { createTowerPlacement } from "./game/towerPlacement";
import { createWaveRuntime } from "./game/waveRuntime";
import { createPadPicker } from "./input/padPicker";
import type { WorldPoint } from "./map/types";
import { PROTOTYPE_MAP } from "./map/prototypeMap";
import { PROTOTYPE_DECORATIONS } from "./map/prototypeDecorations";
import { createEnemyView } from "./render/enemyView";
import { createMapView } from "./render/mapView";
import { createPlacementGhost } from "./render/placementGhostView";
import { createProjectileView } from "./render/projectileView";
import { createTowerView } from "./render/towerView";
import { createViewport } from "./render/viewport";
import { createStarterVisualRegistry } from "./render/visuals/procedural";
import { createHud } from "./ui/hud";

const canvas = document.querySelector<HTMLCanvasElement>("#game");

if (!canvas) {
  throw new Error("Game canvas not found");
}

const gameCanvas: HTMLCanvasElement = canvas;
const route = PROTOTYPE_MAP.routes[0];

if (!route) {
  throw new Error("Prototype map needs a route");
}

const viewport = createViewport(canvas, { mapBounds: PROTOTYPE_MAP.bounds });
const mapView = createMapView(
  viewport.scene,
  PROTOTYPE_MAP,
  PROTOTYPE_DECORATIONS,
);
const store = createGameStateStore();
const visuals = createStarterVisualRegistry();
const enemyView = createEnemyView(viewport.scene, viewport.camera, visuals);
const enemyRuntime = createEnemyRuntime({
  route,
  onLeak: createCastleLeakHandler(store),
});
const towerPlacement = createTowerPlacement();
const towerView = createTowerView(viewport.scene, visuals);
const placementGhost = createPlacementGhost(viewport.scene, visuals);
const projectileView = createProjectileView(viewport.scene);
const combat = createTowerCombat({
  getTowers: towerPlacement.getTowers,
  getEnemies: enemyRuntime.getActive,
  damageEnemy: enemyRuntime.damageEnemy,
  onKill: (_enemyId, reward) => {
    store.update({ money: store.getState().money + reward });
  },
  rewardPerKill: BASIC_ENEMY_REWARD,
});
let placementMode = false;

const developmentControls = import.meta.env.DEV
  ? {
      onSpawnEnemy: () => {
        enemyRuntime.spawn();
      },
      onSpawnPair: () => {
        enemyRuntime.spawnPair();
      },
      onDamage: () => {
        enemyRuntime.damageAll(25);
      },
    }
  : null;

const hud = createHud({
  store,
  onStartWave: () => startWave(),
  onBuildTower: () => togglePlacement(),
  buildCost: ARCHER_TOWER.cost,
  ...(developmentControls ? { developmentControls } : {}),
});

const waveRuntime = createWaveRuntime({
  definition: MVP_WAVE,
  spawnEnemy: () => {
    enemyRuntime.spawn();
  },
  getActiveEnemyCount: () => enemyRuntime.getActive().length,
  onComplete: () => finishWave(),
});

function startWave(): void {
  if (waveRuntime.isActive()) {
    return;
  }

  if (placementMode) {
    setPlacementMode(false);
  }

  const waveNumber = store.getState().waveNumber + 1;

  if (!waveRuntime.start()) {
    return;
  }

  store.update({ phase: "wave", waveNumber });
  hud.setStatus(`Wave ${waveNumber} started.`);
}

function finishWave(): void {
  const waveNumber = store.getState().waveNumber;
  store.update({ phase: "idle" });
  hud.setStatus(`Wave ${waveNumber} cleared.`);
}

function setPlacementMode(active: boolean): void {
  placementMode = active;
  hud.setPlacementMode(active);

  if (active) {
    gameCanvas.classList.add("is-placement");
  } else {
    placementGhost.update("hidden", null);
    gameCanvas.classList.remove("is-placement", "is-placement-denied");
  }
}

function handleHover(padId: string | null, point: WorldPoint | null): void {
  if (!placementMode) {
    return;
  }

  const pad = padId
    ? PROTOTYPE_MAP.pads.find((candidate) => candidate.id === padId)
    : undefined;

  gameCanvas.classList.remove("is-placement-denied");

  if (!pad) {
    if (point) {
      placementGhost.update("neutral", point);
    } else {
      placementGhost.update("hidden", null);
    }

    return;
  }

  const failure = towerPlacement.canPlace(
    pad,
    ARCHER_TOWER,
    store.getState().money,
  );
  placementGhost.update(failure ? "denied" : "allowed", pad.position);

  if (failure) {
    gameCanvas.classList.add("is-placement-denied");
  }
}

function cancelPlacement(): void {
  if (!placementMode) {
    return;
  }

  setPlacementMode(false);
  hud.setStatus("Placement cancelled.");
}

function togglePlacement(): void {
  if (placementMode) {
    cancelPlacement();
    return;
  }

  if (store.getState().money < ARCHER_TOWER.cost) {
    hud.setStatus("Not enough gold.");
    return;
  }

  setPlacementMode(true);
  hud.setStatus("Select an empty pad.");
}

function handlePadPick(padId: string | null): void {
  if (!placementMode) {
    return;
  }

  if (padId === null) {
    cancelPlacement();
    return;
  }

  const pad = PROTOTYPE_MAP.pads.find((candidate) => candidate.id === padId);

  if (!pad) {
    hud.setStatus("Unknown pad.");
    return;
  }

  const result = towerPlacement.place(
    pad,
    ARCHER_TOWER,
    store.getState().money,
  );

  if (!result.ok) {
    hud.setStatus(
      result.reason === "occupied"
        ? "That pad is already occupied."
        : "Not enough gold.",
    );
    return;
  }

  store.update({ money: store.getState().money - result.cost });
  towerView.add(result.tower);
  setPlacementMode(false);
  hud.setStatus("Archer tower built.");
}

const padPicker = createPadPicker({
  canvas: gameCanvas,
  camera: viewport.camera,
  padObjects: mapView.padObjects,
  onPick: handlePadPick,
  onCancel: cancelPlacement,
  onHover: handleHover,
});

const loop = createGameLoop({
  update: (deltaSeconds) => {
    enemyRuntime.update(deltaSeconds);
    combat.update(deltaSeconds);
    waveRuntime.update(deltaSeconds);
    enemyView.sync(enemyRuntime.getActive());
    projectileView.sync(combat.getProjectiles());
    mapView.update(deltaSeconds);
  },
  render: () => {
    viewport.render();
  },
});

loop.start();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    loop.stop();
    waveRuntime.reset();
    padPicker.dispose();
    hud.dispose();
    placementGhost.dispose();
    projectileView.dispose();
    towerView.dispose();
    enemyView.dispose();
    mapView.dispose();
    viewport.dispose();
  });
}

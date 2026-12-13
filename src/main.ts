import "./style.css";
import { createAudioManager } from "./audio/audioManager";
import { BASIC_ENEMY_REWARD } from "./content/enemies";
import { ARCHER_TOWER } from "./content/towers";
import { MVP_WAVE } from "./content/waves";
import { createEnemyRuntime } from "./game/enemies";
import { createCastleLeakHandler } from "./game/leaks";
import { createGameLoop } from "./game/loop";
import { createGameStateStore } from "./game/stateStore";
import {
  isDefeated,
  isFinalWave,
  type MatchOutcome,
} from "./game/matchOutcome";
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
import { createMatchOverlay } from "./ui/matchOverlay";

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
const audio = createAudioManager();
const unlockAudio = (): void => {
  void audio.unlock();
};
window.addEventListener("pointerdown", unlockAudio, { once: true });
window.addEventListener("keydown", unlockAudio, { once: true });
const enemyView = createEnemyView(viewport.scene, viewport.camera, visuals);
const applyLeak = createCastleLeakHandler(store);
const enemyRuntime = createEnemyRuntime({
  route,
  onLeak: (enemyId) => {
    applyLeak(enemyId);

    if (isDefeated(store.getState().castleLives)) {
      endMatch("defeat");
    }
  },
});
const towerPlacement = createTowerPlacement();
const towerView = createTowerView(viewport.scene, visuals);
const placementGhost = createPlacementGhost(viewport.scene, visuals);
const projectileView = createProjectileView(viewport.scene);
const combat = createTowerCombat({
  getTowers: towerPlacement.getTowers,
  getEnemies: enemyRuntime.getActive,
  damageEnemy: enemyRuntime.damageEnemy,
  onShoot: () => {
    audio.play("shoot");
  },
  onHit: () => {
    audio.play("hit");
  },
  onKill: (_enemyId, reward) => {
    store.update({ money: store.getState().money + reward });
    audio.play("enemy-death");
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
  onToggleMute: () => {
    hud.setMuted(audio.toggleMute());
  },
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

const matchOverlay = createMatchOverlay({
  onRestart: () => restartMatch(),
});

function startWave(): void {
  if (store.getState().phase !== "idle" || waveRuntime.isActive()) {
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
  const state = store.getState();

  if (state.phase !== "wave") {
    return;
  }

  if (isFinalWave(state.waveNumber)) {
    endMatch("victory");
    return;
  }

  store.update({ phase: "idle" });
  hud.setStatus(`Wave ${state.waveNumber} cleared.`);
}

function endMatch(outcome: MatchOutcome): void {
  const phase = store.getState().phase;

  if (phase === "victory" || phase === "defeat") {
    return;
  }

  setPlacementMode(false);
  waveRuntime.reset();
  store.update({ phase: outcome });
  hud.setStatus(outcome === "victory" ? "Victory!" : "Defeat.");
  matchOverlay.show(outcome);
}

function restartMatch(): void {
  setPlacementMode(false);
  matchOverlay.hide();
  store.reset();
  waveRuntime.reset();
  enemyRuntime.reset();
  towerPlacement.reset();
  combat.reset();
  towerView.clear();
  enemyView.sync([]);
  projectileView.sync([]);
  placementGhost.update("hidden", null);
  hud.setStatus("Ready to start the wave.");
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
    const { phase } = store.getState();

    if (phase === "victory" || phase === "defeat") {
      return;
    }

    enemyRuntime.update(deltaSeconds);

    if (store.getState().phase === "defeat") {
      return;
    }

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
    window.removeEventListener("pointerdown", unlockAudio);
    window.removeEventListener("keydown", unlockAudio);
    audio.dispose();
    waveRuntime.reset();
    padPicker.dispose();
    matchOverlay.dispose();
    hud.dispose();
    placementGhost.dispose();
    projectileView.dispose();
    towerView.dispose();
    enemyView.dispose();
    mapView.dispose();
    viewport.dispose();
  });
}

import "./style.css";
import { createEnemyRuntime } from "./game/enemies";
import { createCastleLeakHandler } from "./game/leaks";
import { createGameLoop } from "./game/loop";
import { createGameStateStore } from "./game/stateStore";
import { PROTOTYPE_MAP } from "./map/prototypeMap";
import { PROTOTYPE_DECORATIONS } from "./map/prototypeDecorations";
import { createEnemyView } from "./render/enemyView";
import { createMapView } from "./render/mapView";
import { createViewport } from "./render/viewport";
import { createStarterVisualRegistry } from "./render/visuals/procedural";
import { createHud } from "./ui/hud";

const canvas = document.querySelector<HTMLCanvasElement>("#game");

if (!canvas) {
  throw new Error("Game canvas not found");
}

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
const enemyView = createEnemyView(
  viewport.scene,
  viewport.camera,
  createStarterVisualRegistry(),
);
const enemyRuntime = createEnemyRuntime({
  route,
  onLeak: createCastleLeakHandler(store),
});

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
  onStartWave: () => {
    const waveNumber = store.getState().waveNumber + 1;
    store.update({ phase: "wave", waveNumber });
    hud.setStatus(`Wave ${waveNumber} started.`);
  },
  ...(developmentControls ? { developmentControls } : {}),
});

const loop = createGameLoop({
  update: (deltaSeconds) => {
    enemyRuntime.update(deltaSeconds);
    enemyView.sync(enemyRuntime.getActive());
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
    hud.dispose();
    enemyView.dispose();
    mapView.dispose();
    viewport.dispose();
  });
}

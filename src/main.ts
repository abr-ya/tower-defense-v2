import "./style.css";
import { createGameLoop } from "./game/loop";
import { createGameStateStore } from "./game/stateStore";
import { PROTOTYPE_MAP } from "./map/prototypeMap";
import { createMapView } from "./render/mapView";
import { createViewport } from "./render/viewport";
import { createHud } from "./ui/hud";

const canvas = document.querySelector<HTMLCanvasElement>("#game");

if (!canvas) {
  throw new Error("Game canvas not found");
}

const viewport = createViewport(canvas, { mapBounds: PROTOTYPE_MAP.bounds });
const mapView = createMapView(viewport.scene, PROTOTYPE_MAP);
const store = createGameStateStore();

const hud = createHud({
  store,
  onStartWave: () => {
    const waveNumber = store.getState().waveNumber + 1;
    store.update({ phase: "wave", waveNumber });
    hud.setStatus(`Wave ${waveNumber} started.`);
  },
});

const loop = createGameLoop({
  // The simulation has no rules yet; later changes advance gameplay here.
  update: () => {},
  render: () => {
    viewport.render();
  },
});

loop.start();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    loop.stop();
    hud.dispose();
    mapView.dispose();
    viewport.dispose();
  });
}

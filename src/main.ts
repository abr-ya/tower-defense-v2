import "./style.css";
import { createGameLoop } from "./game/loop";
import { createViewport } from "./render/viewport";

const canvas = document.querySelector<HTMLCanvasElement>("#game");

if (!canvas) {
  throw new Error("Game canvas not found");
}

const viewport = createViewport(canvas);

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
    viewport.dispose();
  });
}

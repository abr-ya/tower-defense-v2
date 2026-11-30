import "./style.css";
import { createViewport } from "./render/viewport";

const canvas = document.querySelector<HTMLCanvasElement>("#game");

if (!canvas) {
  throw new Error("Game canvas not found");
}

const viewport = createViewport(canvas);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    viewport.dispose();
  });
}

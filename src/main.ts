import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#game");

if (!canvas) {
  throw new Error("Game canvas not found");
}

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

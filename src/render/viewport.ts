import {
  AmbientLight,
  Color,
  DirectionalLight,
  MathUtils,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import type { MapBounds } from "../map/types";
import { getViewportMetrics } from "./viewportMetrics";

export interface ViewportOptions {
  mapBounds?: MapBounds;
}

export interface Viewport {
  scene: Scene;
  camera: PerspectiveCamera;
  render: () => void;
  dispose: () => void;
}

const CAMERA_FOV = 50;
const CAMERA_PITCH = MathUtils.degToRad(55);
const CAMERA_MARGIN = 1.45;

export function createViewport(
  canvas: HTMLCanvasElement,
  options: ViewportOptions = {},
): Viewport {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.background = new Color(0x0b1020);

  const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 400);

  const ambientLight = new AmbientLight(0xffffff, 1.2);
  scene.add(ambientLight);

  const directionalLight = new DirectionalLight(0xffffff, 2.4);
  directionalLight.position.set(6, 12, 8);
  scene.add(directionalLight);

  const fitCamera = (aspect: number): void => {
    if (!options.mapBounds) {
      camera.position.set(0, 10, 14);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      return;
    }

    const { width, depth } = options.mapBounds;
    const halfFov = MathUtils.degToRad(camera.fov) / 2;
    const verticalDistance = depth / (2 * Math.tan(halfFov));
    const horizontalDistance = width / (2 * Math.tan(halfFov) * aspect);
    const distance =
      Math.max(verticalDistance, horizontalDistance) * CAMERA_MARGIN;

    camera.position.set(
      0,
      Math.sin(CAMERA_PITCH) * distance,
      Math.cos(CAMERA_PITCH) * distance,
    );
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };

  const resize = (): void => {
    const { width, height, pixelRatio } = getViewportMetrics(
      window.innerWidth,
      window.innerHeight,
      window.devicePixelRatio,
    );

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    fitCamera(camera.aspect);
    renderer.render(scene, camera);
  };

  const render = (): void => {
    renderer.render(scene, camera);
  };

  window.addEventListener("resize", resize);
  resize();

  const dispose = (): void => {
    window.removeEventListener("resize", resize);
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return { scene, camera, render, dispose };
}

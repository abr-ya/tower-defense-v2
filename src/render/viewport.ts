import {
  AmbientLight,
  Color,
  DirectionalLight,
  GridHelper,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { getViewportMetrics } from "./viewportMetrics";

export interface Viewport {
  render: () => void;
  dispose: () => void;
}

const GROUND_SIZE = 40;

export function createViewport(canvas: HTMLCanvasElement): Viewport {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.background = new Color(0x0b1020);

  const camera = new PerspectiveCamera(55, 1, 0.1, 200);
  camera.position.set(0, 10, 14);
  camera.lookAt(0, 0, 0);

  const ambientLight = new AmbientLight(0xffffff, 1.2);
  scene.add(ambientLight);

  const directionalLight = new DirectionalLight(0xffffff, 2.4);
  directionalLight.position.set(6, 12, 8);
  scene.add(directionalLight);

  const groundGeometry = new PlaneGeometry(GROUND_SIZE, GROUND_SIZE);
  const groundMaterial = new MeshStandardMaterial({
    color: 0x2f4a35,
    roughness: 1,
    metalness: 0,
  });
  const ground = new Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const grid = new GridHelper(GROUND_SIZE, 40, 0x4f7a5a, 0x243a2a);
  grid.position.y = 0.01;
  scene.add(grid);

  const resize = (): void => {
    const { width, height, pixelRatio } = getViewportMetrics(
      window.innerWidth,
      window.innerHeight,
      window.devicePixelRatio,
    );

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const render = (): void => {
    renderer.render(scene, camera);
  };

  window.addEventListener("resize", resize);
  resize();

  const dispose = (): void => {
    window.removeEventListener("resize", resize);

    groundGeometry.dispose();
    groundMaterial.dispose();
    grid.geometry.dispose();

    if (Array.isArray(grid.material)) {
      for (const material of grid.material) {
        material.dispose();
      }
    } else {
      grid.material.dispose();
    }

    renderer.dispose();
    renderer.forceContextLoss();
  };

  return { render, dispose };
}

import { Camera, Object3D, Raycaster, Vector2 } from "three";

export interface PadPickerOptions {
  canvas: HTMLCanvasElement;
  camera: Camera;
  padObjects: ReadonlyMap<string, Object3D>;
  onPick: (padId: string | null) => void;
  onCancel: () => void;
}

export interface PadPicker {
  dispose: () => void;
}

export function createPadPicker({
  canvas,
  camera,
  padObjects,
  onPick,
  onCancel,
}: PadPickerOptions): PadPicker {
  const raycaster = new Raycaster();
  const pointer = new Vector2();

  const handlePointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) {
      return;
    }

    const rect = canvas.getBoundingClientRect();

    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);

    const [hit] = raycaster.intersectObjects([...padObjects.values()], true);
    onPick(hit ? findPadId(hit.object) : null);
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Escape") {
      onCancel();
    }
  };

  canvas.addEventListener("pointerdown", handlePointerDown);
  window.addEventListener("keydown", handleKeyDown);

  return {
    dispose: () => {
      canvas.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    },
  };
}

export function findPadId(object: Object3D | null): string | null {
  let current = object;

  while (current) {
    const padId = current.userData.padId;

    if (typeof padId === "string" && padId.length > 0) {
      return padId;
    }

    current = current.parent;
  }

  return null;
}

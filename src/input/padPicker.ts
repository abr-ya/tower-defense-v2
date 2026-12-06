import {
  Camera,
  Object3D,
  Plane,
  Raycaster,
  Vector2,
  Vector3,
} from "three";
import type { WorldPoint } from "../map/types";

export interface PadPickerOptions {
  canvas: HTMLCanvasElement;
  camera: Camera;
  padObjects: ReadonlyMap<string, Object3D>;
  onPick: (padId: string | null) => void;
  onCancel: () => void;
  onHover?: (padId: string | null, point: WorldPoint | null) => void;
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
  onHover,
}: PadPickerOptions): PadPicker {
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const groundPlane = new Plane(new Vector3(0, 1, 0), 0);
  const groundPoint = new Vector3();

  const setRayFromEvent = (event: PointerEvent): boolean => {
    const rect = canvas.getBoundingClientRect();

    if (rect.width === 0 || rect.height === 0) {
      return false;
    }

    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);

    return true;
  };

  const pickPadId = (): string | null => {
    const [hit] = raycaster.intersectObjects([...padObjects.values()], true);
    return hit ? findPadId(hit.object) : null;
  };

  const handlePointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 || !setRayFromEvent(event)) {
      return;
    }

    onPick(pickPadId());
  };

  const handlePointerMove = (event: PointerEvent): void => {
    if (!onHover || !setRayFromEvent(event)) {
      return;
    }

    const padId = pickPadId();

    if (padId) {
      onHover(padId, null);
      return;
    }

    const intersection = raycaster.ray.intersectPlane(groundPlane, groundPoint);

    onHover(
      null,
      intersection
        ? { x: groundPoint.x, z: groundPoint.z }
        : null,
    );
  };

  const handlePointerLeave = (): void => {
    onHover?.(null, null);
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Escape") {
      onCancel();
    }
  };

  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerleave", handlePointerLeave);
  window.addEventListener("keydown", handleKeyDown);

  return {
    dispose: () => {
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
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

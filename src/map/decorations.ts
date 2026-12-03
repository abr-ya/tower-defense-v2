import type { MapDefinition, WorldPoint } from "./types";

export interface DecorationAnchor {
  visualKey: string;
  position: WorldPoint;
  rotationY?: number;
  scale?: number;
  seed?: number;
}

export interface DecorationLayer {
  mapId: string;
  anchors: readonly DecorationAnchor[];
}

export interface DecorationValidationOptions {
  map: MapDefinition;
  knownVisualKeys: ReadonlySet<string>;
}

export interface DecorationValidationIssue {
  path: string;
  message: string;
}

export function validateDecorationLayer(
  layer: DecorationLayer,
  { map, knownVisualKeys }: DecorationValidationOptions,
): DecorationValidationIssue[] {
  const issues: DecorationValidationIssue[] = [];

  if (layer.mapId !== map.id) {
    issues.push({
      path: "mapId",
      message: `Expected map id "${map.id}" but received "${layer.mapId}".`,
    });
  }

  const halfWidth = map.bounds.width / 2;
  const halfDepth = map.bounds.depth / 2;

  layer.anchors.forEach((anchor, index) => {
    const path = `anchors[${index}]`;

    if (!anchor.visualKey) {
      issues.push({
        path: `${path}.visualKey`,
        message: "Visual key is required.",
      });
    } else if (!knownVisualKeys.has(anchor.visualKey)) {
      issues.push({
        path: `${path}.visualKey`,
        message: `Unknown visual key "${anchor.visualKey}".`,
      });
    }

    const { position } = anchor;

    if (
      !position ||
      !Number.isFinite(position.x) ||
      !Number.isFinite(position.z)
    ) {
      issues.push({
        path: `${path}.position`,
        message: "Position must contain finite x and z values.",
      });
    } else if (
      Math.abs(position.x) > halfWidth ||
      Math.abs(position.z) > halfDepth
    ) {
      issues.push({
        path: `${path}.position`,
        message: `Position (${position.x}, ${position.z}) is outside map bounds.`,
      });
    }

    if (anchor.rotationY !== undefined && !Number.isFinite(anchor.rotationY)) {
      issues.push({
        path: `${path}.rotationY`,
        message: "Rotation must be finite.",
      });
    }

    if (
      anchor.scale !== undefined &&
      (!Number.isFinite(anchor.scale) || anchor.scale <= 0)
    ) {
      issues.push({
        path: `${path}.scale`,
        message: "Scale must be a finite positive number.",
      });
    }

    if (anchor.seed !== undefined && !Number.isFinite(anchor.seed)) {
      issues.push({
        path: `${path}.seed`,
        message: "Seed must be finite.",
      });
    }
  });

  return issues;
}

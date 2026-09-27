import type {
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

type RendererPathV1 = ReadonlyArray<string | number>;
type VisualFitV1 = "fill" | "contain" | "cover";

interface VisualFitInputV1 {
  sourceWidth: number;
  sourceHeight: number;
  targetX: number;
  targetY: number;
  targetWidth: number;
  targetHeight: number;
  fit: VisualFitV1;
}

type VisualFitGeometryV1 =
  | {
      kind: "destination";
      destinationX: number;
      destinationY: number;
      destinationWidth: number;
      destinationHeight: number;
    }
  | {
      kind: "source-crop";
      sourceX: number;
      sourceY: number;
      sourceWidth: number;
      sourceHeight: number;
      destinationX: number;
      destinationY: number;
      destinationWidth: number;
      destinationHeight: number;
    };

function invariantAt<T = never>(
  path: RendererPathV1,
): SceneRendererResultV1<T> {
  return rendererFailureV1("renderer_invariant_violation", [...path]);
}

function isPositiveFinite(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function geometryIsFinite(geometry: VisualFitGeometryV1): boolean {
  return Object.values(geometry)
    .filter((value): value is number => typeof value === "number")
    .every(Number.isFinite);
}

export function resolveVisualFitGeometryV1(
  input: VisualFitInputV1,
  path: RendererPathV1,
): SceneRendererResultV1<VisualFitGeometryV1> {
  const {
    sourceWidth,
    sourceHeight,
    targetX,
    targetY,
    targetWidth,
    targetHeight,
    fit,
  } = input;
  if (
    !isPositiveFinite(sourceWidth) ||
    !isPositiveFinite(sourceHeight) ||
    !Number.isFinite(targetX) ||
    !Number.isFinite(targetY) ||
    !isPositiveFinite(targetWidth) ||
    !isPositiveFinite(targetHeight) ||
    !["fill", "contain", "cover"].includes(fit)
  ) {
    return invariantAt(path);
  }

  let geometry: VisualFitGeometryV1;
  if (fit === "fill") {
    geometry = {
      kind: "destination",
      destinationX: targetX,
      destinationY: targetY,
      destinationWidth: targetWidth,
      destinationHeight: targetHeight,
    };
  } else if (fit === "contain") {
    const scale = Math.min(
      targetWidth / sourceWidth,
      targetHeight / sourceHeight,
    );
    const destinationWidth = sourceWidth * scale;
    const destinationHeight = sourceHeight * scale;
    geometry = {
      kind: "destination",
      destinationX: targetX + (targetWidth - destinationWidth) / 2,
      destinationY: targetY + (targetHeight - destinationHeight) / 2,
      destinationWidth,
      destinationHeight,
    };
  } else {
    const scale = Math.max(
      targetWidth / sourceWidth,
      targetHeight / sourceHeight,
    );
    const cropWidth = targetWidth / scale;
    const cropHeight = targetHeight / scale;
    geometry = {
      kind: "source-crop",
      sourceX: (sourceWidth - cropWidth) / 2,
      sourceY: (sourceHeight - cropHeight) / 2,
      sourceWidth: cropWidth,
      sourceHeight: cropHeight,
      destinationX: targetX,
      destinationY: targetY,
      destinationWidth: targetWidth,
      destinationHeight: targetHeight,
    };
  }

  if (
    !geometryIsFinite(geometry) ||
    !isPositiveFinite(geometry.destinationWidth) ||
    !isPositiveFinite(geometry.destinationHeight) ||
    (geometry.kind === "source-crop" &&
      (!isPositiveFinite(geometry.sourceWidth) ||
        !isPositiveFinite(geometry.sourceHeight)))
  ) {
    return invariantAt(path);
  }
  return rendererSuccessV1(geometry);
}

export function drawVisualWithFitV1(
  context: SceneRendererContext2DV1,
  drawable: CanvasImageSource,
  input: VisualFitInputV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  const geometry = resolveVisualFitGeometryV1(input, path);
  if (!geometry.ok) return geometry;

  try {
    if (geometry.value.kind === "destination") {
      context.drawImage(
        drawable,
        geometry.value.destinationX,
        geometry.value.destinationY,
        geometry.value.destinationWidth,
        geometry.value.destinationHeight,
      );
    } else {
      context.drawImage(
        drawable,
        geometry.value.sourceX,
        geometry.value.sourceY,
        geometry.value.sourceWidth,
        geometry.value.sourceHeight,
        geometry.value.destinationX,
        geometry.value.destinationY,
        geometry.value.destinationWidth,
        geometry.value.destinationHeight,
      );
    }
    return rendererSuccessV1(undefined);
  } catch {
    return invariantAt(path);
  }
}

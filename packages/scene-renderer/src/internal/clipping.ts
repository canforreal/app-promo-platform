import type {
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

type RendererPathV1 = ReadonlyArray<string | number>;

function invariantAt(path: RendererPathV1): SceneRendererResultV1<void> {
  return rendererFailureV1("renderer_invariant_violation", [...path]);
}

function isPositiveFinite(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

export function clipLocalRectV1(
  context: SceneRendererContext2DV1,
  width: number,
  height: number,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (!isPositiveFinite(width) || !isPositiveFinite(height)) {
    return invariantAt(path);
  }

  try {
    context.beginPath();
    context.rect(0, 0, width, height);
    context.clip();
    return rendererSuccessV1(undefined);
  } catch {
    return invariantAt(path);
  }
}

export function clipRoundedRectV1(
  context: SceneRendererContext2DV1,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  const traced = beginRoundedRectPathV1(
    context,
    x,
    y,
    width,
    height,
    radius,
    path,
  );
  if (!traced.ok) return traced;

  try {
    context.clip();
    return rendererSuccessV1(undefined);
  } catch {
    return invariantAt(path);
  }
}

export function beginRoundedRectPathV1(
  context: SceneRendererContext2DV1,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !isPositiveFinite(width) ||
    !isPositiveFinite(height) ||
    !Number.isFinite(radius) ||
    radius < 0
  ) {
    return invariantAt(path);
  }

  const normalizedRadius = Math.min(radius, width / 2, height / 2);
  const right = x + width;
  const bottom = y + height;
  if (!Number.isFinite(right) || !Number.isFinite(bottom)) {
    return invariantAt(path);
  }

  try {
    context.beginPath();
    if (normalizedRadius === 0) {
      context.rect(x, y, width, height);
    } else {
      context.moveTo(x + normalizedRadius, y);
      context.lineTo(right - normalizedRadius, y);
      context.quadraticCurveTo(right, y, right, y + normalizedRadius);
      context.lineTo(right, bottom - normalizedRadius);
      context.quadraticCurveTo(right, bottom, right - normalizedRadius, bottom);
      context.lineTo(x + normalizedRadius, bottom);
      context.quadraticCurveTo(x, bottom, x, bottom - normalizedRadius);
      context.lineTo(x, y + normalizedRadius);
      context.quadraticCurveTo(x, y, x + normalizedRadius, y);
      context.closePath();
    }
    return rendererSuccessV1(undefined);
  } catch {
    return invariantAt(path);
  }
}

import type {
  ResolvedEffectNodeV1,
  ResolvedEffectV1,
} from "@app-promo/template-engine";

import type {
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { withCanvasStateV1 } from "./canvas-state.js";
import { clipLocalRectV1 } from "./clipping.js";
import { colorWithAlphaV1 } from "./color.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

type RendererPathV1 = ReadonlyArray<string | number>;

export const MAX_GRAIN_CELLS_V1 = 8_388_608;
export const MAX_PATTERN_PRIMITIVES_V1 = 1_048_576;

export interface EffectAxisCountsV1 {
  columns: number;
  rows: number;
}

export interface GridAxisCountsV1 {
  vertical: number;
  horizontal: number;
}

function invariantAt<T = never>(
  path: RendererPathV1,
): SceneRendererResultV1<T> {
  return rendererFailureV1("renderer_invariant_violation", [...path]);
}

function complexityAt<T = never>(
  path: RendererPathV1,
): SceneRendererResultV1<T> {
  return rendererFailureV1("effect_complexity_exceeded", [...path]);
}

function isPositiveFinite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function isUnitInterval(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1
  );
}

function isColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/iu.test(value);
}

function isNonNegativeSafeInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

function productWithinBudget(
  countX: number,
  countY: number,
  budget: number,
): boolean {
  if (!isNonNegativeSafeInteger(countX) || !isNonNegativeSafeInteger(countY)) {
    return false;
  }
  if (countX === 0 || countY === 0) return true;
  return countX <= Math.floor(budget / countY);
}

function axisCount(dimension: number, spacing: number): number {
  return Math.ceil(dimension / spacing);
}

export function resolveGrainCountsV1(
  width: number,
  height: number,
  path: RendererPathV1,
): SceneRendererResultV1<EffectAxisCountsV1> {
  const columns = Math.ceil(width);
  const rows = Math.ceil(height);
  if (!productWithinBudget(columns, rows, MAX_GRAIN_CELLS_V1)) {
    return complexityAt(path);
  }
  return rendererSuccessV1({ columns, rows });
}

export function resolveDotPatternCountsV1(
  width: number,
  height: number,
  spacing: number,
  path: RendererPathV1,
): SceneRendererResultV1<EffectAxisCountsV1> {
  const columns = axisCount(width, spacing);
  const rows = axisCount(height, spacing);
  if (!productWithinBudget(columns, rows, MAX_PATTERN_PRIMITIVES_V1)) {
    return complexityAt(path);
  }
  return rendererSuccessV1({ columns, rows });
}

export function resolveGridCountsV1(
  width: number,
  height: number,
  spacing: number,
  path: RendererPathV1,
): SceneRendererResultV1<GridAxisCountsV1> {
  const vertical = axisCount(width, spacing);
  const horizontal = axisCount(height, spacing);
  if (
    !isNonNegativeSafeInteger(vertical) ||
    !isNonNegativeSafeInteger(horizontal) ||
    !Number.isSafeInteger(vertical + horizontal) ||
    vertical + horizontal > MAX_PATTERN_PRIMITIVES_V1
  ) {
    return complexityAt(path);
  }
  return rendererSuccessV1({ vertical, horizontal });
}

export function createXorshift32V1(seed: number): () => number {
  let state = seed === 0 ? 0x6d2b79f5 : seed >>> 0;
  return () => {
    state = (state ^ (state << 13)) >>> 0;
    state = (state ^ (state >>> 17)) >>> 0;
    state = (state ^ (state << 5)) >>> 0;
    return state;
  };
}

function effectIsValid(effect: ResolvedEffectV1): boolean {
  switch (effect.type) {
    case "glow":
      return (
        isColor(effect.color) &&
        isUnitInterval(effect.intensity) &&
        typeof effect.blur === "number" &&
        Number.isFinite(effect.blur) &&
        effect.blur >= 0 &&
        effect.blur <= 500
      );
    case "grain":
      return (
        isUnitInterval(effect.amount) &&
        Number.isSafeInteger(effect.seed) &&
        effect.seed >= 0 &&
        effect.seed <= 2_147_483_647
      );
    case "dotPattern":
      return (
        isColor(effect.color) &&
        isPositiveFinite(effect.spacing) &&
        effect.spacing <= 1_000 &&
        isPositiveFinite(effect.radius) &&
        effect.radius <= 500 &&
        isUnitInterval(effect.opacity)
      );
    case "gridPattern":
      return (
        isColor(effect.color) &&
        isPositiveFinite(effect.spacing) &&
        effect.spacing <= 1_000 &&
        isPositiveFinite(effect.lineWidth) &&
        effect.lineWidth <= 100 &&
        isUnitInterval(effect.opacity)
      );
  }
  return false;
}

function normalizeIsolatedResult(
  isolated: SceneRendererResultV1<SceneRendererResultV1<void>>,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  return isolated.ok ? isolated.value : invariantAt(path);
}

function renderGlowV1(
  context: SceneRendererContext2DV1,
  node: ResolvedEffectNodeV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (node.effect.type !== "glow") return invariantAt(path);
  const effect = node.effect;
  const color = colorWithAlphaV1(effect.color, effect.intensity);
  if (color === null) return invariantAt(path);

  return normalizeIsolatedResult(
    withCanvasStateV1(context, () => {
      context.shadowOffsetX = 0;
      context.shadowOffsetY = 0;
      context.shadowBlur = effect.blur;
      context.shadowColor = color;
      context.fillStyle = color;
      context.fillRect(0, 0, node.width, node.height);
      return rendererSuccessV1(undefined);
    }),
    path,
  );
}

function renderGrainV1(
  context: SceneRendererContext2DV1,
  node: ResolvedEffectNodeV1,
  counts: EffectAxisCountsV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (node.effect.type !== "grain") return invariantAt(path);
  const advancePrng = createXorshift32V1(node.effect.seed);
  try {
    for (let row = 0; row < counts.rows; row += 1) {
      for (let column = 0; column < counts.columns; column += 1) {
        const luminance = advancePrng() & 0xff;
        context.fillStyle = `rgba(${luminance},${luminance},${luminance},${node.effect.amount * 0.35})`;
        context.fillRect(column, row, 1, 1);
      }
    }
    return rendererSuccessV1(undefined);
  } catch {
    return invariantAt(path);
  }
}

function renderDotPatternV1(
  context: SceneRendererContext2DV1,
  node: ResolvedEffectNodeV1,
  counts: EffectAxisCountsV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (node.effect.type !== "dotPattern") return invariantAt(path);
  const color = colorWithAlphaV1(node.effect.color, node.effect.opacity);
  if (color === null) return invariantAt(path);
  try {
    context.beginPath();
    for (let row = 0; row < counts.rows; row += 1) {
      const y = row * node.effect.spacing;
      for (let column = 0; column < counts.columns; column += 1) {
        const x = column * node.effect.spacing;
        context.moveTo(x + node.effect.radius, y);
        context.arc(x, y, node.effect.radius, 0, 2 * Math.PI);
      }
    }
    context.fillStyle = color;
    context.fill();
    return rendererSuccessV1(undefined);
  } catch {
    return invariantAt(path);
  }
}

function renderGridPatternV1(
  context: SceneRendererContext2DV1,
  node: ResolvedEffectNodeV1,
  counts: GridAxisCountsV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (node.effect.type !== "gridPattern") return invariantAt(path);
  const color = colorWithAlphaV1(node.effect.color, node.effect.opacity);
  if (color === null) return invariantAt(path);
  try {
    context.beginPath();
    for (let index = 0; index < counts.vertical; index += 1) {
      const x = index * node.effect.spacing;
      context.moveTo(x, 0);
      context.lineTo(x, node.height);
    }
    for (let index = 0; index < counts.horizontal; index += 1) {
      const y = index * node.effect.spacing;
      context.moveTo(0, y);
      context.lineTo(node.width, y);
    }
    context.lineWidth = node.effect.lineWidth;
    context.strokeStyle = color;
    context.lineCap = "butt";
    context.lineJoin = "miter";
    context.stroke();
    return rendererSuccessV1(undefined);
  } catch {
    return invariantAt(path);
  }
}

export function renderEffectNodeToScratchV1(
  context: SceneRendererContext2DV1,
  node: ResolvedEffectNodeV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (
    !isPositiveFinite(node.width) ||
    !isPositiveFinite(node.height) ||
    !effectIsValid(node.effect)
  ) {
    return invariantAt(path);
  }

  let counts: EffectAxisCountsV1 | GridAxisCountsV1 | null = null;
  if (node.effect.type === "grain") {
    const resolved = resolveGrainCountsV1(node.width, node.height, path);
    if (!resolved.ok) return resolved;
    counts = resolved.value;
  } else if (node.effect.type === "dotPattern") {
    const resolved = resolveDotPatternCountsV1(
      node.width,
      node.height,
      node.effect.spacing,
      path,
    );
    if (!resolved.ok) return resolved;
    counts = resolved.value;
  } else if (node.effect.type === "gridPattern") {
    const resolved = resolveGridCountsV1(
      node.width,
      node.height,
      node.effect.spacing,
      path,
    );
    if (!resolved.ok) return resolved;
    counts = resolved.value;
  }

  return normalizeIsolatedResult(
    withCanvasStateV1(context, () => {
      const clipped = clipLocalRectV1(context, node.width, node.height, path);
      if (!clipped.ok) return clipped;

      switch (node.effect.type) {
        case "glow":
          return renderGlowV1(context, node, path);
        case "grain":
          return renderGrainV1(
            context,
            node,
            counts as EffectAxisCountsV1,
            path,
          );
        case "dotPattern":
          return renderDotPatternV1(
            context,
            node,
            counts as EffectAxisCountsV1,
            path,
          );
        case "gridPattern":
          return renderGridPatternV1(
            context,
            node,
            counts as GridAxisCountsV1,
            path,
          );
      }
      return invariantAt(path);
    }),
    path,
  );
}

import type {
  ResolvedCardNodeV1,
  ResolvedImageNodeV1,
  ResolvedShapeNodeV1,
} from "@app-promo/template-engine";

import type {
  PreparedImageV1,
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { withCanvasStateV1 } from "./canvas-state.js";
import { colorWithAlphaV1 } from "./color.js";
import {
  beginRoundedRectPathV1,
  clipLocalRectV1,
  clipRoundedRectV1,
} from "./clipping.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";
import { validatePreparedImageV1 } from "./prepared-resources.js";
import { drawVisualWithFitV1 } from "./visual-fit.js";

type RendererPathV1 = ReadonlyArray<string | number>;

function invariantAt<T = never>(
  path: RendererPathV1,
): SceneRendererResultV1<T> {
  return rendererFailureV1("renderer_invariant_violation", [...path]);
}

function isPositiveFinite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function isNonNegativeFinite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isNullableNonNegativeFinite(value: unknown): value is number | null {
  return value === null || isNonNegativeFinite(value);
}

function normalizeIsolatedResult(
  isolated: SceneRendererResultV1<SceneRendererResultV1<void>>,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  return isolated.ok ? isolated.value : invariantAt(path);
}

function clipImageNodeV1(
  context: SceneRendererContext2DV1,
  node: ResolvedImageNodeV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  const localClip = clipLocalRectV1(context, node.width, node.height, path);
  if (!localClip.ok) return localClip;

  if (node.mask === "circle") {
    try {
      context.beginPath();
      context.ellipse(
        node.width / 2,
        node.height / 2,
        node.width / 2,
        node.height / 2,
        0,
        0,
        2 * Math.PI,
      );
      context.clip();
      return rendererSuccessV1(undefined);
    } catch {
      return invariantAt(path);
    }
  }

  if (node.mask === "roundedRect") {
    const radius = node.borderRadius ?? Math.min(node.width, node.height) / 8;
    return clipRoundedRectV1(
      context,
      0,
      0,
      node.width,
      node.height,
      radius,
      path,
    );
  }

  if (node.borderRadius !== null) {
    return clipRoundedRectV1(
      context,
      0,
      0,
      node.width,
      node.height,
      node.borderRadius,
      path,
    );
  }

  return rendererSuccessV1(undefined);
}

function drawImageNodeV1(
  context: SceneRendererContext2DV1,
  node: ResolvedImageNodeV1,
  preparedImage: PreparedImageV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  return drawVisualWithFitV1(
    context,
    preparedImage.drawable,
    {
      sourceWidth: preparedImage.intrinsicWidth,
      sourceHeight: preparedImage.intrinsicHeight,
      targetX: 0,
      targetY: 0,
      targetWidth: node.width,
      targetHeight: node.height,
      fit: node.fit,
    },
    path,
  );
}

export function renderImageNodeToScratchV1(
  context: SceneRendererContext2DV1,
  node: ResolvedImageNodeV1,
  preparedImage: PreparedImageV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (
    !isPositiveFinite(node.width) ||
    !isPositiveFinite(node.height) ||
    !isNullableNonNegativeFinite(node.borderRadius) ||
    !["fill", "contain", "cover"].includes(node.fit) ||
    ![null, "roundedRect", "circle"].includes(node.mask)
  ) {
    return invariantAt(path);
  }
  const prepared = validatePreparedImageV1(preparedImage, [...path, "source"]);
  if (!prepared.ok) return invariantAt(path);

  return normalizeIsolatedResult(
    withCanvasStateV1(context, () => {
      const clipped = clipImageNodeV1(context, node, path);
      if (!clipped.ok) return clipped;
      return drawImageNodeV1(context, node, prepared.value, path);
    }),
    path,
  );
}

function beginEllipsePathV1(
  context: SceneRendererContext2DV1,
  centerX: number,
  centerY: number,
  radiusX: number,
  radiusY: number,
): void {
  context.beginPath();
  context.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
}

function renderRectangleShapeV1(
  context: SceneRendererContext2DV1,
  node: ResolvedShapeNodeV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  const cornerRadius = node.cornerRadius ?? 0;
  const fillPath = beginRoundedRectPathV1(
    context,
    0,
    0,
    node.width,
    node.height,
    cornerRadius,
    path,
  );
  if (!fillPath.ok) return fillPath;
  context.fillStyle = node.fill;
  context.fill();

  const strokeWidth = node.strokeWidth ?? 1;
  const pathWidth = node.width - strokeWidth;
  const pathHeight = node.height - strokeWidth;
  if (
    node.stroke === null ||
    strokeWidth === 0 ||
    pathWidth <= 0 ||
    pathHeight <= 0
  ) {
    return rendererSuccessV1(undefined);
  }

  const inset = strokeWidth / 2;
  const strokeRadius = Math.min(
    Math.max(0, cornerRadius - inset),
    pathWidth / 2,
    pathHeight / 2,
  );
  const strokePath = beginRoundedRectPathV1(
    context,
    inset,
    inset,
    pathWidth,
    pathHeight,
    strokeRadius,
    path,
  );
  if (!strokePath.ok) return strokePath;
  context.strokeStyle = node.stroke;
  context.lineWidth = strokeWidth;
  context.lineCap = "butt";
  context.lineJoin = "miter";
  context.stroke();
  return rendererSuccessV1(undefined);
}

function renderEllipseShapeV1(
  context: SceneRendererContext2DV1,
  node: ResolvedShapeNodeV1,
): SceneRendererResultV1<void> {
  const centerX = node.width / 2;
  const centerY = node.height / 2;
  beginEllipsePathV1(context, centerX, centerY, centerX, centerY);
  context.fillStyle = node.fill;
  context.fill();

  const strokeWidth = node.strokeWidth ?? 1;
  const strokeRadiusX = (node.width - strokeWidth) / 2;
  const strokeRadiusY = (node.height - strokeWidth) / 2;
  if (
    node.stroke === null ||
    strokeWidth === 0 ||
    strokeRadiusX <= 0 ||
    strokeRadiusY <= 0
  ) {
    return rendererSuccessV1(undefined);
  }

  beginEllipsePathV1(context, centerX, centerY, strokeRadiusX, strokeRadiusY);
  context.strokeStyle = node.stroke;
  context.lineWidth = strokeWidth;
  context.lineCap = "butt";
  context.lineJoin = "miter";
  context.stroke();
  return rendererSuccessV1(undefined);
}

function renderLineShapeV1(
  context: SceneRendererContext2DV1,
  node: ResolvedShapeNodeV1,
): SceneRendererResultV1<void> {
  const strokeWidth = node.strokeWidth ?? 1;
  if (strokeWidth === 0) return rendererSuccessV1(undefined);

  context.beginPath();
  context.moveTo(0, node.height / 2);
  context.lineTo(node.width, node.height / 2);
  context.strokeStyle = node.stroke ?? node.fill;
  context.lineWidth = strokeWidth;
  context.lineCap = "butt";
  context.lineJoin = "miter";
  context.stroke();
  return rendererSuccessV1(undefined);
}

export function renderShapeNodeToScratchV1(
  context: SceneRendererContext2DV1,
  node: ResolvedShapeNodeV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (
    !isPositiveFinite(node.width) ||
    !isPositiveFinite(node.height) ||
    !isNullableNonNegativeFinite(node.strokeWidth) ||
    !isNullableNonNegativeFinite(node.cornerRadius) ||
    !["rectangle", "ellipse", "line"].includes(node.shape)
  ) {
    return invariantAt(path);
  }

  return normalizeIsolatedResult(
    withCanvasStateV1(context, () => {
      try {
        if (node.shape === "rectangle") {
          return renderRectangleShapeV1(context, node, path);
        }
        if (node.shape === "ellipse") {
          return renderEllipseShapeV1(context, node);
        }
        return renderLineShapeV1(context, node);
      } catch {
        return invariantAt(path);
      }
    }),
    path,
  );
}

function installCardShadowV1(
  context: SceneRendererContext2DV1,
  node: ResolvedCardNodeV1,
): boolean {
  context.shadowOffsetX = 0;
  context.shadowOffsetY = 0;

  if (node.shadowPreset === null || node.shadowPreset === "none") {
    context.shadowColor = "rgba(0, 0, 0, 0)";
    context.shadowBlur = 0;
    return true;
  }
  if (node.shadowPreset === "sm") {
    context.shadowColor = "rgba(0,0,0,0.20)";
    context.shadowBlur = 4;
    context.shadowOffsetY = 2;
    return true;
  }
  if (node.shadowPreset === "md") {
    context.shadowColor = "rgba(0,0,0,0.22)";
    context.shadowBlur = 12;
    context.shadowOffsetY = 6;
    return true;
  }
  if (node.shadowPreset === "lg") {
    context.shadowColor = "rgba(0,0,0,0.25)";
    context.shadowBlur = 24;
    context.shadowOffsetY = 12;
    return true;
  }

  const glowColor = colorWithAlphaV1(node.background, 0.45);
  if (glowColor === null) return false;
  context.shadowColor = glowColor;
  context.shadowBlur = 24;
  return true;
}

function resetCardShadowV1(context: SceneRendererContext2DV1): void {
  context.shadowColor = "rgba(0, 0, 0, 0)";
  context.shadowBlur = 0;
  context.shadowOffsetX = 0;
  context.shadowOffsetY = 0;
}

export function renderCardNodeToScratchV1(
  context: SceneRendererContext2DV1,
  node: ResolvedCardNodeV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (
    !isPositiveFinite(node.width) ||
    !isPositiveFinite(node.height) ||
    !isNonNegativeFinite(node.borderRadius) ||
    !isNullableNonNegativeFinite(node.borderWidth) ||
    ![null, "none", "sm", "md", "lg", "glow"].includes(node.shadowPreset)
  ) {
    return invariantAt(path);
  }

  return normalizeIsolatedResult(
    withCanvasStateV1(context, () => {
      try {
        if (!installCardShadowV1(context, node)) return invariantAt(path);
        context.fillStyle = node.background;
        const backgroundPath = beginRoundedRectPathV1(
          context,
          0,
          0,
          node.width,
          node.height,
          node.borderRadius,
          path,
        );
        if (!backgroundPath.ok) return backgroundPath;
        context.fill();
        resetCardShadowV1(context);

        const borderWidth = node.borderWidth ?? 1;
        const pathWidth = node.width - borderWidth;
        const pathHeight = node.height - borderWidth;
        if (
          node.borderColor === null ||
          borderWidth === 0 ||
          pathWidth <= 0 ||
          pathHeight <= 0
        ) {
          return rendererSuccessV1(undefined);
        }

        const inset = borderWidth / 2;
        const radius = Math.min(
          Math.max(0, node.borderRadius - inset),
          pathWidth / 2,
          pathHeight / 2,
        );
        const borderPath = beginRoundedRectPathV1(
          context,
          inset,
          inset,
          pathWidth,
          pathHeight,
          radius,
          path,
        );
        if (!borderPath.ok) return borderPath;
        context.strokeStyle = node.borderColor;
        context.lineWidth = borderWidth;
        context.lineCap = "butt";
        context.lineJoin = "miter";
        context.stroke();
        return rendererSuccessV1(undefined);
      } catch {
        return invariantAt(path);
      }
    }),
    path,
  );
}

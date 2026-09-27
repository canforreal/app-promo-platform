import type {
  ResolvedDeviceNodeV1,
  ResolvedMediaSourceV1,
  ResolvedVideoNodeV1,
} from "@app-promo/template-engine";

import type {
  PreparedDeviceAssetV1,
  PreparedImageV1,
  PreparedVideoFrameV1,
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { withCanvasStateV1 } from "./canvas-state.js";
import { clipLocalRectV1, clipRoundedRectV1 } from "./clipping.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";
import {
  resolvePreparedDeviceScreenGeometryV1,
  validatePreparedDeviceAssetV1,
  validatePreparedImageV1,
  validatePreparedVideoFrameV1,
} from "./prepared-resources.js";
import { drawVisualWithFitV1 } from "./visual-fit.js";

type RendererPathV1 = ReadonlyArray<string | number>;
export type PreparedDeviceScreenVisualV1 =
  PreparedImageV1 | PreparedVideoFrameV1;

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

function isFit(value: unknown): value is "fill" | "contain" | "cover" {
  return value === "fill" || value === "contain" || value === "cover";
}

function normalizeIsolatedResult(
  isolated: SceneRendererResultV1<SceneRendererResultV1<void>>,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  return isolated.ok ? isolated.value : invariantAt(path);
}

function resolvedMediaType(
  source: ResolvedMediaSourceV1,
): "image" | "video" | "audio" {
  return source.source === "templateAsset"
    ? source.mediaType
    : source.media.mediaType;
}

function videoNodeIsValid(node: ResolvedVideoNodeV1): boolean {
  return (
    isPositiveFinite(node.width) &&
    isPositiveFinite(node.height) &&
    isFit(node.fit) &&
    isNonNegativeFinite(node.requestedPlaybackMs) &&
    typeof node.loop === "boolean" &&
    typeof node.muted === "boolean"
  );
}

export function renderVideoNodeToScratchV1(
  context: SceneRendererContext2DV1,
  node: ResolvedVideoNodeV1,
  preparedFrame: PreparedVideoFrameV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (!videoNodeIsValid(node)) return invariantAt(path);
  const prepared = validatePreparedVideoFrameV1(preparedFrame, [
    ...path,
    "source",
  ]);
  if (!prepared.ok) return invariantAt(path);

  return normalizeIsolatedResult(
    withCanvasStateV1(context, () => {
      const clipped = clipLocalRectV1(context, node.width, node.height, path);
      if (!clipped.ok) return clipped;
      return drawVisualWithFitV1(
        context,
        prepared.value.drawable,
        {
          sourceWidth: prepared.value.intrinsicWidth,
          sourceHeight: prepared.value.intrinsicHeight,
          targetX: 0,
          targetY: 0,
          targetWidth: node.width,
          targetHeight: node.height,
          fit: node.fit,
        },
        path,
      );
    }),
    path,
  );
}

function devicePlaybackIsValid(
  node: ResolvedDeviceNodeV1,
  mediaType: "image" | "video" | "audio",
): boolean {
  if (mediaType === "image") return node.screenPlayback === null;
  if (mediaType === "audio" || node.screenPlayback === null) return false;
  return (
    isNonNegativeFinite(node.screenPlayback.requestedPlaybackMs) &&
    typeof node.screenPlayback.loop === "boolean" &&
    typeof node.screenPlayback.muted === "boolean"
  );
}

function validatePreparedScreenVisualV1(
  mediaType: "image" | "video" | "audio",
  preparedScreen: PreparedDeviceScreenVisualV1,
  path: RendererPathV1,
): SceneRendererResultV1<PreparedDeviceScreenVisualV1> {
  if (mediaType === "image") {
    const image = validatePreparedImageV1(preparedScreen, [...path]);
    return image.ok ? image : invariantAt(path);
  }
  if (mediaType === "video") {
    const video = validatePreparedVideoFrameV1(preparedScreen, [...path]);
    return video.ok ? video : invariantAt(path);
  }
  return invariantAt(path);
}

function drawDeviceScreenV1(
  context: SceneRendererContext2DV1,
  node: ResolvedDeviceNodeV1,
  preparedDevice: PreparedDeviceAssetV1,
  preparedScreen: PreparedDeviceScreenVisualV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  const geometry = resolvePreparedDeviceScreenGeometryV1(
    preparedDevice.screen,
    node.width,
    node.height,
  );
  if (
    !Number.isFinite(geometry.x) ||
    !Number.isFinite(geometry.y) ||
    !isPositiveFinite(geometry.width) ||
    !isPositiveFinite(geometry.height) ||
    !isNonNegativeFinite(geometry.cornerRadius)
  ) {
    return invariantAt(path);
  }

  const isolated = withCanvasStateV1(context, () => {
    const clipped = clipRoundedRectV1(
      context,
      geometry.x,
      geometry.y,
      geometry.width,
      geometry.height,
      geometry.cornerRadius,
      path,
    );
    if (!clipped.ok) return clipped;
    return drawVisualWithFitV1(
      context,
      preparedScreen.drawable,
      {
        sourceWidth: preparedScreen.intrinsicWidth,
        sourceHeight: preparedScreen.intrinsicHeight,
        targetX: geometry.x,
        targetY: geometry.y,
        targetWidth: geometry.width,
        targetHeight: geometry.height,
        fit: node.screenFit,
      },
      path,
    );
  });
  return normalizeIsolatedResult(isolated, path);
}

export function renderDeviceNodeToScratchV1(
  context: SceneRendererContext2DV1,
  node: ResolvedDeviceNodeV1,
  preparedDevice: PreparedDeviceAssetV1,
  preparedScreen: PreparedDeviceScreenVisualV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (
    !isPositiveFinite(node.width) ||
    !isPositiveFinite(node.height) ||
    !isFit(node.screenFit)
  ) {
    return invariantAt(path);
  }

  let mediaType: "image" | "video" | "audio";
  try {
    mediaType = resolvedMediaType(node.screenSource);
  } catch {
    return invariantAt(path);
  }
  if (!devicePlaybackIsValid(node, mediaType)) return invariantAt(path);

  const device = validatePreparedDeviceAssetV1(preparedDevice, [
    ...path,
    "device",
  ]);
  if (!device.ok) return invariantAt(path);
  const screen = validatePreparedScreenVisualV1(
    mediaType,
    preparedScreen,
    path,
  );
  if (!screen.ok) return screen;

  return normalizeIsolatedResult(
    withCanvasStateV1(context, () => {
      const screenDraw = drawDeviceScreenV1(
        context,
        node,
        device.value,
        screen.value,
        path,
      );
      if (!screenDraw.ok) return screenDraw;

      try {
        context.drawImage(
          device.value.frameDrawable.drawable,
          0,
          0,
          node.width,
          node.height,
        );
        return rendererSuccessV1(undefined);
      } catch {
        return invariantAt(path);
      }
    }),
    path,
  );
}

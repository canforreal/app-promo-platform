import type {
  PreparedDeviceAssetV1,
  PreparedDeviceScreenGeometryV1,
  PreparedFontV1,
  PreparedImageV1,
  PreparedVideoFrameV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

interface PreparedDeviceScreenPixelsV1 {
  x: number;
  y: number;
  width: number;
  height: number;
  cornerRadius: number;
}

interface PreparedDrawableSnapshotV1 {
  drawable: CanvasImageSource;
  intrinsicWidth: number;
  intrinsicHeight: number;
  originClean: true;
}

function isObject(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === "object" && value !== null;
}

function isPositiveFinite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function hasDrawable(value: unknown): boolean {
  return (
    (typeof value === "object" && value !== null) || typeof value === "function"
  );
}

function hasExactKeys(
  value: Record<PropertyKey, unknown>,
  keys: string[],
): boolean {
  try {
    const actual = Object.keys(value).sort();
    return (
      actual.length === keys.length &&
      actual.every((key, index) => key === keys[index])
    );
  } catch {
    return false;
  }
}

function validateDrawableFields(
  value: Record<PropertyKey, unknown>,
  path: Array<string | number>,
  unavailableCode: "resource_unavailable" | "video_frame_unavailable",
): SceneRendererResultV1<PreparedDrawableSnapshotV1> {
  const drawable = value.drawable;
  const originClean = value.originClean;
  const intrinsicWidth = value.intrinsicWidth;
  const intrinsicHeight = value.intrinsicHeight;
  if (!hasDrawable(drawable)) {
    return rendererFailureV1(unavailableCode, path);
  }
  if (originClean !== true) {
    return rendererFailureV1("unsafe_canvas_resource", path);
  }
  if (!isPositiveFinite(intrinsicWidth) || !isPositiveFinite(intrinsicHeight)) {
    return rendererFailureV1("resource_type_mismatch", path);
  }
  return rendererSuccessV1({
    drawable: drawable as CanvasImageSource,
    intrinsicWidth,
    intrinsicHeight,
    originClean,
  });
}

export function validatePreparedImageV1(
  value: unknown,
  path: Array<string | number>,
): SceneRendererResultV1<PreparedImageV1> {
  try {
    if (!isObject(value))
      return rendererFailureV1("resource_unavailable", path);
    if (
      !hasExactKeys(value, [
        "drawable",
        "intrinsicHeight",
        "intrinsicWidth",
        "mediaType",
        "originClean",
      ])
    ) {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    const mediaType = value.mediaType;
    if (mediaType !== "image") {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    const drawable = validateDrawableFields(
      value,
      path,
      "resource_unavailable",
    );
    if (!drawable.ok) return drawable;
    return rendererSuccessV1({ ...drawable.value, mediaType });
  } catch {
    return rendererFailureV1("resource_type_mismatch", path);
  }
}

export function validatePreparedVideoFrameV1(
  value: unknown,
  path: Array<string | number>,
): SceneRendererResultV1<PreparedVideoFrameV1> {
  try {
    if (!isObject(value)) {
      return rendererFailureV1("video_frame_unavailable", path);
    }
    if (
      !hasExactKeys(value, [
        "drawable",
        "intrinsicHeight",
        "intrinsicWidth",
        "mediaType",
        "originClean",
        "resolvedPlaybackMs",
      ])
    ) {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    const mediaType = value.mediaType;
    if (mediaType !== "video") {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    const drawable = validateDrawableFields(
      value,
      path,
      "video_frame_unavailable",
    );
    if (!drawable.ok) return drawable;
    const resolvedPlaybackMs = value.resolvedPlaybackMs;
    if (
      typeof resolvedPlaybackMs !== "number" ||
      !Number.isFinite(resolvedPlaybackMs) ||
      resolvedPlaybackMs < 0
    ) {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    return rendererSuccessV1({
      ...drawable.value,
      mediaType,
      resolvedPlaybackMs,
    });
  } catch {
    return rendererFailureV1("resource_type_mismatch", path);
  }
}

export function validatePreparedFontV1(
  value: unknown,
  path: Array<string | number>,
): SceneRendererResultV1<PreparedFontV1> {
  try {
    if (!isObject(value) || !hasExactKeys(value, ["cssFamily", "ready"])) {
      return rendererFailureV1("font_unavailable", path);
    }
    const cssFamily = value.cssFamily;
    const ready = value.ready;
    if (
      typeof cssFamily !== "string" ||
      cssFamily.trim().length === 0 ||
      ready !== true
    ) {
      return rendererFailureV1("font_unavailable", path);
    }
    return rendererSuccessV1({ cssFamily, ready });
  } catch {
    return rendererFailureV1("font_unavailable", path);
  }
}

export function isPreparedDeviceScreenGeometryV1(
  value: unknown,
): value is PreparedDeviceScreenGeometryV1 {
  return snapshotPreparedDeviceScreenGeometryV1(value) !== null;
}

function snapshotPreparedDeviceScreenGeometryV1(
  value: unknown,
): PreparedDeviceScreenGeometryV1 | null {
  try {
    if (!isObject(value)) return null;
    if (
      !hasExactKeys(value, [
        "cornerRadiusRatio",
        "heightRatio",
        "widthRatio",
        "xRatio",
        "yRatio",
      ])
    ) {
      return null;
    }
    const { xRatio, yRatio, widthRatio, heightRatio, cornerRadiusRatio } =
      value;
    if (
      typeof xRatio !== "number" ||
      typeof yRatio !== "number" ||
      typeof widthRatio !== "number" ||
      typeof heightRatio !== "number" ||
      typeof cornerRadiusRatio !== "number" ||
      !Number.isFinite(xRatio) ||
      !Number.isFinite(yRatio) ||
      !Number.isFinite(widthRatio) ||
      !Number.isFinite(heightRatio) ||
      !Number.isFinite(cornerRadiusRatio)
    ) {
      return null;
    }
    if (
      xRatio >= 0 &&
      xRatio < 1 &&
      yRatio >= 0 &&
      yRatio < 1 &&
      widthRatio > 0 &&
      widthRatio <= 1 &&
      heightRatio > 0 &&
      heightRatio <= 1 &&
      xRatio + widthRatio <= 1 &&
      yRatio + heightRatio <= 1 &&
      cornerRadiusRatio >= 0 &&
      cornerRadiusRatio <= 0.5
    ) {
      return { xRatio, yRatio, widthRatio, heightRatio, cornerRadiusRatio };
    }
    return null;
  } catch {
    return null;
  }
}

export function validatePreparedDeviceAssetV1(
  value: unknown,
  path: Array<string | number>,
): SceneRendererResultV1<PreparedDeviceAssetV1> {
  try {
    if (!isObject(value) || !("frameDrawable" in value)) {
      return rendererFailureV1("resource_unavailable", path);
    }
    if (!hasExactKeys(value, ["frameDrawable", "screen"])) {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    const frameDrawable = value.frameDrawable;
    const screenValue = value.screen;
    const frame = validatePreparedImageV1(frameDrawable, path);
    if (!frame.ok) return frame;
    const screen = snapshotPreparedDeviceScreenGeometryV1(screenValue);
    if (screen === null) {
      return rendererFailureV1("resource_type_mismatch", path);
    }
    return rendererSuccessV1({ frameDrawable: frame.value, screen });
  } catch {
    return rendererFailureV1("resource_type_mismatch", path);
  }
}

export function resolvePreparedDeviceScreenGeometryV1(
  screen: PreparedDeviceScreenGeometryV1,
  nodeWidth: number,
  nodeHeight: number,
): PreparedDeviceScreenPixelsV1 {
  const width = screen.widthRatio * nodeWidth;
  const height = screen.heightRatio * nodeHeight;
  return {
    x: screen.xRatio * nodeWidth,
    y: screen.yRatio * nodeHeight,
    width,
    height,
    cornerRadius: screen.cornerRadiusRatio * Math.min(width, height),
  };
}

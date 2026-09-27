import type {
  SceneRendererCanvasSurfaceV1,
  SceneRendererContext2DV1,
  SceneRendererSurfaceFactoryV1,
} from "@app-promo/scene-renderer";

import type {
  BrowserPreviewBackingSizeReceiptV1,
  BrowserPreviewCanvasCapabilityV1,
  BrowserPreviewCanvasEnvironmentV1,
  BrowserPreviewContainSizeV1,
  BrowserPreviewHostResultV1,
} from "./contracts.js";
import { BrowserPreviewHostOperationErrorV1, hostFailureV1 } from "./errors.js";

const MAX_LOGICAL_CANVAS_DIMENSION_V1 = 16_384;

function isObject(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === "object" && value !== null;
}

function hasValidLogicalDimension(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0 &&
    value <= MAX_LOGICAL_CANVAS_DIMENSION_V1
  );
}

function readCanvasContextV1(
  canvas: unknown,
): BrowserPreviewHostResultV1<SceneRendererCanvasSurfaceV1> {
  try {
    if (!isObject(canvas)) {
      return hostFailureV1("unsupported_canvas_environment");
    }
    const getContext = canvas.getContext;
    if (typeof getContext !== "function") {
      return hostFailureV1("unsupported_canvas_environment");
    }
    const context: unknown = getContext.call(canvas, "2d");
    if (!isObject(context) || context.canvas !== canvas) {
      return hostFailureV1("unsupported_canvas_environment");
    }
    return {
      ok: true,
      value: {
        canvas: canvas as unknown as HTMLCanvasElement,
        context: context as unknown as SceneRendererContext2DV1,
      },
    };
  } catch {
    return hostFailureV1("canvas_operation_failed");
  }
}

export function createDocumentCanvasEnvironmentV1(documentLike: {
  createElement(tagName: "canvas"): HTMLCanvasElement;
}): BrowserPreviewCanvasEnvironmentV1 {
  return {
    createCanvas(): HTMLCanvasElement {
      try {
        const createElement = documentLike.createElement;
        if (typeof createElement !== "function") {
          throw new BrowserPreviewHostOperationErrorV1(
            "unsupported_canvas_environment",
          );
        }
        return createElement.call(documentLike, "canvas");
      } catch (error: unknown) {
        if (error instanceof BrowserPreviewHostOperationErrorV1) throw error;
        throw new BrowserPreviewHostOperationErrorV1("canvas_operation_failed");
      }
    },
  };
}

export function createBrowserDisplayCanvasTargetV1(
  canvas: HTMLCanvasElement,
): BrowserPreviewHostResultV1<SceneRendererCanvasSurfaceV1> {
  return readCanvasContextV1(canvas);
}

export function ensureBrowserCanvasBackingSizeV1(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
): BrowserPreviewHostResultV1<BrowserPreviewBackingSizeReceiptV1> {
  if (!hasValidLogicalDimension(width) || !hasValidLogicalDimension(height)) {
    return hostFailureV1("invalid_canvas_dimensions");
  }

  try {
    const widthChanged = canvas.width !== width;
    const heightChanged = canvas.height !== height;
    if (widthChanged) canvas.width = width;
    if (heightChanged) canvas.height = height;
    if (canvas.width !== width || canvas.height !== height) {
      return hostFailureV1("canvas_operation_failed");
    }
    return {
      ok: true,
      value: {
        resized: widthChanged || heightChanged,
        widthChanged,
        heightChanged,
      },
    };
  } catch {
    return hostFailureV1("canvas_operation_failed");
  }
}

export function resolveBrowserContainSizeV1(
  logicalWidth: number,
  logicalHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): BrowserPreviewHostResultV1<BrowserPreviewContainSizeV1> {
  if (
    !hasValidLogicalDimension(logicalWidth) ||
    !hasValidLogicalDimension(logicalHeight)
  ) {
    return hostFailureV1("invalid_canvas_dimensions");
  }
  if (!Number.isFinite(viewportWidth) || !Number.isFinite(viewportHeight)) {
    return hostFailureV1("invalid_viewport");
  }
  if (viewportWidth <= 0 || viewportHeight <= 0) {
    return {
      ok: true,
      value: { scale: 0, displayWidth: 0, displayHeight: 0 },
    };
  }

  const scale = Math.min(
    viewportWidth / logicalWidth,
    viewportHeight / logicalHeight,
  );
  const displayWidth = Math.min(viewportWidth, logicalWidth * scale);
  const displayHeight = Math.min(viewportHeight, logicalHeight * scale);
  if (
    !Number.isFinite(scale) ||
    !Number.isFinite(displayWidth) ||
    !Number.isFinite(displayHeight)
  ) {
    return hostFailureV1("invalid_viewport");
  }
  return { ok: true, value: { scale, displayWidth, displayHeight } };
}

export function createBrowserCanvasSurfaceFactoryV1(
  environment: BrowserPreviewCanvasEnvironmentV1,
): SceneRendererSurfaceFactoryV1 {
  return {
    create(width: number, height: number) {
      if (
        !hasValidLogicalDimension(width) ||
        !hasValidLogicalDimension(height)
      ) {
        throw new BrowserPreviewHostOperationErrorV1(
          "invalid_canvas_dimensions",
        );
      }

      let canvas: HTMLCanvasElement;
      try {
        const createCanvas = environment.createCanvas;
        if (typeof createCanvas !== "function") {
          throw new BrowserPreviewHostOperationErrorV1(
            "unsupported_canvas_environment",
          );
        }
        canvas = createCanvas.call(environment);
      } catch (error: unknown) {
        if (error instanceof BrowserPreviewHostOperationErrorV1) throw error;
        throw new BrowserPreviewHostOperationErrorV1("canvas_operation_failed");
      }

      const resized = ensureBrowserCanvasBackingSizeV1(canvas, width, height);
      if (!resized.ok) {
        throw new BrowserPreviewHostOperationErrorV1(resized.error.code);
      }
      const surface = readCanvasContextV1(canvas);
      if (!surface.ok) {
        throw new BrowserPreviewHostOperationErrorV1(surface.error.code);
      }

      const release = (): void => undefined;
      return { ...surface.value, release };
    },
  };
}

export function inspectBrowserCanvasCapabilityV1(
  environment: BrowserPreviewCanvasEnvironmentV1,
): BrowserPreviewHostResultV1<BrowserPreviewCanvasCapabilityV1> {
  try {
    const surface = createBrowserCanvasSurfaceFactoryV1(environment).create(
      1,
      1,
    );
    surface.release();
    return { ok: true, value: { supported: true } };
  } catch (error: unknown) {
    if (error instanceof BrowserPreviewHostOperationErrorV1) {
      return hostFailureV1(error.code);
    }
    return hostFailureV1("canvas_operation_failed");
  }
}

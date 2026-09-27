import type {
  SceneRendererCanvasSurfaceV1,
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

export function withCanvasStateV1<T>(
  context: SceneRendererContext2DV1,
  operation: () => T,
): SceneRendererResultV1<T> {
  let saved = false;
  let value: T | undefined;
  let failed = false;

  try {
    context.save();
    saved = true;
    value = operation();
  } catch {
    failed = true;
  } finally {
    if (saved) {
      try {
        context.restore();
      } catch {
        failed = true;
      }
    }
  }

  if (failed) return rendererFailureV1("renderer_invariant_violation");
  return rendererSuccessV1(value as T);
}

export function clearCanvasToTransparentV1(
  surface: SceneRendererCanvasSurfaceV1,
): SceneRendererResultV1<void> {
  return withCanvasStateV1(surface.context, () => {
    surface.context.setTransform(1, 0, 0, 1, 0, 0);
    surface.context.globalAlpha = 1;
    surface.context.globalCompositeOperation = "source-over";
    surface.context.filter = "none";
    surface.context.clearRect(
      0,
      0,
      surface.canvas.width,
      surface.canvas.height,
    );
  });
}

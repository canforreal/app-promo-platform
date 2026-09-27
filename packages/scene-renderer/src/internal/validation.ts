import {
  SCENE_GRAPH_VERSION,
  resolvedSceneGraphV1Schema,
  type ResolvedSceneGraphV1,
} from "@app-promo/template-engine";

import type {
  SceneRendererCanvasSurfaceV1,
  SceneRendererResultV1,
  SceneRendererTemporarySurfaceV1,
} from "../public-contracts.js";
import { hasRequiredCanvasCapabilitiesV1 } from "./canvas-capabilities.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

function isObject(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === "object" && value !== null;
}

function readThen(value: unknown): unknown {
  if (!isObject(value)) return undefined;
  try {
    return value.then;
  } catch {
    return true;
  }
}

function consumeThenable(value: unknown): void {
  try {
    void Promise.resolve(value).catch(() => undefined);
  } catch {
    // Access/call failures are intentionally contained at the renderer boundary.
  }
}

function hasCanvasShape(
  value: unknown,
): value is { width: number; height: number } {
  return (
    isObject(value) &&
    typeof value.width === "number" &&
    typeof value.height === "number"
  );
}

export function validateSceneGraphV1(
  graph: unknown,
): SceneRendererResultV1<ResolvedSceneGraphV1> {
  try {
    const parsed = resolvedSceneGraphV1Schema.safeParse(graph);
    if (!parsed.success) {
      const firstPath = parsed.error.issues[0]?.path;
      return rendererFailureV1(
        "invalid_scene_graph",
        firstPath === undefined
          ? null
          : firstPath.filter(
              (part): part is string | number =>
                typeof part === "string" || typeof part === "number",
            ),
      );
    }
    if (parsed.data.sceneGraphVersion !== SCENE_GRAPH_VERSION) {
      return rendererFailureV1("invalid_scene_graph", ["sceneGraphVersion"]);
    }
    return rendererSuccessV1(parsed.data);
  } catch {
    return rendererFailureV1("invalid_scene_graph");
  }
}

export function validateSceneGraphForRendererV1(
  graph: ResolvedSceneGraphV1,
): SceneRendererResultV1<ResolvedSceneGraphV1> {
  const expectedSceneCount = graph.transition === null ? 1 : 2;
  if (graph.activeScenes.length !== expectedSceneCount) {
    return rendererFailureV1("invalid_scene_graph", ["activeScenes"]);
  }

  if (graph.transition !== null) {
    if (graph.activeScenes[0]?.sceneId !== graph.transition.fromSceneId) {
      return rendererFailureV1("invalid_scene_graph", [
        "transition",
        "fromSceneId",
      ]);
    }
    if (graph.activeScenes[1]?.sceneId !== graph.transition.toSceneId) {
      return rendererFailureV1("invalid_scene_graph", [
        "transition",
        "toSceneId",
      ]);
    }
  }

  return rendererSuccessV1(graph);
}

export function validateCanvasTargetV1(
  target: unknown,
  width: number,
  height: number,
): SceneRendererResultV1<SceneRendererCanvasSurfaceV1> {
  try {
    if (!isObject(target) || !("canvas" in target) || !("context" in target)) {
      return rendererFailureV1("invalid_render_target");
    }
    const { canvas, context } = target;
    if (!hasCanvasShape(canvas)) {
      return rendererFailureV1("invalid_render_target");
    }
    if (canvas.width !== width || canvas.height !== height) {
      return rendererFailureV1("invalid_render_target");
    }
    if (!isObject(context) || context.canvas !== canvas) {
      return rendererFailureV1("invalid_render_target");
    }
    if (!hasRequiredCanvasCapabilitiesV1(context)) {
      return rendererFailureV1("unsupported_canvas_environment");
    }
    return rendererSuccessV1({
      canvas: canvas as SceneRendererCanvasSurfaceV1["canvas"],
      context: context as unknown as SceneRendererCanvasSurfaceV1["context"],
    });
  } catch {
    return rendererFailureV1("invalid_render_target");
  }
}

export function acquireTemporarySurfaceV1(
  factory: unknown,
  width: number,
  height: number,
): SceneRendererResultV1<SceneRendererTemporarySurfaceV1> {
  let surface: unknown;
  try {
    if (!isObject(factory)) {
      return rendererFailureV1("unsupported_canvas_environment");
    }
    const create = factory.create;
    if (typeof create !== "function") {
      return rendererFailureV1("unsupported_canvas_environment");
    }
    surface = create.call(factory, width, height);
  } catch {
    return rendererFailureV1("unsupported_canvas_environment");
  }

  try {
    const then = readThen(surface);
    if (then === true || typeof then === "function") {
      consumeThenable(surface);
      return rendererFailureV1("unsupported_canvas_environment");
    }
    if (
      !isObject(surface) ||
      !("canvas" in surface) ||
      !("context" in surface)
    ) {
      return rendererFailureV1("unsupported_canvas_environment");
    }
    const { canvas, context } = surface;
    const release = surface.release;
    if (
      !hasCanvasShape(canvas) ||
      canvas.width !== width ||
      canvas.height !== height ||
      !isObject(context) ||
      context.canvas !== canvas ||
      !hasRequiredCanvasCapabilitiesV1(context) ||
      typeof release !== "function"
    ) {
      return rendererFailureV1("unsupported_canvas_environment");
    }

    return rendererSuccessV1({
      canvas: canvas as SceneRendererTemporarySurfaceV1["canvas"],
      context: context as unknown as SceneRendererTemporarySurfaceV1["context"],
      release: () => release.call(surface) as void,
    });
  } catch {
    return rendererFailureV1("unsupported_canvas_environment");
  }
}

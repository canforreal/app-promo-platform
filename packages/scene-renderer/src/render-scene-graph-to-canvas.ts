import type { ResolvedSceneGraphV1 } from "@app-promo/template-engine";

import type {
  SceneRendererCanvasSurfaceV1,
  SceneRendererRenderInputV1,
  SceneRendererRenderReceiptV1,
  SceneRendererResultV1,
  SceneRendererTemporarySurfaceV1,
} from "./public-contracts.js";
import {
  clearCanvasToTransparentV1,
  withCanvasStateV1,
} from "./internal/canvas-state.js";
import { renderVisualLayersToSceneV1 } from "./internal/common-node.js";
import { rendererFailureV1, rendererSuccessV1 } from "./internal/errors.js";
import { dispatchPreparedNodeV1 } from "./internal/node-dispatch.js";
import { prepareSceneGraphResourcesV1 } from "./internal/resource-preparation.js";
import { compositeSceneSurfacesV1 } from "./internal/scene-transition-compositor.js";
import { releaseTemporarySurfacesV1 } from "./internal/surface-lifecycle.js";
import {
  acquireTemporarySurfaceV1,
  validateCanvasTargetV1,
  validateSceneGraphForRendererV1,
  validateSceneGraphV1,
} from "./internal/validation.js";

function cancelled<T = never>(): SceneRendererResultV1<T> {
  return rendererFailureV1("render_cancelled");
}

function invariant<T = never>(): SceneRendererResultV1<T> {
  return rendererFailureV1("renderer_invariant_violation");
}

function isAborted(signal: AbortSignal | undefined): boolean {
  return signal?.aborted === true;
}

function commitScenesV1(
  target: SceneRendererCanvasSurfaceV1,
  sceneSurfaces: readonly SceneRendererCanvasSurfaceV1[],
  graph: ResolvedSceneGraphV1,
): SceneRendererResultV1<void> {
  let clearCompleted = false;
  const committed = withCanvasStateV1(target.context, () => {
    target.context.setTransform(1, 0, 0, 1, 0, 0);
    target.context.globalAlpha = 1;
    target.context.globalCompositeOperation = "source-over";
    target.context.filter = "none";
    target.context.clearRect(0, 0, graph.canvas.width, graph.canvas.height);
    clearCompleted = true;
    return compositeSceneSurfacesV1({
      destinationSurface: target,
      sceneSurfaces,
      transition: graph.transition,
      width: graph.canvas.width,
      height: graph.canvas.height,
      path: ["transition"],
    });
  });

  const result = committed.ok ? committed.value : invariant<void>();
  if (result.ok) return result;
  if (clearCompleted) void clearCanvasToTransparentV1(target);
  return invariant();
}

function successReceipt(
  graph: ResolvedSceneGraphV1,
): SceneRendererResultV1<SceneRendererRenderReceiptV1> {
  return rendererSuccessV1({
    sceneGraphVersion: "1.1",
    renderedTimeMs: graph.timeMs,
    width: graph.canvas.width,
    height: graph.canvas.height,
  });
}

export async function renderSceneGraphToCanvasV1(
  input: SceneRendererRenderInputV1,
): Promise<SceneRendererResultV1<SceneRendererRenderReceiptV1>> {
  if (isAborted(input.signal)) return cancelled();

  const parsed = validateSceneGraphV1(input.graph);
  if (!parsed.ok) return parsed;
  const semantic = validateSceneGraphForRendererV1(parsed.value);
  if (!semantic.ok) return semantic;
  const graph = semantic.value;

  const target = validateCanvasTargetV1(
    input.target,
    graph.canvas.width,
    graph.canvas.height,
  );
  if (!target.ok) return target;

  if (isAborted(input.signal)) return cancelled();

  const acquired: SceneRendererTemporarySurfaceV1[] = [];
  let result: SceneRendererResultV1<SceneRendererRenderReceiptV1>;

  try {
    const requiredSurfaceCount = graph.activeScenes.length + 1;
    let acquisitionFailure: SceneRendererResultV1<never> | undefined;
    for (let index = 0; index < requiredSurfaceCount; index += 1) {
      const surface = acquireTemporarySurfaceV1(
        input.surfaceFactory,
        graph.canvas.width,
        graph.canvas.height,
      );
      if (!surface.ok) {
        acquisitionFailure = surface;
        break;
      }
      acquired.push(surface.value);
    }

    if (acquisitionFailure !== undefined) {
      result = acquisitionFailure;
    } else {
      const prepared = await prepareSceneGraphResourcesV1(
        graph,
        input.resourceProvider,
        input.signal,
      );
      if (!prepared.ok) {
        result = prepared;
      } else if (isAborted(input.signal)) {
        result = cancelled();
      } else {
        const scratch = acquired[0];
        if (scratch === undefined) {
          result = invariant();
        } else {
          let populationFailure: SceneRendererResultV1<void> | undefined;
          const sceneSurfaces: SceneRendererCanvasSurfaceV1[] = [];
          for (const [sceneIndex, scene] of graph.activeScenes.entries()) {
            const sceneSurface = acquired[sceneIndex + 1];
            const sceneResources = prepared.value[sceneIndex];
            if (sceneSurface === undefined || sceneResources === undefined) {
              populationFailure = invariant();
              break;
            }
            sceneSurfaces.push(sceneSurface);
            const populated = renderVisualLayersToSceneV1({
              sceneSurface,
              scratchSurface: scratch,
              layers: scene.layers,
              scenePath: ["activeScenes", sceneIndex],
              drawNode(context, node, path) {
                const layerIndex = path.at(-1);
                const nodeResources =
                  typeof layerIndex === "number"
                    ? sceneResources[layerIndex]
                    : undefined;
                return nodeResources === undefined
                  ? rendererFailureV1("renderer_invariant_violation", [...path])
                  : dispatchPreparedNodeV1(context, node, nodeResources, path);
              },
            });
            if (!populated.ok) {
              populationFailure = populated;
              break;
            }
          }

          if (populationFailure !== undefined) {
            result = populationFailure.ok
              ? invariant()
              : { ok: false, error: populationFailure.error };
          } else if (isAborted(input.signal)) {
            result = cancelled();
          } else {
            const committed = commitScenesV1(
              target.value,
              sceneSurfaces,
              graph,
            );
            result = committed.ok
              ? successReceipt(graph)
              : { ok: false, error: committed.error };
          }
        }
      }
    }
  } catch {
    result = invariant();
  }

  const releaseFailed = releaseTemporarySurfacesV1(acquired);
  if (!releaseFailed) return result;
  if (!result.ok) return result;
  void clearCanvasToTransparentV1(target.value);
  return invariant();
}

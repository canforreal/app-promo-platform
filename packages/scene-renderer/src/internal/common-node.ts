import type { ResolvedVisualNodeV1 } from "@app-promo/template-engine";

import type {
  SceneRendererCanvasSurfaceV1,
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import {
  clearCanvasToTransparentV1,
  withCanvasStateV1,
} from "./canvas-state.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";

type RendererPathV1 = ReadonlyArray<string | number>;

export type DrawResolvedNodeToScratchV1 = (
  context: SceneRendererContext2DV1,
  node: ResolvedVisualNodeV1,
  path: RendererPathV1,
) => SceneRendererResultV1<void>;

interface NodeStageInputV1 {
  node: ResolvedVisualNodeV1;
  path: RendererPathV1;
}

interface DrawNodeToScratchInputV1 extends NodeStageInputV1 {
  scratchSurface: SceneRendererCanvasSurfaceV1;
  drawNode: DrawResolvedNodeToScratchV1;
}

interface CompositeNodeScratchInputV1 extends NodeStageInputV1 {
  sceneSurface: SceneRendererCanvasSurfaceV1;
  scratchSurface: SceneRendererCanvasSurfaceV1;
}

export interface RenderVisualLayersToSceneInputV1 {
  sceneSurface: SceneRendererCanvasSurfaceV1;
  scratchSurface: SceneRendererCanvasSurfaceV1;
  layers: readonly ResolvedVisualNodeV1[];
  scenePath: RendererPathV1;
  drawNode: DrawResolvedNodeToScratchV1;
}

function invariantAt<T = never>(
  path: RendererPathV1,
): SceneRendererResultV1<T> {
  return rendererFailureV1("renderer_invariant_violation", [...path]);
}

function isPositiveCanvasDimension(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

function surfacesAreCompatible(
  sceneSurface: SceneRendererCanvasSurfaceV1,
  scratchSurface: SceneRendererCanvasSurfaceV1,
): boolean {
  return (
    sceneSurface.canvas !== scratchSurface.canvas &&
    sceneSurface.context !== scratchSurface.context &&
    sceneSurface.context.canvas === sceneSurface.canvas &&
    scratchSurface.context.canvas === scratchSurface.canvas &&
    isPositiveCanvasDimension(sceneSurface.canvas.width) &&
    isPositiveCanvasDimension(sceneSurface.canvas.height) &&
    sceneSurface.canvas.width === scratchSurface.canvas.width &&
    sceneSurface.canvas.height === scratchSurface.canvas.height
  );
}

function commonNodeStateIsValid(node: ResolvedVisualNodeV1): boolean {
  const matrix = node.worldTransform;
  return (
    Number.isFinite(node.width) &&
    node.width > 0 &&
    Number.isFinite(node.height) &&
    node.height > 0 &&
    Number.isFinite(matrix.a) &&
    Number.isFinite(matrix.b) &&
    Number.isFinite(matrix.c) &&
    Number.isFinite(matrix.d) &&
    Number.isFinite(matrix.tx) &&
    Number.isFinite(matrix.ty) &&
    Number.isFinite(node.opacity) &&
    node.opacity >= 0 &&
    node.opacity <= 1 &&
    Number.isFinite(node.blur) &&
    node.blur >= 0 &&
    node.blur <= 500
  );
}

export function drawNodeToScratchWithWorldStateV1({
  scratchSurface,
  node,
  path,
  drawNode,
}: DrawNodeToScratchInputV1): SceneRendererResultV1<void> {
  if (!commonNodeStateIsValid(node)) return invariantAt(path);

  const isolated = withCanvasStateV1(scratchSurface.context, () => {
    const { a, b, c, d, tx, ty } = node.worldTransform;
    scratchSurface.context.setTransform(a, b, c, d, tx, ty);
    scratchSurface.context.globalAlpha = 1;
    scratchSurface.context.filter = "none";
    scratchSurface.context.globalCompositeOperation = "source-over";
    return drawNode(scratchSurface.context, node, path);
  });

  if (!isolated.ok) return invariantAt(path);
  return isolated.value;
}

export function compositeNodeScratchToSceneV1({
  sceneSurface,
  scratchSurface,
  node,
  path,
}: CompositeNodeScratchInputV1): SceneRendererResultV1<void> {
  if (!commonNodeStateIsValid(node)) return invariantAt(path);

  const isolated = withCanvasStateV1(sceneSurface.context, () => {
    sceneSurface.context.setTransform(1, 0, 0, 1, 0, 0);
    sceneSurface.context.globalAlpha = node.opacity;
    sceneSurface.context.filter =
      node.blur === 0 ? "none" : `blur(${node.blur}px)`;
    sceneSurface.context.globalCompositeOperation = "source-over";
    sceneSurface.context.drawImage(scratchSurface.canvas, 0, 0);
  });

  return isolated.ok ? rendererSuccessV1(undefined) : invariantAt(path);
}

export function renderVisualLayersToSceneV1({
  sceneSurface,
  scratchSurface,
  layers,
  scenePath,
  drawNode,
}: RenderVisualLayersToSceneInputV1): SceneRendererResultV1<void> {
  if (!surfacesAreCompatible(sceneSurface, scratchSurface)) {
    return invariantAt(scenePath);
  }

  const sceneClear = clearCanvasToTransparentV1(sceneSurface);
  if (!sceneClear.ok) return invariantAt(scenePath);

  for (const [index, node] of layers.entries()) {
    const nodePath = [...scenePath, "layers", index];
    const scratchClear = clearCanvasToTransparentV1(scratchSurface);
    if (!scratchClear.ok) return invariantAt(nodePath);

    const draw = drawNodeToScratchWithWorldStateV1({
      scratchSurface,
      node,
      path: nodePath,
      drawNode,
    });
    if (!draw.ok) return draw;

    const composite = compositeNodeScratchToSceneV1({
      sceneSurface,
      scratchSurface,
      node,
      path: nodePath,
    });
    if (!composite.ok) return composite;
  }

  return rendererSuccessV1(undefined);
}

import type {
  GroupLayerV1,
  LayerAspectOverrideV1,
  LayerV1,
  SceneV1,
} from "@app-promo/template-schema";

import { evaluateLayerAnimationsAtLocalTimeV1 } from "../animation/evaluate-layer.js";
import { resolveAspectAdjustedLayerBaseV1 } from "../compilation/aspect.js";
import type { TemplateEngineResult } from "../errors.js";
import type { Matrix2DV1 } from "../matrix.js";
import { runtimeError } from "../runtime/errors.js";
import {
  buildLocalTransformMatrixV1,
  IDENTITY_MATRIX_2D_V1,
  isFiniteMatrix2DV1,
  multiplyMatrix2DV1,
} from "../transform/index.js";
import { evaluateLocalLayerVisibilityV1 } from "../visibility/local-visibility.js";
import type { FlattenedVisualLayerStateV1 } from "./contracts.js";
import { buildSceneGroupIndexV1, type SceneGroupIndexV1 } from "./graph.js";

interface EvaluatedLayerV1 {
  readonly layer: LayerV1;
  readonly matrix: Matrix2DV1;
  readonly width: number;
  readonly height: number;
  readonly renderActive: boolean;
  readonly opacity: number;
  readonly blur: number;
}

interface GroupWorldStateV1 {
  readonly renderActive: true;
  readonly matrix: Matrix2DV1;
  readonly opacity: number;
  readonly blur: number;
}

interface PrunedGroupWorldStateV1 {
  readonly renderActive: false;
}

type ResolvedGroupWorldStateV1 = GroupWorldStateV1 | PrunedGroupWorldStateV1;

function invariant(message: string): TemplateEngineResult<never> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", null, message)],
  };
}

function evaluateLayer(
  layer: LayerV1,
  override: LayerAspectOverrideV1 | undefined,
  localTimeMs: number,
): TemplateEngineResult<EvaluatedLayerV1> {
  const adjusted = resolveAspectAdjustedLayerBaseV1(layer, override);
  if (!adjusted.ok) return adjusted;
  const animation = evaluateLayerAnimationsAtLocalTimeV1(
    {
      x: adjusted.value.transform.x,
      y: adjusted.value.transform.y,
      scaleX: adjusted.value.transform.scaleX,
      scaleY: adjusted.value.transform.scaleY,
      rotationDeg: adjusted.value.transform.rotationDeg,
      opacity: layer.opacity,
    },
    layer.animations,
    localTimeMs,
  );
  if (!animation.ok) return animation;
  const visibility = evaluateLocalLayerVisibilityV1(
    adjusted.value.visible,
    layer.activeRange,
    localTimeMs,
  );
  if (!visibility.ok) return visibility;
  const matrix = buildLocalTransformMatrixV1(
    adjusted.value.transform,
    animation.value,
  );
  if (!matrix.ok) return matrix;
  return {
    ok: true,
    value: {
      layer,
      matrix: matrix.value,
      width: adjusted.value.transform.width,
      height: adjusted.value.transform.height,
      renderActive: visibility.value.renderActive,
      opacity: animation.value.opacity,
      blur: animation.value.blur,
    },
  };
}

function evaluateActiveGroup(
  layer: GroupLayerV1,
  override: LayerAspectOverrideV1 | undefined,
  localTimeMs: number,
): TemplateEngineResult<EvaluatedLayerV1 | PrunedGroupWorldStateV1> {
  const adjusted = resolveAspectAdjustedLayerBaseV1(layer, override);
  if (!adjusted.ok) return adjusted;
  const visibility = evaluateLocalLayerVisibilityV1(
    adjusted.value.visible,
    layer.activeRange,
    localTimeMs,
  );
  if (!visibility.ok) return visibility;
  if (!visibility.value.renderActive) {
    return { ok: true, value: { renderActive: false } };
  }

  const animation = evaluateLayerAnimationsAtLocalTimeV1(
    {
      x: adjusted.value.transform.x,
      y: adjusted.value.transform.y,
      scaleX: adjusted.value.transform.scaleX,
      scaleY: adjusted.value.transform.scaleY,
      rotationDeg: adjusted.value.transform.rotationDeg,
      opacity: layer.opacity,
    },
    layer.animations,
    localTimeMs,
  );
  if (!animation.ok) return animation;
  const matrix = buildLocalTransformMatrixV1(
    adjusted.value.transform,
    animation.value,
  );
  if (!matrix.ok) return matrix;
  return {
    ok: true,
    value: {
      layer,
      matrix: matrix.value,
      width: adjusted.value.transform.width,
      height: adjusted.value.transform.height,
      renderActive: true,
      opacity: animation.value.opacity,
      blur: animation.value.blur,
    },
  };
}

export function flattenSceneVisualLayersV1(
  scene: SceneV1,
  aspectLayerOverrides: Readonly<Record<string, LayerAspectOverrideV1>>,
  localTimeMs: number,
  compiledGroupIndex?: SceneGroupIndexV1,
): TemplateEngineResult<readonly FlattenedVisualLayerStateV1[]> {
  if (!Number.isFinite(localTimeMs) || localTimeMs < 0) {
    return invariant("Scene-local time invariant failed");
  }
  const graph =
    compiledGroupIndex === undefined
      ? buildSceneGroupIndexV1(scene.layers)
      : { ok: true as const, value: compiledGroupIndex };
  if (!graph.ok) return graph;

  const groupWorldById = new Map<string, ResolvedGroupWorldStateV1>();
  const resolveGroupWorld = (
    group: GroupLayerV1,
  ): TemplateEngineResult<ResolvedGroupWorldStateV1> => {
    const cached = groupWorldById.get(group.id);
    if (cached !== undefined) return { ok: true, value: cached };

    const unresolved: GroupLayerV1[] = [];
    let current: GroupLayerV1 | undefined = group;
    let parentWorld: ResolvedGroupWorldStateV1 | undefined;
    while (current !== undefined) {
      const existing = groupWorldById.get(current.id);
      if (existing !== undefined) {
        parentWorld = existing;
        break;
      }
      unresolved.push(current);
      const parentId = graph.value.parentGroupIdByChildId.get(current.id);
      if (parentId === undefined) break;
      const parent = graph.value.layerById.get(parentId);
      if (parent === undefined || parent.type !== "group") {
        return invariant("Group parent invariant failed");
      }
      current = parent;
    }

    let state: ResolvedGroupWorldStateV1 = parentWorld ?? {
      matrix: IDENTITY_MATRIX_2D_V1,
      renderActive: true,
      opacity: 1,
      blur: 0,
    };
    for (let index = unresolved.length - 1; index >= 0; index -= 1) {
      const unresolvedGroup = unresolved[index];
      if (unresolvedGroup === undefined) continue;
      if (!state.renderActive) {
        groupWorldById.set(unresolvedGroup.id, state);
        continue;
      }
      const local = evaluateActiveGroup(
        unresolvedGroup,
        aspectLayerOverrides[unresolvedGroup.id],
        localTimeMs,
      );
      if (!local.ok) return local;
      if (!local.value.renderActive) {
        state = local.value;
        groupWorldById.set(unresolvedGroup.id, state);
        continue;
      }
      const matrix = multiplyMatrix2DV1(state.matrix, local.value.matrix);
      const opacity = state.opacity * local.value.opacity;
      const blur = state.blur + local.value.blur;
      if (
        !isFiniteMatrix2DV1(matrix) ||
        !Number.isFinite(opacity) ||
        !Number.isFinite(blur)
      ) {
        return invariant("Group propagation produced a non-finite result");
      }
      state = {
        matrix,
        renderActive: true,
        opacity,
        blur,
      };
      groupWorldById.set(unresolvedGroup.id, state);
    }
    return { ok: true, value: state };
  };

  const flattened: FlattenedVisualLayerStateV1[] = [];
  for (const [originalSceneIndex, layer] of scene.layers.entries()) {
    if (layer.type === "group") continue;
    const parentId = graph.value.parentGroupIdByChildId.get(layer.id);
    let parentState: ResolvedGroupWorldStateV1 = {
      matrix: IDENTITY_MATRIX_2D_V1,
      renderActive: true,
      opacity: 1,
      blur: 0,
    };
    if (parentId !== undefined) {
      const parent = graph.value.layerById.get(parentId);
      if (parent === undefined || parent.type !== "group") {
        return invariant("Visual parent invariant failed");
      }
      const resolvedParent = resolveGroupWorld(parent);
      if (!resolvedParent.ok) return resolvedParent;
      parentState = resolvedParent.value;
    }
    if (!parentState.renderActive) continue;

    const local = evaluateLayer(
      layer,
      aspectLayerOverrides[layer.id],
      localTimeMs,
    );
    if (!local.ok) return local;
    if (!local.value.renderActive) continue;

    const worldTransform = multiplyMatrix2DV1(
      parentState.matrix,
      local.value.matrix,
    );
    const opacity = parentState.opacity * local.value.opacity;
    const blurSum = parentState.blur + local.value.blur;
    if (
      !isFiniteMatrix2DV1(worldTransform) ||
      !Number.isFinite(opacity) ||
      !Number.isFinite(blurSum)
    ) {
      return invariant("Flattened layer produced a non-finite result");
    }
    flattened.push({
      sceneId: scene.id,
      layerId: layer.id,
      layerType: layer.type,
      originalSceneIndex,
      zIndex: layer.zIndex,
      width: local.value.width,
      height: local.value.height,
      worldTransform,
      opacity,
      blur: Math.min(500, Math.max(0, blurSum)),
    });
  }

  flattened.sort(
    (left, right) =>
      left.zIndex - right.zIndex ||
      left.originalSceneIndex - right.originalSceneIndex,
  );
  return { ok: true, value: flattened };
}

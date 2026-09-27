import {
  TEMPLATE_SCHEMA_LIMITS,
  type AspectVariantV1,
  type DurationVariantV1,
  type LayerAspectOverrideV1,
  type TemplateV1,
} from "@app-promo/template-schema";

import type { TemplateEngineError, TemplateEngineResult } from "../errors.js";
import type { TemplateRuntimeContextV1 } from "../runtime/contracts.js";
import { runtimeError } from "../runtime/errors.js";
import { resolveAspectAdjustedLayerBaseV1 } from "./aspect.js";
import type {
  CompiledLayerLocationV1,
  CompiledSceneTimingV1,
  CompiledStaticTimelineV1,
  CompiledTransitionTimingV1,
} from "./contracts.js";

function invariant(
  path: Array<string | number> | null,
  message: string,
): TemplateEngineResult<never> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", path, message)],
  };
}

function isSafeNonNegativeInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

function pairKey(fromSceneId: string, toSceneId: string): string {
  return `${fromSceneId}\u0000${toSceneId}`;
}

function copyOverrides(
  variant: AspectVariantV1 | undefined,
): Record<string, LayerAspectOverrideV1> {
  const copied = Object.create(null) as Record<string, LayerAspectOverrideV1>;
  if (variant === undefined) return copied;

  const overrides = variant.layerOverrides as Record<
    string,
    LayerAspectOverrideV1
  >;

  for (const layerId of Object.keys(overrides).sort()) {
    const override = overrides[layerId];
    if (override === undefined) continue;
    copied[layerId] = {
      ...override,
      ...(override.transform === undefined
        ? {}
        : { transform: { ...override.transform } }),
    };
  }
  return copied;
}

function selectionErrors(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
): TemplateEngineError[] {
  const errors: TemplateEngineError[] = [];
  if (
    runtimeContext.aspectVariantId !== undefined &&
    !template.aspectVariants.some(
      (variant) => variant.id === runtimeContext.aspectVariantId,
    )
  ) {
    errors.push(
      runtimeError(
        "unknown_aspect_variant",
        ["aspectVariantId"],
        `Unknown aspect variant: ${runtimeContext.aspectVariantId}`,
      ),
    );
  }
  if (
    runtimeContext.durationVariantId !== undefined &&
    !template.durationVariants.some(
      (variant) => variant.id === runtimeContext.durationVariantId,
    )
  ) {
    errors.push(
      runtimeError(
        "unknown_duration_variant",
        ["durationVariantId"],
        `Unknown duration variant: ${runtimeContext.durationVariantId}`,
      ),
    );
  }
  return errors;
}

function selectedAspectVariant(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
): AspectVariantV1 | undefined {
  return runtimeContext.aspectVariantId === undefined
    ? undefined
    : template.aspectVariants.find(
        (variant) => variant.id === runtimeContext.aspectVariantId,
      );
}

function selectedDurationVariant(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
): DurationVariantV1 | undefined {
  return runtimeContext.durationVariantId === undefined
    ? undefined
    : template.durationVariants.find(
        (variant) => variant.id === runtimeContext.durationVariantId,
      );
}

export function compileStaticTimelineV1(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
): TemplateEngineResult<CompiledStaticTimelineV1> {
  const errors = selectionErrors(template, runtimeContext);
  if (errors.length > 0) return { ok: false, errors };

  const aspectVariant = selectedAspectVariant(template, runtimeContext);
  const durationVariant = selectedDurationVariant(template, runtimeContext);
  const selectedCanvas = aspectVariant?.canvas ?? template.canvas;
  if (
    !Number.isSafeInteger(selectedCanvas.width) ||
    !Number.isSafeInteger(selectedCanvas.height) ||
    selectedCanvas.width <= 0 ||
    selectedCanvas.height <= 0 ||
    selectedCanvas.width > TEMPLATE_SCHEMA_LIMITS.canvasDimension ||
    selectedCanvas.height > TEMPLATE_SCHEMA_LIMITS.canvasDimension
  ) {
    return invariant(["canvas"], "Resolved canvas invariant failed");
  }

  const sceneIndexById = Object.create(null) as Record<string, number>;
  const layerLocationById = Object.create(null) as Record<
    string,
    CompiledLayerLocationV1
  >;
  const durations: number[] = [];

  for (const [sceneIndex, scene] of template.scenes.entries()) {
    if (Object.hasOwn(sceneIndexById, scene.id)) {
      return invariant(
        ["scenes", sceneIndex, "id"],
        "Duplicate scene invariant failed",
      );
    }
    sceneIndexById[scene.id] = sceneIndex;

    const durationMs =
      durationVariant === undefined
        ? scene.durationMs
        : durationVariant.sceneDurationsMs[scene.id];
    if (
      durationMs === undefined ||
      !Number.isSafeInteger(durationMs) ||
      durationMs <= 0
    ) {
      return invariant(
        durationVariant === undefined
          ? ["scenes", sceneIndex, "durationMs"]
          : [
              "durationVariants",
              durationVariant.id,
              "sceneDurationsMs",
              scene.id,
            ],
        "Selected scene duration invariant failed",
      );
    }
    durations.push(durationMs);

    for (const [layerIndex, layer] of scene.layers.entries()) {
      if (Object.hasOwn(layerLocationById, layer.id)) {
        return invariant(
          ["scenes", sceneIndex, "layers", layerIndex, "id"],
          "Duplicate global layer invariant failed",
        );
      }
      layerLocationById[layer.id] = { sceneIndex, layerIndex };
    }
  }

  const aspectLayerOverrides = copyOverrides(aspectVariant);
  for (const layerId of Object.keys(aspectLayerOverrides)) {
    const location = layerLocationById[layerId];
    const layer =
      location === undefined
        ? undefined
        : template.scenes[location.sceneIndex]?.layers[location.layerIndex];
    if (layer === undefined) {
      return invariant(
        ["aspectVariants", "layerOverrides", layerId],
        "Aspect override target invariant failed",
      );
    }
    const adjusted = resolveAspectAdjustedLayerBaseV1(
      layer,
      aspectLayerOverrides[layerId],
    );
    if (!adjusted.ok) return adjusted;
  }

  const transitionByPair = new Map<
    string,
    (typeof template.transitions)[number]
  >();
  const transitionByFromIndex = new Map<
    number,
    (typeof template.transitions)[number]
  >();
  for (const [transitionIndex, transition] of template.transitions.entries()) {
    const fromIndex = sceneIndexById[transition.fromSceneId];
    const toIndex = sceneIndexById[transition.toSceneId];
    if (
      fromIndex === undefined ||
      toIndex === undefined ||
      toIndex !== fromIndex + 1
    ) {
      return invariant(
        ["transitions", transitionIndex],
        "Transition adjacency invariant failed",
      );
    }
    const key = pairKey(transition.fromSceneId, transition.toSceneId);
    if (transitionByPair.has(key) || transitionByFromIndex.has(fromIndex)) {
      return invariant(
        ["transitions", transitionIndex],
        "Duplicate transition invariant failed",
      );
    }
    const fromDuration = durations[fromIndex];
    const toDuration = durations[toIndex];
    if (
      fromDuration === undefined ||
      toDuration === undefined ||
      !Number.isSafeInteger(transition.durationMs) ||
      transition.durationMs <= 0 ||
      transition.durationMs > fromDuration ||
      transition.durationMs > toDuration
    ) {
      return invariant(
        ["transitions", transitionIndex, "durationMs"],
        "Transition duration invariant failed",
      );
    }
    transitionByPair.set(key, transition);
    transitionByFromIndex.set(fromIndex, transition);
  }

  for (let sceneIndex = 1; sceneIndex < durations.length - 1; sceneIndex += 1) {
    const incoming = transitionByFromIndex.get(sceneIndex - 1)?.durationMs ?? 0;
    const outgoing = transitionByFromIndex.get(sceneIndex)?.durationMs ?? 0;
    const duration = durations[sceneIndex];
    if (duration === undefined || incoming + outgoing > duration) {
      return invariant(
        ["scenes", sceneIndex, "durationMs"],
        "Middle-scene overlap invariant failed",
      );
    }
  }

  const sceneTimings: CompiledSceneTimingV1[] = [];
  for (const [sceneIndex, scene] of template.scenes.entries()) {
    const durationMs = durations[sceneIndex];
    if (durationMs === undefined) {
      return invariant(
        ["scenes", sceneIndex],
        "Scene duration index invariant failed",
      );
    }
    const previous = sceneTimings[sceneIndex - 1];
    const overlap =
      sceneIndex === 0
        ? 0
        : (transitionByFromIndex.get(sceneIndex - 1)?.durationMs ?? 0);
    const globalStartMs =
      previous === undefined
        ? 0
        : previous.globalStartMs + previous.durationMs - overlap;
    const globalEndMs = globalStartMs + durationMs;
    if (
      !isSafeNonNegativeInteger(globalStartMs) ||
      !isSafeNonNegativeInteger(globalEndMs)
    ) {
      return invariant(
        ["scenes", sceneIndex],
        "Scene timing arithmetic invariant failed",
      );
    }
    sceneTimings.push({
      sceneId: scene.id,
      sceneIndex,
      globalStartMs,
      durationMs,
      globalEndMs,
    });
  }

  const transitionTimings: CompiledTransitionTimingV1[] = [];
  for (const [transitionIndex, transition] of template.transitions.entries()) {
    const fromIndex = sceneIndexById[transition.fromSceneId];
    const toIndex = sceneIndexById[transition.toSceneId];
    const fromTiming =
      fromIndex === undefined ? undefined : sceneTimings[fromIndex];
    const toTiming = toIndex === undefined ? undefined : sceneTimings[toIndex];
    if (fromTiming === undefined || toTiming === undefined) {
      return invariant(
        ["transitions", transitionIndex],
        "Transition timing scene invariant failed",
      );
    }
    const startMs = toTiming.globalStartMs;
    const endMs = fromTiming.globalEndMs;
    if (
      !isSafeNonNegativeInteger(startMs) ||
      !isSafeNonNegativeInteger(endMs) ||
      endMs - startMs !== transition.durationMs
    ) {
      return invariant(
        ["transitions", transitionIndex],
        "Transition window invariant failed",
      );
    }
    transitionTimings.push({
      transitionIndex,
      fromSceneId: transition.fromSceneId,
      toSceneId: transition.toSceneId,
      startMs,
      endMs,
      durationMs: transition.durationMs,
      type: transition.type,
      easing: transition.easing,
    });
  }

  const sceneDurationTotal = durations.reduce(
    (total, duration) => total + duration,
    0,
  );
  const transitionDurationTotal = template.transitions.reduce(
    (total, transition) => total + transition.durationMs,
    0,
  );
  const totalDurationMs = sceneDurationTotal - transitionDurationTotal;
  const finalTiming = sceneTimings.at(-1);
  if (
    finalTiming === undefined ||
    !Number.isSafeInteger(sceneDurationTotal) ||
    !Number.isSafeInteger(transitionDurationTotal) ||
    !Number.isSafeInteger(totalDurationMs) ||
    totalDurationMs <= 0 ||
    totalDurationMs > TEMPLATE_SCHEMA_LIMITS.totalComputedDurationMs ||
    finalTiming.globalEndMs !== totalDurationMs
  ) {
    return invariant(null, "Total timeline duration invariant failed");
  }

  return {
    ok: true,
    value: {
      resolvedCanvas: {
        width: selectedCanvas.width,
        height: selectedCanvas.height,
      },
      selectedAspectVariantId: runtimeContext.aspectVariantId ?? null,
      selectedDurationVariantId: runtimeContext.durationVariantId ?? null,
      aspectLayerOverrides,
      sceneTimings,
      transitionTimings,
      sceneIndexById,
      layerLocationById,
      totalDurationMs,
    },
  };
}

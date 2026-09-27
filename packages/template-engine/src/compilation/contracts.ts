import type {
  AspectVariantIdV1,
  DurationVariantIdV1,
  EasingV1,
  LayerV1,
  LayerAspectOverrideV1,
  TransformV1,
  TransitionTypeV1,
} from "@app-promo/template-schema";

import type { ResolvedCanvasV1 } from "../scene-graph.js";

export interface CompiledSceneTimingV1 {
  readonly sceneId: string;
  readonly sceneIndex: number;
  readonly globalStartMs: number;
  readonly durationMs: number;
  readonly globalEndMs: number;
}

export interface CompiledTransitionTimingV1 {
  readonly transitionIndex: number;
  readonly fromSceneId: string;
  readonly toSceneId: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly durationMs: number;
  readonly type: TransitionTypeV1;
  readonly easing: EasingV1;
}

export interface CompiledLayerLocationV1 {
  readonly sceneIndex: number;
  readonly layerIndex: number;
}

export interface CompiledStaticTimelineV1 {
  readonly resolvedCanvas: ResolvedCanvasV1;
  readonly selectedAspectVariantId: AspectVariantIdV1 | null;
  readonly selectedDurationVariantId: DurationVariantIdV1 | null;
  readonly aspectLayerOverrides: Readonly<
    Record<string, LayerAspectOverrideV1>
  >;
  readonly sceneTimings: readonly CompiledSceneTimingV1[];
  readonly transitionTimings: readonly CompiledTransitionTimingV1[];
  readonly sceneIndexById: Readonly<Record<string, number>>;
  readonly layerLocationById: Readonly<Record<string, CompiledLayerLocationV1>>;
  readonly totalDurationMs: number;
}

export interface AspectAdjustedLayerBaseV1 {
  readonly layerId: string;
  readonly layerType: LayerV1["type"];
  readonly transform: TransformV1;
  readonly visible: boolean;
  readonly fontSize?: number;
  readonly maxLines?: number;
  readonly minFontSize?: number;
}

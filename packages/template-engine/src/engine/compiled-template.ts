import type { LayerV1, TemplateV1 } from "@app-promo/template-schema";
import type { CompiledAudioTrackV1 } from "../audio/contracts.js";

import type { CompiledStaticTimelineV1 } from "../compilation/contracts.js";
import type { SceneGroupIndexV1 } from "../groups/graph.js";
import type {
  ResolvedDeviceRefV1,
  ResolvedFontRefV1,
  ResolvedMediaSourceV1,
} from "../references.js";
import type { TemplateRuntimeContextV1 } from "../runtime/contracts.js";
import type { ResolvedEffectV1 } from "../nodes/graphics.js";

export type CompiledLayerPayloadV1 =
  | {
      readonly type: "text";
      readonly fullText: string;
      readonly font: ResolvedFontRefV1;
      readonly color: string;
    }
  | {
      readonly type: "image" | "video";
      readonly source: ResolvedMediaSourceV1;
    }
  | {
      readonly type: "shape";
      readonly fill: string;
      readonly stroke: string | null;
    }
  | {
      readonly type: "device";
      readonly device: ResolvedDeviceRefV1;
      readonly screenSource: ResolvedMediaSourceV1;
    }
  | {
      readonly type: "card";
      readonly background: string;
      readonly borderColor: string | null;
    }
  | {
      readonly type: "effect";
      readonly effect: ResolvedEffectV1;
    };

export interface CompiledTemplateStateV1 {
  readonly audioTracks: readonly CompiledAudioTrackV1[];
  readonly template: TemplateV1;
  readonly runtimeContext: TemplateRuntimeContextV1;
  readonly staticTimeline: CompiledStaticTimelineV1;
  readonly groupIndexBySceneId: ReadonlyMap<string, SceneGroupIndexV1>;
  readonly layerPayloadById: ReadonlyMap<string, CompiledLayerPayloadV1>;
  readonly layerById: ReadonlyMap<string, Exclude<LayerV1, { type: "group" }>>;
}

const COMPILED_TEMPLATE_STATE_V1: unique symbol = Symbol(
  "app-promo.compiled-template-v1",
);

export interface CompiledTemplateV1 {
  readonly [COMPILED_TEMPLATE_STATE_V1]: CompiledTemplateStateV1;
}

export function createCompiledTemplateV1(
  state: CompiledTemplateStateV1,
): CompiledTemplateV1 {
  return Object.freeze({ [COMPILED_TEMPLATE_STATE_V1]: state });
}

export function readCompiledTemplateV1(
  compiled: CompiledTemplateV1,
): CompiledTemplateStateV1 | undefined {
  return compiled?.[COMPILED_TEMPLATE_STATE_V1];
}

export function getCompiledTemplateDurationMsV1(
  compiled: CompiledTemplateV1,
): number {
  return readCompiledTemplateV1(compiled)!.staticTimeline.totalDurationMs;
}

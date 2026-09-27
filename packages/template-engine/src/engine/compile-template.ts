import type { TemplateV1 } from "@app-promo/template-schema";
import { compileAudioTracksV1 } from "../audio/compile-audio.js";
import { validateGraphemeCapabilityV1 } from "../text/graphemes.js";

import { compileStaticTimelineV1 } from "../compilation/timeline.js";
import type { TemplateEngineResult } from "../errors.js";
import { buildSceneGroupIndexV1 } from "../groups/graph.js";
import type { TemplateRuntimeContextV1 } from "../runtime/contracts.js";
import { validateRuntimeContextV1 } from "../runtime/validation.js";
import { compileLayerPayloadV1 } from "./compile-layer.js";
import {
  createCompiledTemplateV1,
  type CompiledLayerPayloadV1,
  type CompiledTemplateV1,
} from "./compiled-template.js";

export interface CompileTemplateV1Input {
  readonly template: TemplateV1;
  readonly runtimeContext: TemplateRuntimeContextV1;
}

function clonePlainValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => clonePlainValue(item)) as T;
  }
  if (typeof value === "object" && value !== null) {
    const cloned = Object.create(null) as Record<string, unknown>;
    for (const [key, item] of Object.entries(value)) {
      cloned[key] = clonePlainValue(item);
    }
    return cloned as T;
  }
  return value;
}

export function compileTemplateV1({
  template,
  runtimeContext,
}: CompileTemplateV1Input): TemplateEngineResult<CompiledTemplateV1> {
  const validatedRuntime = validateRuntimeContextV1(template, runtimeContext);
  if (!validatedRuntime.ok) return validatedRuntime;

  const templateSnapshot = clonePlainValue(template);
  const runtimeSnapshot = clonePlainValue(validatedRuntime.value);
  const staticTimeline = compileStaticTimelineV1(
    templateSnapshot,
    runtimeSnapshot,
  );
  if (!staticTimeline.ok) return staticTimeline;
  const capability = validateGraphemeCapabilityV1();
  if (!capability.ok) return capability;

  const groupIndexBySceneId = new Map();
  const layerPayloadById = new Map<string, CompiledLayerPayloadV1>();
  const layerById = new Map();
  for (const scene of templateSnapshot.scenes) {
    const groupIndex = buildSceneGroupIndexV1(scene.layers);
    if (!groupIndex.ok) return groupIndex;
    groupIndexBySceneId.set(scene.id, groupIndex.value);
    for (const layer of scene.layers) {
      if (layer.type === "group") continue;
      const payload = compileLayerPayloadV1(
        templateSnapshot,
        runtimeSnapshot,
        layer,
      );
      if (!payload.ok) return payload;
      layerById.set(layer.id, layer);
      layerPayloadById.set(layer.id, payload.value);
    }
  }

  const audioTracks = compileAudioTracksV1(templateSnapshot, runtimeSnapshot);
  if (!audioTracks.ok) return audioTracks;

  return {
    ok: true,
    value: createCompiledTemplateV1({
      audioTracks: audioTracks.value,
      template: templateSnapshot,
      runtimeContext: runtimeSnapshot,
      staticTimeline: staticTimeline.value,
      groupIndexBySceneId,
      layerPayloadById,
      layerById,
    }),
  };
}

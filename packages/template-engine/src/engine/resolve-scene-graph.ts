import { resolveAudioAtTimeV1 } from "../audio/resolve-audio.js";
import type { TemplateEngineResult } from "../errors.js";
import { flattenSceneVisualLayersV1 } from "../groups/flatten.js";
import { runtimeError } from "../runtime/errors.js";
import {
  resolvedSceneGraphV1Schema,
  resolvedActiveSceneV1Schema,
  type ResolvedActiveSceneV1,
  type ResolvedSceneGraphV1,
} from "../scene-graph.js";
import { SCENE_GRAPH_VERSION } from "../constants.js";
import { resolveTimelineAtTimeV1 } from "../timeline/resolve-at-time.js";
import { assembleResolvedVisualNodeV1 } from "./assemble-node.js";
import {
  readCompiledTemplateV1,
  type CompiledTemplateV1,
} from "./compiled-template.js";

export interface ResolveSceneGraphAtTimeInput {
  readonly compiled: CompiledTemplateV1;
  readonly timeMs: number;
}

function invariant<T>(message: string): TemplateEngineResult<T> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", null, message)],
  };
}

export function resolveSceneGraphAtTime({
  compiled,
  timeMs,
}: ResolveSceneGraphAtTimeInput): TemplateEngineResult<ResolvedSceneGraphV1> {
  const state = readCompiledTemplateV1(compiled);
  if (state === undefined) {
    return invariant("Compiled template identity invariant failed");
  }

  const timeline = resolveTimelineAtTimeV1(state.staticTimeline, timeMs);
  if (!timeline.ok) return timeline;

  const audio = resolveAudioAtTimeV1(state.audioTracks, timeline.value);
  if (!audio.ok) return audio;

  const activeScenes: ResolvedActiveSceneV1[] = [];
  for (const active of timeline.value.activeScenes) {
    const scene = state.template.scenes[active.sceneIndex];
    const groupIndex = state.groupIndexBySceneId.get(active.sceneId);
    if (scene === undefined || scene.id !== active.sceneId || !groupIndex) {
      return invariant("Active scene assembly invariant failed");
    }
    const flattened = flattenSceneVisualLayersV1(
      scene,
      state.staticTimeline.aspectLayerOverrides,
      active.localTimeMs,
      groupIndex,
    );
    if (!flattened.ok) return flattened;

    const layers = [];
    for (const flattenedLayer of flattened.value) {
      const assembled = assembleResolvedVisualNodeV1(
        state,
        flattenedLayer,
        active.localTimeMs,
      );
      if (!assembled.ok) return assembled;
      layers.push(assembled.value);
    }
    const activeScene = resolvedActiveSceneV1Schema.safeParse({
      sceneId: active.sceneId,
      localTimeMs: active.localTimeMs,
      globalStartMs: active.globalStartMs,
      durationMs: active.durationMs,
      layers,
    });
    if (!activeScene.success) {
      return invariant("Resolved active scene contract invariant failed");
    }
    activeScenes.push(activeScene.data);
  }

  const graph = resolvedSceneGraphV1Schema.safeParse({
    sceneGraphVersion: SCENE_GRAPH_VERSION,
    templateId: state.template.templateId,
    templateVersion: state.template.templateVersion,
    timeMs: timeline.value.timeMs,
    totalDurationMs: state.staticTimeline.totalDurationMs,
    canvas: state.staticTimeline.resolvedCanvas,
    activeScenes,
    transition: timeline.value.transition,
    audio: audio.value,
  });
  return graph.success
    ? { ok: true, value: graph.data }
    : invariant("Resolved Scene Graph contract invariant failed");
}

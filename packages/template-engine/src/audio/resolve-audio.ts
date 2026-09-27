import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";
import type { ResolvedTimelineAtTimeV1 } from "../timeline/contracts.js";
import type {
  CompiledAudioTrackV1,
  ResolvedAudioStateV1,
} from "./contracts.js";
import { resolveAudioTrackAtTimeV1 } from "./resolve-track.js";

function invalidEvaluationContext(
  message: string,
): TemplateEngineResult<never> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", null, message)],
  };
}

export function resolveAudioAtTimeV1(
  tracks: readonly CompiledAudioTrackV1[],
  timeline: ResolvedTimelineAtTimeV1,
): TemplateEngineResult<ResolvedAudioStateV1> {
  if (
    !Number.isSafeInteger(timeline.totalDurationMs) ||
    timeline.totalDurationMs <= 0
  ) {
    return invalidEvaluationContext(
      "Audio evaluation total duration invariant failed",
    );
  }
  if (
    !Number.isFinite(timeline.timeMs) ||
    timeline.timeMs < 0 ||
    timeline.timeMs > timeline.totalDurationMs
  ) {
    return invalidEvaluationContext("Audio evaluation time invariant failed");
  }

  const resolved = [];
  for (const [trackIndex, track] of tracks.entries()) {
    const result = resolveAudioTrackAtTimeV1(
      track,
      trackIndex,
      timeline.timeMs,
      timeline.totalDurationMs,
    );
    if (!result.ok) return result;
    if (result.value !== null) resolved.push(result.value);
  }

  return { ok: true, value: resolved };
}

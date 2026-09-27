import type { CompiledAudioTrackV1 } from "./contracts.js";

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";
import {
  resolvedAudioTrackV1Schema,
  type ResolvedAudioTrackV1,
} from "../scene-graph.js";

function invariant<T>(
  path: Array<string | number> | null,
  message: string,
): TemplateEngineResult<T> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", path, message)],
  };
}

function isSafeNonNegativeInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function isResolvedAudioSource(
  source: ResolvedAudioTrackV1["source"],
): boolean {
  return source.source === "templateAsset"
    ? source.mediaType === "audio"
    : source.media.mediaType === "audio";
}

function validateTrackTiming(
  track: CompiledAudioTrackV1,
  trackIndex: number,
  totalDurationMs: number,
): TemplateEngineResult<number> {
  const path = (field: string): Array<string | number> => [
    "audioTracks",
    trackIndex,
    field,
  ];

  if (
    !isSafeNonNegativeInteger(track.startMs) ||
    track.startMs >= totalDurationMs
  ) {
    return invariant(path("startMs"), "Audio start timing invariant failed");
  }
  if (
    track.endMs !== undefined &&
    (!Number.isSafeInteger(track.endMs) ||
      track.endMs <= track.startMs ||
      track.endMs > totalDurationMs)
  ) {
    return invariant(path("endMs"), "Audio end timing invariant failed");
  }
  if (!isSafeNonNegativeInteger(track.sourceOffsetMs)) {
    return invariant(
      path("sourceOffsetMs"),
      "Audio source offset invariant failed",
    );
  }
  if (!Number.isFinite(track.volume) || track.volume < 0 || track.volume > 1) {
    return invariant(path("volume"), "Audio volume invariant failed");
  }
  if (typeof track.loop !== "boolean") {
    return invariant(path("loop"), "Audio loop invariant failed");
  }

  const effectiveEndMs = track.endMs ?? totalDurationMs;
  const effectiveDurationMs = effectiveEndMs - track.startMs;
  for (const field of ["fadeInMs", "fadeOutMs"] as const) {
    const fadeMs = track[field];
    if (!isSafeNonNegativeInteger(fadeMs) || fadeMs > effectiveDurationMs) {
      return invariant(path(field), "Audio fade timing invariant failed");
    }
  }

  return { ok: true, value: effectiveEndMs };
}

export function resolveAudioTrackAtTimeV1(
  track: CompiledAudioTrackV1,
  trackIndex: number,
  timeMs: number,
  totalDurationMs: number,
): TemplateEngineResult<ResolvedAudioTrackV1 | null> {
  const timing = validateTrackTiming(track, trackIndex, totalDurationMs);
  if (!timing.ok) return timing;

  const effectiveEndMs = timing.value;
  if (timeMs < track.startMs || timeMs >= effectiveEndMs) {
    return { ok: true, value: null };
  }

  if (!isResolvedAudioSource(track.source)) {
    return invariant(
      ["audioTracks", trackIndex, "source"],
      "Resolved audio media type invariant failed",
    );
  }

  const requestedPlaybackMs = track.sourceOffsetMs + (timeMs - track.startMs);
  const fadeInMultiplier =
    track.fadeInMs === 0
      ? 1
      : clampUnit((timeMs - track.startMs) / track.fadeInMs);
  const fadeOutMultiplier =
    track.fadeOutMs === 0
      ? 1
      : clampUnit((effectiveEndMs - timeMs) / track.fadeOutMs);
  const fadeMultiplier = Math.min(fadeInMultiplier, fadeOutMultiplier);
  const gain = track.volume * fadeMultiplier;

  if (
    !Number.isFinite(requestedPlaybackMs) ||
    requestedPlaybackMs < 0 ||
    !Number.isFinite(fadeInMultiplier) ||
    !Number.isFinite(fadeOutMultiplier) ||
    !Number.isFinite(fadeMultiplier) ||
    !Number.isFinite(gain)
  ) {
    return invariant(
      ["audioTracks", trackIndex],
      "Audio arithmetic invariant failed",
    );
  }

  const resolved = resolvedAudioTrackV1Schema.safeParse({
    audioTrackId: track.id,
    source: track.source,
    requestedPlaybackMs,
    gain,
    loop: track.loop,
  });
  if (!resolved.success) {
    return invariant(
      ["audioTracks", trackIndex],
      "Resolved audio contract invariant failed",
    );
  }

  return { ok: true, value: resolved.data };
}

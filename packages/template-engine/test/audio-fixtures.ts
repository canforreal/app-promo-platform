import { parseTemplateV1, type TemplateV1 } from "@app-promo/template-schema";
import { compileAudioTracksV1 } from "../src/audio/compile-audio.js";
import { resolveAudioAtTimeV1 } from "../src/audio/resolve-audio.js";

// Test adapter preserves the existing timing matrix while preparing sources first.
export function compileAndResolveAudio(
  template: TemplateV1,
  context: TemplateRuntimeContextV1,
  timeline: ResolvedTimelineAtTimeV1,
) {
  const compiled = compileAudioTracksV1(template, context);
  return compiled.ok
    ? resolveAudioAtTimeV1(compiled.value, timeline)
    : compiled;
}

import type { TemplateRuntimeContextV1 } from "../src/runtime/contracts.js";
import { validateRuntimeContextV1 } from "../src/runtime/validation.js";
import type { ResolvedTimelineAtTimeV1 } from "../src/timeline/contracts.js";
import { resolveTimelineAtTimeV1 } from "../src/timeline/resolve-at-time.js";
import { compileStaticTimelineV1 } from "../src/compilation/timeline.js";
import {
  emptyRuntimeContext,
  runtimeTemplateInput,
} from "./runtime-fixtures.js";

export const audioAssetSource = {
  kind: "asset",
  dependencyId: "audio-asset",
} as const;

export const runtimeAudioSource = {
  kind: "input",
  inputId: "music",
} as const;

export function audioTrackInput(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    id: "music-main",
    source: audioAssetSource,
    startMs: 1_000,
    endMs: 3_000,
    sourceOffsetMs: 250,
    volume: 1,
    loop: false,
    fadeInMs: 0,
    fadeOutMs: 0,
    ...overrides,
  };
}

export function audioTemplateInput(
  audioTracks: readonly Record<string, unknown>[],
): Record<string, unknown> {
  const input = runtimeTemplateInput();
  input.scenes = [{ id: "audio-scene", durationMs: 5_000, layers: [] }];
  input.transitions = [];
  input.aspectVariants = [];
  input.durationVariants = [];
  input.audioTracks = audioTracks;
  return input;
}

export function audioTemplate(
  audioTracks: readonly Record<string, unknown>[],
): TemplateV1 {
  return parseTemplateV1(audioTemplateInput(audioTracks));
}

export function audioRuntimeContext(
  template: TemplateV1,
  inputValues: Record<string, unknown> = {},
  selection: { durationVariantId?: string } = {},
): TemplateRuntimeContextV1 {
  const result = validateRuntimeContextV1(template, {
    ...emptyRuntimeContext(),
    inputValues,
    ...selection,
  });
  if (!result.ok) throw new Error("Audio runtime fixture failed");
  return result.value;
}

export function audioTimelineAt(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
  timeMs: number,
): ResolvedTimelineAtTimeV1 {
  const compiled = compileStaticTimelineV1(template, runtimeContext);
  if (!compiled.ok) throw new Error("Audio compilation fixture failed");
  const timeline = resolveTimelineAtTimeV1(compiled.value, timeMs);
  if (!timeline.ok) throw new Error("Audio timeline fixture failed");
  return timeline.value;
}

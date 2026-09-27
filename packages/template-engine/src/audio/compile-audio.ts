import type { TemplateV1 } from "@app-promo/template-schema";
import type { TemplateEngineResult } from "../errors.js";
import { resolveMediaSourceV1 } from "../runtime/bindings.js";
import type { TemplateRuntimeContextV1 } from "../runtime/contracts.js";
import type { CompiledAudioTrackV1 } from "./contracts.js";

export function compileAudioTracksV1(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
): TemplateEngineResult<readonly CompiledAudioTrackV1[]> {
  const tracks: CompiledAudioTrackV1[] = [];
  for (const track of template.audioTracks) {
    const source = resolveMediaSourceV1(
      template,
      runtimeContext,
      track.source,
      "audio",
    );
    if (!source.ok) return source;
    tracks.push({ ...track, source: source.value });
  }
  return { ok: true, value: tracks };
}

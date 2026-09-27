import type { ResolvedAudioTrackV1 } from "../scene-graph.js";
import type { AudioTrackV1 } from "@app-promo/template-schema";

export type CompiledAudioTrackV1 = Omit<AudioTrackV1, "source"> & {
  readonly source: ResolvedAudioTrackV1["source"];
};

export type ResolvedAudioStateV1 = readonly ResolvedAudioTrackV1[];

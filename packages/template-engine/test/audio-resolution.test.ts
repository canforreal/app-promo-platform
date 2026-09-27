import { parseTemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { compileAndResolveAudio as resolveAudioAtTimeV1 } from "./audio-fixtures.js";
import {
  audioAssetSource,
  audioRuntimeContext,
  audioTemplate,
  audioTemplateInput,
  audioTimelineAt,
  audioTrackInput,
  runtimeAudioSource,
} from "./audio-fixtures.js";

function resolveAt(
  template: ReturnType<typeof audioTemplate>,
  timeMs: number,
  inputValues: Record<string, unknown> = {},
  selection: { durationVariantId?: string } = {},
) {
  const context = audioRuntimeContext(template, inputValues, selection);
  return resolveAudioAtTimeV1(
    template,
    context,
    audioTimelineAt(template, context, timeMs),
  );
}

function unwrap(result: ReturnType<typeof resolveAt>) {
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "Audio resolution failed");
  return result.value;
}

describe("Task 8 audio active interval and playback", () => {
  it("uses the half-open interval with exact start active and exact end inactive", () => {
    const template = audioTemplate([audioTrackInput()]);

    expect(unwrap(resolveAt(template, 999.5))).toEqual([]);
    expect(unwrap(resolveAt(template, 1_000))).toEqual([
      {
        audioTrackId: "music-main",
        source: {
          source: "templateAsset",
          dependencyId: "audio-asset",
          resourceId: "music-resource",
          version: "1.0.0",
          mediaType: "audio",
        },
        requestedPlaybackMs: 250,
        gain: 1,
        loop: false,
      },
    ]);
    expect(unwrap(resolveAt(template, 2_999.5))).toHaveLength(1);
    expect(unwrap(resolveAt(template, 3_000))).toEqual([]);
  });

  it("omits an open-ended track at the exact template endpoint", () => {
    const template = audioTemplate([
      audioTrackInput({ endMs: undefined, startMs: 0 }),
    ]);
    expect(unwrap(resolveAt(template, 4_999.5))).toHaveLength(1);
    expect(unwrap(resolveAt(template, 5_000))).toEqual([]);
  });

  it("preserves fractional playback and passes loop through without modulo", () => {
    const template = audioTemplate([
      audioTrackInput({ sourceOffsetMs: 10_000, loop: true }),
    ]);
    const [track] = unwrap(resolveAt(template, 1_500.25));
    expect(track).toMatchObject({
      requestedPlaybackMs: 10_500.25,
      loop: true,
    });
  });
});

describe("Task 8 linear fades and gain", () => {
  it.each([
    [1_000, 0],
    [1_250, 0.4],
    [1_500, 0.8],
    [2_600, 0.8],
    [2_800, 0.4],
    [2_999, 0.002],
  ])("resolves linear fade gain at %sms", (timeMs, gain) => {
    const template = audioTemplate([
      audioTrackInput({ volume: 0.8, fadeInMs: 500, fadeOutMs: 400 }),
    ]);
    expect(unwrap(resolveAt(template, timeMs))[0]?.gain).toBeCloseTo(gain);
  });

  it("uses min rather than multiplication when fades overlap", () => {
    const template = audioTemplate([
      audioTrackInput({
        startMs: 1_000,
        endMs: 2_000,
        fadeInMs: 800,
        fadeOutMs: 800,
      }),
    ]);
    const [track] = unwrap(resolveAt(template, 1_300));
    expect(track?.gain).toBe(0.375);
    expect(track?.gain).not.toBe(0.375 * 0.875);
  });

  it.each([0, 0.5, 1])(
    "applies volume %s without omitting zero gain",
    (volume) => {
      const template = audioTemplate([audioTrackInput({ volume })]);
      const [track] = unwrap(resolveAt(template, 1_500));
      expect(track?.gain).toBe(volume);
    },
  );

  it("keeps a fade-zero track active at exact start", () => {
    const template = audioTemplate([audioTrackInput({ fadeInMs: 500 })]);
    const [track] = unwrap(resolveAt(template, 1_000));
    expect(track?.gain).toBe(0);
  });
});

describe("Task 8 source and collection resolution", () => {
  it("reuses managed runtime and template asset identities", () => {
    const template = audioTemplate([
      audioTrackInput({ id: "runtime-track", source: runtimeAudioSource }),
      audioTrackInput({ id: "asset-track", source: audioAssetSource }),
    ]);
    const tracks = unwrap(
      resolveAt(template, 1_500, {
        music: {
          type: "audio",
          media: { mediaId: "audio-upload", mediaType: "audio" },
        },
      }),
    );
    expect(tracks.map((track) => track.source)).toEqual([
      {
        source: "runtimeMedia",
        media: { mediaId: "audio-upload", mediaType: "audio" },
      },
      {
        source: "templateAsset",
        dependencyId: "audio-asset",
        resourceId: "music-resource",
        version: "1.0.0",
        mediaType: "audio",
      },
    ]);
  });

  it("propagates Task 2 missing binding semantics during source compilation", () => {
    const template = audioTemplate([
      audioTrackInput({ source: runtimeAudioSource }),
    ]);
    const result = resolveAt(template, 1_500);
    expect(result).toEqual({
      ok: false,
      errors: [
        expect.objectContaining({
          code: "missing_required_runtime_input",
          path: ["inputValues", "music"],
        }),
      ],
    });
  });

  it("preserves surviving template order and independent gains", () => {
    const template = audioTemplate([
      audioTrackInput({ id: "inactive", startMs: 2_000 }),
      audioTrackInput({ id: "second", volume: 0.25 }),
      audioTrackInput({ id: "third", volume: 0.75 }),
    ]);
    const tracks = unwrap(resolveAt(template, 1_500));
    expect(
      tracks.map(({ audioTrackId, gain }) => [audioTrackId, gain]),
    ).toEqual([
      ["second", 0.25],
      ["third", 0.75],
    ]);
    expect(Object.keys(tracks[0] ?? {}).sort()).toEqual(
      ["audioTrackId", "gain", "loop", "requestedPlaybackMs", "source"].sort(),
    );
  });

  it("uses the selected duration only as an omitted effective end", () => {
    const input = audioTemplateInput([
      audioTrackInput({
        startMs: 2_500,
        endMs: undefined,
        sourceOffsetMs: 125,
        fadeInMs: 100,
      }),
    ]);
    input.durationVariants = [
      { id: "short", sceneDurationsMs: { "audio-scene": 3_000 } },
    ];
    const template = parseTemplateV1(input);
    const selection = { durationVariantId: "short" };
    expect(unwrap(resolveAt(template, 2_999.5, {}, selection))).toHaveLength(1);
    expect(unwrap(resolveAt(template, 3_000, {}, selection))).toEqual([]);
    expect(
      unwrap(resolveAt(template, 2_600, {}, selection))[0]?.requestedPlaybackMs,
    ).toBe(225);
  });

  it("is deterministic, JSON-compatible, and does not mutate inputs", () => {
    const template = audioTemplate([audioTrackInput()]);
    const context = audioRuntimeContext(template);
    const timeline = audioTimelineAt(template, context, 1_500.25);
    const before = JSON.stringify({ template, context, timeline });
    const first = resolveAudioAtTimeV1(template, context, timeline);
    const second = resolveAudioAtTimeV1(template, context, timeline);
    expect(first).toEqual(second);
    expect(JSON.parse(JSON.stringify(first))).toEqual(first);
    expect(JSON.stringify({ template, context, timeline })).toBe(before);
  });
});

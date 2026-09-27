import { describe, expect, it } from "vitest";

import {
  resolvedActiveSceneV1Schema,
  resolvedAudioTrackV1Schema,
  resolvedSceneGraphV1Schema,
  resolvedTransitionV1Schema,
} from "../src/index.ts";
import { templateImageSource, textNode, validSceneGraph } from "./fixtures.ts";

describe("resolved active scene", () => {
  const scene = validSceneGraph().activeScenes[0];

  it("accepts fractional local time and resolved visual layers", () => {
    expect(resolvedActiveSceneV1Schema.parse(scene)).toEqual(scene);
  });

  it("enforces finite start, positive duration, and strict fields", () => {
    for (const candidate of [
      { ...scene, globalStartMs: Number.NaN },
      { ...scene, globalStartMs: -1 },
      { ...scene, durationMs: 0 },
      { ...scene, durationMs: Number.POSITIVE_INFINITY },
      { ...scene, debug: true },
    ]) {
      expect(resolvedActiveSceneV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });
});

describe("resolved transition", () => {
  const transition = {
    type: "fade",
    fromSceneId: "intro",
    toSceneId: "outro",
    rawProgress: 0.5,
    easedProgress: 0.25,
  } as const;

  it.each(["fade", "slide", "wipe", "zoom", "blur", "push"])(
    "accepts transition type %s",
    (type) => {
      expect(
        resolvedTransitionV1Schema.safeParse({ ...transition, type }).success,
      ).toBe(true);
    },
  );

  it("accepts progress boundaries and fractions", () => {
    for (const progress of [0, 0.125, 1]) {
      expect(
        resolvedTransitionV1Schema.safeParse({
          ...transition,
          rawProgress: progress,
          easedProgress: progress,
        }).success,
      ).toBe(true);
    }
  });

  it("rejects invalid progress and unknown fields", () => {
    for (const candidate of [
      { ...transition, rawProgress: -0.01 },
      { ...transition, easedProgress: 1.01 },
      { ...transition, easing: "linear" },
    ]) {
      expect(resolvedTransitionV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });
});

describe("resolved audio state", () => {
  const audio = {
    audioTrackId: "music-main",
    source: {
      ...templateImageSource,
      dependencyId: "asset-audio",
      mediaType: "audio",
    },
    requestedPlaybackMs: 250.5,
    gain: 0.5,
    loop: true,
  } as const;

  it("accepts fractional playback and gain boundaries", () => {
    for (const [requestedPlaybackMs, gain] of [
      [0, 0],
      [250.5, 0.5],
      [1_000, 1],
    ]) {
      expect(
        resolvedAudioTrackV1Schema.safeParse({
          ...audio,
          requestedPlaybackMs,
          gain,
        }).success,
      ).toBe(true);
    }
  });

  it("rejects invalid playback, gain, loop, and unknown fields", () => {
    for (const candidate of [
      { ...audio, requestedPlaybackMs: -1 },
      { ...audio, requestedPlaybackMs: Number.NaN },
      { ...audio, gain: -0.01 },
      { ...audio, gain: 1.01 },
      { ...audio, loop: "yes" },
      { ...audio, sourceOffsetMs: 0 },
    ]) {
      expect(resolvedAudioTrackV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });
});

describe("ResolvedSceneGraphV1 root", () => {
  it("accepts the exact graph, fractional time, and null transition", () => {
    expect(resolvedSceneGraphV1Schema.parse(validSceneGraph())).toEqual(
      validSceneGraph(),
    );
  });

  it("accepts a transition object and audio array", () => {
    const graph = validSceneGraph();
    expect(
      resolvedSceneGraphV1Schema.safeParse({
        ...graph,
        transition: {
          type: "fade",
          fromSceneId: "intro",
          toSceneId: "outro",
          rawProgress: 0.5,
          easedProgress: 0.5,
        },
        audio: [
          {
            audioTrackId: "music",
            source: {
              source: "runtimeMedia",
              media: { mediaId: "music-upload", mediaType: "audio" },
            },
            requestedPlaybackMs: 50.25,
            gain: 1,
            loop: false,
          },
        ],
      }).success,
    ).toBe(true);
  });

  it("enforces exact version, integer positive canvas, and valid duration", () => {
    const graph = validSceneGraph();
    for (const candidate of [
      { ...graph, sceneGraphVersion: "1.0" },
      { ...graph, canvas: { width: 1080.5, height: 1920 } },
      { ...graph, totalDurationMs: 0 },
      { ...graph, timeMs: -1 },
      { ...graph, timeMs: Number.NaN },
      { ...graph, timeMs: 1_001 },
    ]) {
      expect(resolvedSceneGraphV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
    expect(
      resolvedSceneGraphV1Schema.safeParse({
        ...graph,
        timeMs: graph.totalDurationMs,
      }).success,
    ).toBe(true);
  });

  it.each([
    "layers",
    "debug",
    "metadata",
    "editorMetadata",
    "locked",
    "rawTemplate",
    "unresolved",
    "extensions",
    "custom",
  ])("rejects root field %s", (field) => {
    expect(
      resolvedSceneGraphV1Schema.safeParse({
        ...validSceneGraph(),
        [field]: [],
      }).success,
    ).toBe(false);
  });

  it("round-trips as plain JSON with deep-equivalent output", () => {
    const parsed = resolvedSceneGraphV1Schema.parse(validSceneGraph());
    const roundTripped = resolvedSceneGraphV1Schema.parse(
      JSON.parse(JSON.stringify(parsed)),
    );
    expect(roundTripped).toEqual(parsed);
    expect(roundTripped.activeScenes[0]?.layers[0]).toEqual(textNode);
  });
});

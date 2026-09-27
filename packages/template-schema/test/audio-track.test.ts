import { describe, expect, it } from "vitest";

import {
  TEMPLATE_SCHEMA_LIMITS,
  audioTrackCollectionV1Schema,
  audioTrackV1Schema,
  validateAudioTrackCollectionV1,
  validateAudioTrackTimingV1,
} from "../src/index.ts";

function audio(id = "music", extra: Record<string, unknown> = {}) {
  return {
    id,
    source: { kind: "input", inputId: "music-input" },
    startMs: 0,
    volume: 1,
    loop: false,
    ...extra,
  };
}

describe("AudioTrackV1 structure", () => {
  it("accepts input and managed asset sources", () => {
    expect(audioTrackV1Schema.safeParse(audio()).success).toBe(true);
    expect(
      audioTrackV1Schema.safeParse(
        audio("asset-music", {
          source: { kind: "asset", dependencyId: "audio-asset" },
        }),
      ).success,
    ).toBe(true);
  });

  it("normalizes offsets and fades without inventing endMs", () => {
    expect(audioTrackV1Schema.parse(audio())).toEqual({
      ...audio(),
      sourceOffsetMs: 0,
      fadeInMs: 0,
      fadeOutMs: 0,
    });
  });

  it("accepts start zero, volume boundaries, and explicit end after start", () => {
    for (const volume of [0, 1]) {
      expect(
        audioTrackV1Schema.safeParse(audio(`volume-${volume}`, { volume }))
          .success,
      ).toBe(true);
    }
    expect(
      audioTrackV1Schema.safeParse(audio("bounded", { startMs: 10, endMs: 11 }))
        .success,
    ).toBe(true);
  });

  it("rejects invalid local times, volume, missing loop, negative fades, and unknown fields", () => {
    for (const invalid of [
      audio("negative-start", { startMs: -1 }),
      audio("equal-end", { startMs: 10, endMs: 10 }),
      audio("early-end", { startMs: 10, endMs: 9 }),
      audio("volume-low", { volume: -0.1 }),
      audio("volume-high", { volume: 1.1 }),
      audio("negative-offset", { sourceOffsetMs: -1 }),
      audio("negative-in", { fadeInMs: -1 }),
      audio("negative-out", { fadeOutMs: -1 }),
      audio("unknown", { autoplay: true }),
    ]) {
      expect(audioTrackV1Schema.safeParse(invalid).success).toBe(false);
    }
    const withoutLoop = audio() as Record<string, unknown>;
    delete withoutLoop.loop;
    expect(audioTrackV1Schema.safeParse(withoutLoop).success).toBe(false);
  });

  it.each([
    "https://example.test/music.mp3",
    "C:\\music.mp3",
    "../music.mp3",
    "data:audio/mp3;base64,AAAA",
  ])("rejects unsafe source %s", (source) => {
    expect(
      audioTrackV1Schema.safeParse(audio("unsafe", { source })).success,
    ).toBe(false);
  });

  it("enforces unique IDs, limit 16, and input order", () => {
    expect(validateAudioTrackCollectionV1([audio(), audio()])).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "duplicate_audio_track" })],
    });
    const maximum = Array.from(
      { length: TEMPLATE_SCHEMA_LIMITS.audioTracks },
      (_, index) => audio(`track-${index}`),
    );
    expect(audioTrackCollectionV1Schema.safeParse(maximum).success).toBe(true);
    expect(
      audioTrackCollectionV1Schema.safeParse([...maximum, audio("over-limit")])
        .success,
    ).toBe(false);
    expect(
      audioTrackCollectionV1Schema
        .parse([audio("second"), audio("first")])
        .map(({ id }) => id),
    ).toEqual(["second", "first"]);
  });
});

describe("audio timeline context", () => {
  it("accepts start before end and rejects start at template end", () => {
    expect(validateAudioTrackTimingV1(audio(), 1_000).valid).toBe(true);
    expect(
      validateAudioTrackTimingV1(audio("late", { startMs: 1_000 }), 1_000),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "audio_time_out_of_range" })],
    });
  });

  it("accepts explicit end at duration and rejects end beyond it", () => {
    expect(
      validateAudioTrackTimingV1(audio("exact", { endMs: 1_000 }), 1_000).valid,
    ).toBe(true);
    expect(
      validateAudioTrackTimingV1(audio("late", { endMs: 1_001 }), 1_000),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "audio_time_out_of_range" })],
    });
  });

  it("checks each fade against effective duration with or without endMs", () => {
    expect(
      validateAudioTrackTimingV1(
        audio("fades", {
          startMs: 100,
          endMs: 500,
          fadeInMs: 400,
          fadeOutMs: 400,
        }),
        1_000,
      ).valid,
    ).toBe(true);
    expect(
      validateAudioTrackTimingV1(
        audio("fade-in", { startMs: 100, fadeInMs: 901 }),
        1_000,
      ),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "audio_fade_out_of_range" })],
    });
    expect(
      validateAudioTrackTimingV1(
        audio("fade-out", { startMs: 100, endMs: 500, fadeOutMs: 401 }),
        1_000,
      ),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "audio_fade_out_of_range" })],
    });
  });
});

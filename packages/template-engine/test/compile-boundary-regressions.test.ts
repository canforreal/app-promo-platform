import { afterEach, describe, expect, it, vi } from "vitest";
import {
  compileTemplateV1,
  resolveSceneGraphAtTime,
  type TemplateRuntimeContextV1,
} from "../src/index.js";
import {
  audioTemplate,
  audioTrackInput,
  runtimeAudioSource,
} from "./audio-fixtures.js";
import { emptyRuntimeContext } from "./runtime-fixtures.js";
import {
  complexEngineTemplate,
  engineRuntimeContext,
} from "./engine-integration-fixtures.js";
import * as bindings from "../src/runtime/bindings.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Final audit compile boundaries", () => {
  it.each([true, false])(
    "requires Segmenter at compile, text template=%s",
    (text) => {
      vi.stubGlobal("Intl", { Segmenter: undefined });
      const result = compileTemplateV1({
        template: text ? complexEngineTemplate() : audioTemplate([]),
        runtimeContext: text ? engineRuntimeContext() : emptyRuntimeContext(),
      });
      expect(result).toEqual({
        ok: false,
        errors: [
          {
            code: "unsupported_grapheme_segmenter",
            path: null,
            message: "Intl.Segmenter grapheme support is required",
          },
        ],
      });
      expect(result).not.toHaveProperty("value");
    },
  );

  it("keeps supported typewriter compilation and grapheme resolution", () => {
    const result = compileTemplateV1({
      template: complexEngineTemplate(),
      runtimeContext: engineRuntimeContext(),
    });
    if (!result.ok) throw new Error("compile failed");
    expect(
      resolveSceneGraphAtTime({ compiled: result.value, timeMs: 300 }),
    ).toMatchObject({
      ok: true,
      value: {
        activeScenes: [
          {
            layers: [
              expect.objectContaining({ visibleText: "A👨‍👩‍👧‍👦" }),
              ...Array.from({ length: 6 }, () => expect.anything()),
            ],
          },
        ],
      },
    });
  });

  it("rejects an optional bound audio input before its active window", () => {
    const result = compileTemplateV1({
      template: audioTemplate([
        audioTrackInput({ source: runtimeAudioSource }),
      ]),
      runtimeContext: emptyRuntimeContext(),
    });
    expect(result).toEqual({
      ok: false,
      errors: [
        expect.objectContaining({
          code: "missing_required_runtime_input",
          path: ["inputValues", "music"],
        }),
      ],
    });
    expect(result).not.toHaveProperty("value");
  });

  it("allows an unused optional audio input and template asset sources", () => {
    for (const tracks of [[], [audioTrackInput()]]) {
      expect(
        compileTemplateV1({
          template: audioTemplate(tracks),
          runtimeContext: emptyRuntimeContext(),
        }).ok,
      ).toBe(true);
    }
  });

  it.each([
    [
      {
        type: "audio",
        media: {
          mediaId: "valid",
          mediaType: "audio",
          url: "https://example.test",
        },
      },
      "invalid_runtime_input_value",
    ],
    [
      { type: "image", media: { mediaId: "valid", mediaType: "image" } },
      "invalid_runtime_input_type",
    ],
    [
      { type: "audio", media: { mediaId: "valid", mediaType: "video" } },
      "invalid_runtime_input_value",
    ],
  ])("rejects explicit invalid audio exactly once", (value, code) => {
    const result = compileTemplateV1({
      template: audioTemplate([
        audioTrackInput({ source: runtimeAudioSource }),
      ]),
      runtimeContext: {
        ...emptyRuntimeContext(),
        inputValues: { music: value },
      } as TemplateRuntimeContextV1,
    });
    expect(result).toEqual({
      ok: false,
      errors: [
        expect.objectContaining({ code, path: ["inputValues", "music"] }),
      ],
    });
  });

  it("snapshots audio identity and never rebinds sources during repeated resolves", () => {
    const runtimeContext: TemplateRuntimeContextV1 = {
      ...emptyRuntimeContext(),
      inputValues: {
        music: {
          type: "audio",
          media: { mediaId: "original", mediaType: "audio" },
        },
      },
    };
    const resolver = vi.spyOn(bindings, "resolveMediaSourceV1");
    const result = compileTemplateV1({
      template: audioTemplate([
        audioTrackInput({ source: runtimeAudioSource, fadeInMs: 500 }),
      ]),
      runtimeContext,
    });
    if (!result.ok) throw new Error("compile failed");
    expect(resolver).toHaveBeenCalledTimes(1);
    const audio = runtimeContext.inputValues.music;
    if (audio?.type !== "audio") throw new Error("fixture failed");
    audio.media.mediaId = "mutated" as typeof audio.media.mediaId;
    const sample = (timeMs: number) =>
      resolveSceneGraphAtTime({ compiled: result.value, timeMs });
    const first = sample(1250.5);
    expect(first).toMatchObject({
      ok: true,
      value: {
        audio: [
          {
            source: { media: { mediaId: "original" } },
            requestedPlaybackMs: 500.5,
            gain: 0.501,
          },
        ],
      },
    });
    sample(3000);
    expect(sample(1250.5)).toEqual(first);
    expect(resolver).toHaveBeenCalledTimes(1);
  });
});

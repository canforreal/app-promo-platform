import type { TemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { compileAndResolveAudio as resolveAudioAtTimeV1 } from "./audio-fixtures.js";
import { validateRuntimeContextV1 } from "../src/runtime/validation.js";
import {
  audioRuntimeContext,
  audioTemplate,
  audioTimelineAt,
  audioTrackInput,
  runtimeAudioSource,
} from "./audio-fixtures.js";
import { emptyRuntimeContext } from "./runtime-fixtures.js";

function invariantResult(result: ReturnType<typeof resolveAudioAtTimeV1>) {
  expect(result).toEqual({
    ok: false,
    errors: [expect.objectContaining({ code: "engine_invariant_violation" })],
  });
}

describe("Task 8 audio invariants", () => {
  it("rejects an impossible wrong-media dependency without coercion", () => {
    const template = audioTemplate([audioTrackInput()]);
    const impossible = structuredClone(template) as TemplateV1;
    const dependency = impossible.dependencies.find(
      (candidate) => candidate.dependencyId === "audio-asset",
    );
    if (dependency?.type !== "asset") throw new Error("Fixture failed");
    Object.assign(dependency, { mediaType: "image" });
    const context = audioRuntimeContext(template);
    invariantResult(
      resolveAudioAtTimeV1(
        impossible,
        context,
        audioTimelineAt(template, context, 1_500),
      ),
    );
  });

  it.each([
    [{ endMs: 6_000 }, "endMs"],
    [{ sourceOffsetMs: Number.POSITIVE_INFINITY }, "sourceOffsetMs"],
    [{ volume: Number.NaN }, "volume"],
    [{ fadeInMs: 3_000 }, "fadeInMs"],
  ])("rejects impossible static audio state %j", (override, field) => {
    const template = audioTemplate([audioTrackInput()]);
    const impossible = structuredClone(template) as TemplateV1;
    Object.assign(impossible.audioTracks[0] as object, override);
    const context = audioRuntimeContext(template);
    const result = resolveAudioAtTimeV1(
      impossible,
      context,
      audioTimelineAt(template, context, 1_500),
    );
    invariantResult(result);
    if (!result.ok) {
      expect(result.errors[0]?.path).toEqual(["audioTracks", 0, field]);
    }
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, -1, 5_001])(
    "defends against invalid internal evaluation time %s as an invariant",
    (timeMs) => {
      const template = audioTemplate([audioTrackInput()]);
      const context = audioRuntimeContext(template);
      const timeline = {
        ...audioTimelineAt(template, context, 1_500),
        timeMs,
      };
      invariantResult(resolveAudioAtTimeV1(template, context, timeline));
    },
  );

  it("leaves explicit invalid runtime media values to Task 2 validation", () => {
    const template = audioTemplate([
      audioTrackInput({ source: runtimeAudioSource }),
    ]);
    const result = validateRuntimeContextV1(template, {
      ...emptyRuntimeContext(),
      inputValues: {
        music: {
          type: "image",
          media: { mediaId: "wrong-upload", mediaType: "image" },
        },
      },
    });
    expect(result).toEqual({
      ok: false,
      errors: [
        expect.objectContaining({
          code: "invalid_runtime_input_type",
          path: ["inputValues", "music"],
        }),
      ],
    });
  });
});

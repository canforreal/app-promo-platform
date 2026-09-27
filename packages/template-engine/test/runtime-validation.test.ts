import { parseTemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { validateRuntimeContextV1 } from "../src/runtime/validation.js";
import {
  emptyRuntimeContext,
  runtimeTemplate,
  runtimeTemplateInput,
} from "./runtime-fixtures.js";

function errorSummary(result: ReturnType<typeof validateRuntimeContextV1>) {
  if (result.ok) return [];
  return result.errors.map(({ code, path }) => ({ code, path }));
}

describe("Task 2 contextual runtime validation", () => {
  it("accepts each matching non-font runtime family and preserves IDs", () => {
    const result = validateRuntimeContextV1(runtimeTemplate(), {
      inputValues: {
        headline: { type: "text", value: "Runtime headline" },
        "hero-image": {
          type: "image",
          media: { mediaId: "image-upload", mediaType: "image" },
        },
        "demo-video": {
          type: "video",
          media: { mediaId: "video-upload", mediaType: "video" },
        },
        music: {
          type: "audio",
          media: { mediaId: "audio-upload", mediaType: "audio" },
        },
        "brand-color": { type: "color", value: "#aabbcc" },
      },
      themeOverrides: {},
      fontSelections: {},
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.inputValues["hero-image"]).toEqual({
        type: "image",
        media: { mediaId: "image-upload", mediaType: "image" },
      });
      expect(result.value.inputValues["brand-color"]).toEqual({
        type: "color",
        value: "#AABBCC",
      });
    }
  });

  it.each([
    ["headline", { type: "color", value: "#AABBCC" }],
    [
      "hero-image",
      { type: "video", media: { mediaId: "m", mediaType: "video" } },
    ],
    [
      "demo-video",
      { type: "image", media: { mediaId: "m", mediaType: "image" } },
    ],
    ["music", { type: "text", value: "not audio" }],
    ["brand-color", { type: "text", value: "not color" }],
    ["display-font", { type: "text", value: "not font" }],
  ])("rejects wrong family for %s", (inputId, value) => {
    const result = validateRuntimeContextV1(runtimeTemplate(), {
      ...emptyRuntimeContext(),
      inputValues: { [inputId]: value },
    });
    expect(errorSummary(result)).toContainEqual({
      code: "invalid_runtime_input_type",
      path: ["inputValues", inputId],
    });
  });

  it("rejects unknown IDs with a segment-array path", () => {
    const result = validateRuntimeContextV1(runtimeTemplate(), {
      ...emptyRuntimeContext(),
      inputValues: { unknown: { type: "text", value: "Hello" } },
    });
    expect(errorSummary(result)).toContainEqual({
      code: "unknown_runtime_input",
      path: ["inputValues", "unknown"],
    });
  });

  it("does not fall back when an explicit runtime value is malformed", () => {
    const result = validateRuntimeContextV1(runtimeTemplate(), {
      ...emptyRuntimeContext(),
      inputValues: { headline: { type: "text", value: 42 } },
    });
    expect(errorSummary(result)).toContainEqual({
      code: "invalid_runtime_input_value",
      path: ["inputValues", "headline"],
    });
  });

  it("treats empty text as supplied and validates canonical constraints", () => {
    const required = validateRuntimeContextV1(runtimeTemplate(), {
      ...emptyRuntimeContext(),
      inputValues: { headline: { type: "text", value: "" } },
    });
    expect(errorSummary(required)).toContainEqual({
      code: "invalid_runtime_input_value",
      path: ["inputValues", "headline"],
    });

    const optional = validateRuntimeContextV1(runtimeTemplate(), {
      ...emptyRuntimeContext(),
      inputValues: { "optional-text": { type: "text", value: "" } },
    });
    expect(optional.ok).toBe(true);
  });

  it("rejects mismatched media types and strict-object additions", () => {
    for (const value of [
      {
        type: "image",
        media: { mediaId: "upload", mediaType: "video" },
      },
      {
        type: "image",
        media: { mediaId: "upload", mediaType: "image", url: "https://x" },
      },
      {
        type: "image",
        media: { mediaId: "upload", mediaType: "image", raw: "bytes" },
      },
    ]) {
      const result = validateRuntimeContextV1(runtimeTemplate(), {
        ...emptyRuntimeContext(),
        inputValues: { "hero-image": value },
      });
      expect(errorSummary(result)).toContainEqual({
        code: "invalid_runtime_input_value",
        path: ["inputValues", "hero-image"],
      });
    }
  });

  it("follows the canonical required non-font rule even when unused", () => {
    const input = runtimeTemplateInput();
    (input.inputs as unknown[]).push({
      id: "required-unused",
      type: "text",
      label: "Required unused",
      required: true,
    });
    const result = validateRuntimeContextV1(
      parseTemplateV1(input),
      emptyRuntimeContext(),
    );
    expect(errorSummary(result)).toContainEqual({
      code: "missing_required_runtime_input",
      path: ["inputValues", "required-unused"],
    });
  });

  it("accumulates errors by map group and sorted key without mutation", () => {
    const runtime = {
      inputValues: {
        zzz: { type: "text", value: "x" },
        aaa: { type: "text", value: "x" },
      },
      themeOverrides: { zzz: "#FFFFFF", aaa: "bad" },
      fontSelections: {
        zzz: { source: "catalog", fontId: "x", version: "1.0.0" },
        headline: { source: "catalog", fontId: "x", version: "1.0.0" },
      },
    };
    const before = JSON.stringify(runtime);
    const first = errorSummary(
      validateRuntimeContextV1(runtimeTemplate(), runtime),
    );
    const second = errorSummary(
      validateRuntimeContextV1(runtimeTemplate(), runtime),
    );
    expect(first).toEqual(second);
    expect(first).toEqual([
      { code: "unknown_runtime_input", path: ["inputValues", "aaa"] },
      { code: "unknown_runtime_input", path: ["inputValues", "zzz"] },
      { code: "unknown_theme_override", path: ["themeOverrides", "aaa"] },
      { code: "unknown_theme_override", path: ["themeOverrides", "zzz"] },
      {
        code: "invalid_font_selection",
        path: ["fontSelections", "headline"],
      },
      {
        code: "unknown_font_selection",
        path: ["fontSelections", "zzz"],
      },
    ]);
    expect(JSON.stringify(runtime)).toBe(before);
  });
});

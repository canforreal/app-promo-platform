import type { TemplateRuntimeContextV1 } from "../src/runtime/contracts.js";
import { afterEach, describe, expect, it, vi } from "vitest";

import * as publicEngine from "../src/index.js";
import {
  compileTemplateV1,
  getCompiledTemplateDurationMsV1,
  resolveSceneGraphAtTime,
  type CompiledTemplateV1,
} from "../src/index.js";
import {
  complexEngineTemplate,
  engineRuntimeContext,
} from "./engine-integration-fixtures.js";

afterEach(() => vi.unstubAllGlobals());

describe("Task 9 public package boundary", () => {
  it("exports the canonical API without internal Task 2-8 evaluators", () => {
    expect(publicEngine.compileTemplateV1).toBeTypeOf("function");
    expect(publicEngine.getCompiledTemplateDurationMsV1).toBeTypeOf("function");
    expect(publicEngine.resolveSceneGraphAtTime).toBeTypeOf("function");
    expect(publicEngine.SCENE_GRAPH_VERSION).toBe("1.1");
    for (const internalName of [
      "resolveMediaSourceV1",
      "evaluateEasingV1",
      "flattenSceneVisualLayersV1",
      "resolveTimelineAtTimeV1",
      "resolveAudioAtTimeV1",
    ]) {
      expect(publicEngine).not.toHaveProperty(internalName);
    }
  });

  it("compiles through the exact template/runtime input family", () => {
    const result = compileTemplateV1({
      template: complexEngineTemplate(),
      runtimeContext: engineRuntimeContext(),
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(Object.keys(result.value)).toEqual([]);
      expect(getCompiledTemplateDurationMsV1(result.value)).toBe(1_000);
    }
  });
});

describe("Task 9 compile error propagation", () => {
  it.each([
    [
      {
        ...engineRuntimeContext(),
        inputValues: { unknown: { type: "text", value: "x" } },
      },
      "unknown_runtime_input",
      ["inputValues", "unknown"],
    ],
    [
      {
        ...engineRuntimeContext(),
        inputValues: {
          headline: { type: "color", value: "#FFFFFF" },
          "brand-color": { type: "color", value: "#010203" },
        },
      },
      "invalid_runtime_input_type",
      ["inputValues", "headline"],
    ],
    [
      { ...engineRuntimeContext(), themeOverrides: { unknown: "#FFFFFF" } },
      "unknown_theme_override",
      ["themeOverrides", "unknown"],
    ],
    [
      {
        ...engineRuntimeContext(),
        fontSelections: {
          "display-font": { source: "catalog", fontId: "bad id", version: "1" },
        },
      },
      "invalid_font_selection",
      ["fontSelections", "display-font"],
    ],
  ])("preserves Task 2 error %s", (runtimeContext, code, path) => {
    const result = compileTemplateV1({
      template: complexEngineTemplate(),
      runtimeContext: runtimeContext as TemplateRuntimeContextV1,
    });
    expect(result).toEqual({
      ok: false,
      errors: [expect.objectContaining({ code, path })],
    });
  });

  it.each([
    ["aspectVariantId", "portrait", "unknown_aspect_variant"],
    ["durationVariantId", "missing-variant", "unknown_duration_variant"],
  ])("preserves Task 3 selection error %s", (field, value, expectedCode) => {
    const result = compileTemplateV1({
      template: complexEngineTemplate(),
      runtimeContext: {
        ...engineRuntimeContext(),
        [field]: value,
      } as TemplateRuntimeContextV1,
    });
    expect(result).toEqual({
      ok: false,
      errors: [expect.objectContaining({ code: expectedCode, path: [field] })],
    });
  });
});

describe("Task 9 resolve errors", () => {
  it.each([Number.NaN, Number.POSITIVE_INFINITY, -1, 1_001])(
    "preserves Task 7 invalid_time for %s",
    (timeMs) => {
      const compiled = compileTemplateV1({
        template: complexEngineTemplate(),
        runtimeContext: engineRuntimeContext(),
      });
      if (!compiled.ok) throw new Error("Fixture compile failed");
      const result = resolveSceneGraphAtTime({
        compiled: compiled.value,
        timeMs,
      });
      expect(result).toEqual({
        ok: false,
        errors: [
          expect.objectContaining({ code: "invalid_time", path: ["timeMs"] }),
        ],
      });
    },
  );

  it("rejects missing grapheme capability during compilation", () => {
    vi.stubGlobal("Intl", { Segmenter: undefined });
    const compiled = compileTemplateV1({
      template: complexEngineTemplate(),
      runtimeContext: engineRuntimeContext(),
    });
    expect(compiled).toEqual({
      ok: false,
      errors: [
        expect.objectContaining({ code: "unsupported_grapheme_segmenter" }),
      ],
    });
  });

  it("fails closed for a forged compiled artifact", () => {
    expect(
      resolveSceneGraphAtTime({
        compiled: {} as CompiledTemplateV1,
        timeMs: 0,
      }),
    ).toEqual({
      ok: false,
      errors: [expect.objectContaining({ code: "engine_invariant_violation" })],
    });
  });
});

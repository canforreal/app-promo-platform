import { readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { parseTemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import * as publicEngine from "../src/index.js";
import {
  compileTemplateV1,
  resolveSceneGraphAtTime,
  type CompiledTemplateV1,
} from "../src/index.js";
import {
  complexEngineTemplate,
  engineRuntimeContext,
} from "./engine-integration-fixtures.js";
import { runtimeTemplateInput } from "./runtime-fixtures.js";

function productionSources(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory()
      ? productionSources(path)
      : extname(entry.name) === ".ts"
        ? [readFileSync(path, "utf8")]
        : [];
  });
}

function collectObjectKeys(
  value: unknown,
  keys = new Set<string>(),
): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) collectObjectKeys(item, keys);
  } else if (typeof value === "object" && value !== null) {
    for (const [key, item] of Object.entries(value)) {
      keys.add(key);
      collectObjectKeys(item, keys);
    }
  }
  return keys;
}

function assertFiniteNumbers(value: unknown): void {
  if (typeof value === "number") {
    expect(Number.isFinite(value)).toBe(true);
  } else if (Array.isArray(value)) {
    for (const item of value) assertFiniteNumbers(item);
  } else if (typeof value === "object" && value !== null) {
    for (const item of Object.values(value)) assertFiniteNumbers(item);
  }
}

describe("Task 10 executable and dependency security boundary", () => {
  it("contains no executable, renderer, IO, environment, logging, or mutable-time primitives", () => {
    const source = productionSources(
      fileURLToPath(new URL("../src", import.meta.url)),
    ).join("\n");
    for (const forbidden of [
      /\beval\s*\(/u,
      /\bnew\s+Function\b/u,
      /\bMath\.random\b/u,
      /\bDate\.now\b/u,
      /\bperformance\.now\b/u,
      /\bprocess\.env\b/u,
      /\bfetch\s*\(/u,
      /["']node:fs["']/u,
      /scene-renderer/u,
      /\bconsole\.(?:log|error)\b/u,
      /\bset(?:Timeout|Interval)\b/u,
    ]) {
      expect(source).not.toMatch(forbidden);
    }
  });

  it("keeps package-root operations limited to compile, duration access, and resolve", () => {
    for (const internal of [
      "evaluateEasingV1",
      "flattenSceneVisualLayersV1",
      "resolveTimelineAtTimeV1",
      "resolveAudioAtTimeV1",
      "segmentGraphemesV1",
      "multiplyMatrix2DV1",
      "buildSceneGroupIndexV1",
    ]) {
      expect(publicEngine).not.toHaveProperty(internal);
    }
    expect(publicEngine.compileTemplateV1).toBeTypeOf("function");
    expect(publicEngine.getCompiledTemplateDurationMsV1).toBeTypeOf("function");
    expect(publicEngine.resolveSceneGraphAtTime).toBeTypeOf("function");
  });

  it("treats script-like and prototype-like text as literal data", () => {
    const text = "<script>x</script>${x} __proto__";
    const compiled = compileTemplateV1({
      template: complexEngineTemplate(),
      runtimeContext: engineRuntimeContext({
        inputValues: { headline: { type: "text", value: text } },
      }),
    });
    if (!compiled.ok) throw new Error("compile failed");
    const resolved = resolveSceneGraphAtTime({
      compiled: compiled.value,
      timeMs: 500,
    });
    if (!resolved.ok) throw new Error("resolve failed");
    expect(resolved.value.activeScenes[0]!.layers[0]).toMatchObject({
      fullText: text,
    });
  });

  it("rejects path/URL/raw-data media and custom-font injection", () => {
    for (const mediaExtra of [
      { url: "https://example.test/x" },
      { filePath: "C:/private/x" },
      { data: "AAAA" },
    ]) {
      const result = compileTemplateV1({
        template: complexEngineTemplate(),
        runtimeContext: engineRuntimeContext({
          inputValues: {
            "hero-image": {
              type: "image",
              media: { mediaId: "media", mediaType: "image", ...mediaExtra },
            } as never,
          },
        }),
      });
      expect(result).toMatchObject({
        ok: false,
        errors: [{ code: "invalid_runtime_input_value" }],
      });
    }
    for (const fontExtra of [
      { url: "https://example.test/font" },
      { cssFamily: "Injected" },
      { path: "C:/private/font" },
    ]) {
      const result = compileTemplateV1({
        template: complexEngineTemplate(),
        runtimeContext: engineRuntimeContext({
          fontSelections: {
            "display-font": {
              source: "catalog",
              fontId: "font-safe",
              version: "1.0.0",
              ...fontExtra,
            } as never,
          },
        }),
      });
      expect(result).toMatchObject({
        ok: false,
        errors: [{ code: "invalid_font_selection" }],
      });
    }
  });

  it("handles own __proto__/constructor IDs without pollution or collisions", () => {
    const input = runtimeTemplateInput();
    input.inputs = [
      { id: "__proto__", type: "text", label: "Proto", required: true },
      {
        id: "constructor",
        type: "color",
        label: "Constructor",
        required: true,
      },
    ];
    const layer = (
      input.scenes as Array<{ layers: Record<string, unknown>[] }>
    )[0]!.layers[0]!;
    layer.content = { kind: "input", inputId: "__proto__" };
    layer.color = { kind: "input", inputId: "constructor" };
    delete layer.fontInputId;
    const runtimeContext = JSON.parse(
      '{"inputValues":{"__proto__":{"type":"text","value":"safe"},"constructor":{"type":"color","value":"#ABCDEF"}},"themeOverrides":{},"fontSelections":{}}',
    );
    const compiled = compileTemplateV1({
      template: parseTemplateV1(input),
      runtimeContext,
    });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    if (!compiled.ok)
      throw new Error(compiled.errors[0]?.message ?? "compile failed");
    const resolved = resolveSceneGraphAtTime({
      compiled: compiled.value,
      timeMs: 0,
    });
    expect(resolved).toMatchObject({
      ok: true,
      value: {
        activeScenes: [{ layers: [{ fullText: "safe", color: "#ABCDEF" }] }],
      },
    });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("handles prototype-like scene, group, and layer IDs through safe indexes", () => {
    const input = runtimeTemplateInput();
    input.scenes = JSON.parse(`[
      {
        "id": "constructor",
        "durationMs": 1000,
        "layers": [
          {
            "id": "__proto__",
            "type": "group",
            "transform": {"x": 1, "y": 0, "width": 100, "height": 100, "anchorX": 0, "anchorY": 0},
            "childLayerIds": ["prototype"]
          },
          {
            "id": "prototype",
            "type": "shape",
            "transform": {"x": 2, "y": 0, "width": 100, "height": 100, "anchorX": 0, "anchorY": 0},
            "shape": "rectangle",
            "fill": {"kind": "static", "value": "#ABCDEF"}
          }
        ]
      }
    ]`);
    const compiled = compileTemplateV1({
      template: parseTemplateV1(input),
      runtimeContext: {
        inputValues: {},
        themeOverrides: {},
        fontSelections: {},
      },
    });
    if (!compiled.ok) throw new Error("compile failed");
    const resolved = resolveSceneGraphAtTime({
      compiled: compiled.value,
      timeMs: 0,
    });
    expect(resolved).toMatchObject({
      ok: true,
      value: {
        activeScenes: [
          {
            sceneId: "constructor",
            layers: [{ layerId: "prototype", worldTransform: { tx: 3 } }],
          },
        ],
      },
    });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("does not treat inherited enumerable runtime keys as explicit entries", () => {
    const inputValues = Object.create({
      inherited: { type: "text", value: "bad" },
    });
    const result = compileTemplateV1({
      template: complexEngineTemplate(),
      runtimeContext: {
        inputValues,
        themeOverrides: {},
        fontSelections: {},
      },
    });
    expect(result).toMatchObject({
      ok: false,
      errors: [{ code: "invalid_runtime_input_value", path: ["inputValues"] }],
    });
    if (!result.ok) {
      expect(result.errors).not.toContainEqual(
        expect.objectContaining({ path: ["inputValues", "inherited"] }),
      );
    }
  });

  it("fails closed for forged artifacts and exposes safe exact error data", () => {
    const result = resolveSceneGraphAtTime({
      compiled: Object.create(null) as CompiledTemplateV1,
      timeMs: 0,
    });
    expect(() => JSON.stringify(result)).not.toThrow();
    expect(result).toEqual({
      ok: false,
      errors: [
        {
          code: "engine_invariant_violation",
          path: null,
          message: "Compiled template identity invariant failed",
        },
      ],
    });
    expect(JSON.parse(JSON.stringify(result))).not.toHaveProperty("stack");
    if (!result.ok)
      expect(Object.keys(result.errors[0]!).sort()).toEqual([
        "code",
        "message",
        "path",
      ]);
  });

  it("emits finite JSON data without compiled or unresolved internal fields", () => {
    const compiled = compileTemplateV1({
      template: complexEngineTemplate(),
      runtimeContext: engineRuntimeContext(),
    });
    if (!compiled.ok) throw new Error("compile failed");
    const resolved = resolveSceneGraphAtTime({
      compiled: compiled.value,
      timeMs: 500.5,
    });
    if (!resolved.ok) throw new Error("resolve failed");

    expect(() => JSON.stringify(resolved.value)).not.toThrow();
    assertFiniteNumbers(resolved.value);
    const keys = collectObjectKeys(resolved.value);
    for (const forbidden of [
      "runtimeContext",
      "sourceLayer",
      "groupParent",
      "keyframes",
      "fontInputId",
      "dependencyIndex",
      "layerIndex",
      "compiled",
      "locked",
      "debug",
      "editorMetadata",
      "url",
      "filePath",
      "storagePath",
      "rawBytes",
    ]) {
      expect(keys.has(forbidden)).toBe(false);
    }
  });
});

import { parseTemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import {
  compileTemplateV1,
  resolveSceneGraphAtTime,
  type ResolvedSceneGraphV1,
} from "../src/index.js";
import {
  complexEngineTemplate,
  complexEngineTemplateInput,
  engineRuntimeContext,
  transitionEngineTemplate,
} from "./engine-integration-fixtures.js";

function compile(
  template = complexEngineTemplate(),
  runtimeContext = engineRuntimeContext(),
) {
  const result = compileTemplateV1({ template, runtimeContext });
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "compile failed");
  return result.value;
}

function resolve(
  compiled: ReturnType<typeof compile>,
  timeMs: number,
): ResolvedSceneGraphV1 {
  const result = resolveSceneGraphAtTime({ compiled, timeMs });
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "resolve failed");
  return result.value;
}

describe("Task 10 deterministic public engine behavior", () => {
  it("is independent of structurally equal caller object identity", () => {
    const template = complexEngineTemplate();
    const runtime = engineRuntimeContext();
    const clonedTemplate = JSON.parse(JSON.stringify(template));
    const clonedRuntime = JSON.parse(JSON.stringify(runtime));

    expect(resolve(compile(template, runtime), 500.25)).toEqual(
      resolve(compile(clonedTemplate, clonedRuntime), 500.25),
    );
  });

  it("preserves cross-time and cross-compiled isolation", () => {
    const compiledA = compile();
    const runtimeB = engineRuntimeContext({
      inputValues: {
        headline: { type: "text", value: "Second artifact" },
      },
    });
    const compiledB = compile(complexEngineTemplate(), runtimeB);
    const a100 = resolve(compiledA, 100);
    const b500 = resolve(compiledB, 500);
    expect(resolve(compiledA, 900)).not.toEqual(a100);
    expect(resolve(compiledB, 100)).not.toEqual(b500);
    expect(resolve(compiledA, 100)).toEqual(a100);
    expect(resolve(compiledB, 500)).toEqual(b500);
  });

  it("returns independent nested graph values on every resolve", () => {
    const compiled = compile();
    const canonical = resolve(compiled, 500);
    const mutated = resolve(compiled, 500) as unknown as {
      activeScenes: Array<{
        layers: Array<{ worldTransform: { tx: number } }>;
      }>;
      audio: Array<{ gain: number }>;
    };
    mutated.activeScenes[0]!.layers[0]!.worldTransform.tx = 999_999;
    mutated.audio[0]!.gain = 999_999;
    expect(resolve(compiled, 500)).toEqual(canonical);
  });

  it("returns independent error objects and deterministic error ordering", () => {
    const compiled = compile();
    const first = resolveSceneGraphAtTime({ compiled, timeMs: -1 });
    const second = resolveSceneGraphAtTime({ compiled, timeMs: -1 });
    expect(first).toEqual(second);
    if (first.ok) throw new Error("expected failure");
    (first.errors[0] as { message: string }).message = "caller mutation";
    expect(resolveSceneGraphAtTime({ compiled, timeMs: -1 })).toEqual(second);
  });

  it("repeats transition boundaries and the final endpoint without state", () => {
    const compiled = compile(transitionEngineTemplate(), {
      inputValues: {},
      themeOverrides: {},
      fontSelections: {},
    });
    const times = [799.999, 800, 800.001, 999.999, 1_000, 1_000.001, 1_800];
    const first = times.map((timeMs) => resolve(compiled, timeMs));
    const second = times.map((timeMs) => resolve(compiled, timeMs));
    expect(second).toEqual(first);
    expect(resolve(compiled, 1_800)).toEqual(resolve(compiled, 1_800));
  });

  it("snapshots runtime media, font, theme, and template-layer data", () => {
    const input = complexEngineTemplateInput();
    const layers = (
      input.scenes as Array<{ layers: Record<string, unknown>[] }>
    )[0]!.layers;
    const image = layers.find((layer) => layer.id === "image-main")!;
    image.source = { kind: "input", inputId: "hero-image" };
    const template = parseTemplateV1(input);
    const runtime = engineRuntimeContext({
      inputValues: {
        "hero-image": {
          type: "image",
          media: { mediaId: "media-original", mediaType: "image" },
        },
      },
      themeOverrides: { accent: "#ABCDEF" },
      fontSelections: {
        "display-font": {
          source: "catalog",
          fontId: "font-original",
          version: "1.0.0",
        },
      },
    });
    const compiled = compile(template, runtime);

    (
      runtime.inputValues["hero-image"] as {
        media: { mediaId: string };
      }
    ).media.mediaId = "media-mutated";
    (runtime.themeOverrides as Record<string, string>).accent = "#000000";
    (runtime.fontSelections["display-font"] as { fontId: string }).fontId =
      "font-mutated";
    (template.scenes[0]!.layers[0]!.transform as { x: number }).x = 999;

    const graph = resolve(compiled, 500);
    expect(
      graph.activeScenes[0]!.layers.find((node) => node.type === "image"),
    ).toMatchObject({
      source: { media: { mediaId: "media-original" } },
    });
    expect(
      graph.activeScenes[0]!.layers.find((node) => node.type === "text"),
    ).toMatchObject({
      font: { fontId: "font-original" },
      worldTransform: { tx: 10 },
    });
    expect(
      graph.activeScenes[0]!.layers.find((node) => node.type === "effect"),
    ).toMatchObject({
      effect: { color: "#ABCDEF" },
    });
  });
});

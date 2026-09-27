import { parseTemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import {
  compileTemplateV1,
  resolveSceneGraphAtTime,
  resolvedSceneGraphV1Schema,
} from "../src/index.js";
import {
  compileEngineFixture,
  complexEngineTemplateInput,
  complexEngineTemplate,
  engineRuntimeContext,
  transitionEngineTemplate,
} from "./engine-integration-fixtures.js";
import { runtimeTemplateInput } from "./runtime-fixtures.js";

function resolve(
  compiled: ReturnType<typeof compileEngineFixture>,
  timeMs: number,
) {
  const result = resolveSceneGraphAtTime({ compiled, timeMs });
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "Resolution failed");
  expect(resolvedSceneGraphV1Schema.safeParse(result.value).success).toBe(true);
  return result.value;
}

describe("Task 9 minimal and transition integration", () => {
  it("resolves a minimal one-scene graph at start, middle, and final endpoint", () => {
    const input = runtimeTemplateInput();
    input.audioTracks = [];
    const template = parseTemplateV1(input);
    const compiledResult = compileTemplateV1({
      template,
      runtimeContext: {
        inputValues: {},
        themeOverrides: {},
        fontSelections: {},
      },
    });
    if (!compiledResult.ok) throw new Error("Compile failed");
    for (const timeMs of [0, 1_000, 2_000]) {
      const graph = resolve(compiledResult.value, timeMs);
      expect(graph).toMatchObject({
        sceneGraphVersion: "1.1",
        timeMs,
        totalDurationMs: 2_000,
        transition: null,
      });
      expect(graph.activeScenes).toHaveLength(1);
      expect(graph).not.toHaveProperty("layers");
    }
    expect(
      resolve(compiledResult.value, 2_000).activeScenes[0]?.localTimeMs,
    ).toBe(2_000);
  });

  it("preserves Task 7 transition boundaries and active-scene order", () => {
    const template = transitionEngineTemplate();
    const compiledResult = compileTemplateV1({
      template,
      runtimeContext: {
        inputValues: {},
        themeOverrides: {},
        fontSelections: {},
      },
    });
    if (!compiledResult.ok) throw new Error("Compile failed");

    expect(resolve(compiledResult.value, 799.5).activeScenes).toHaveLength(1);
    const start = resolve(compiledResult.value, 800);
    expect(start.activeScenes.map((scene) => scene.sceneId)).toEqual([
      "from-scene",
      "to-scene",
    ]);
    expect(start.transition).toMatchObject({
      rawProgress: 0,
      easedProgress: 0,
    });
    expect(resolve(compiledResult.value, 900).transition).toMatchObject({
      rawProgress: 0.5,
      easedProgress: 0.5,
    });
    expect(resolve(compiledResult.value, 1_000)).toMatchObject({
      activeScenes: [{ sceneId: "to-scene", localTimeMs: 200 }],
      transition: null,
    });
    expect(resolve(compiledResult.value, 1_800)).toMatchObject({
      activeScenes: [{ sceneId: "to-scene", localTimeMs: 1_000 }],
      transition: null,
    });
  });
});

describe("Task 9 seven-node assembly", () => {
  it("assembles all seven strict variants and never emits a group", () => {
    const graph = resolve(compileEngineFixture(), 500);
    const nodes = graph.activeScenes[0]?.layers ?? [];
    expect(nodes.map((node) => node.type)).toEqual([
      "text",
      "image",
      "video",
      "shape",
      "device",
      "card",
      "effect",
    ]);
    expect(
      nodes.some((node) => (node as { type: string }).type === "group"),
    ).toBe(false);

    expect(nodes.find((node) => node.type === "text")).toMatchObject({
      fullText: "A👨‍👩‍👧‍👦B",
      visibleText: "A👨‍👩‍👧‍👦B",
      font: {
        source: "templateDependency",
        dependencyId: "font-alt",
      },
      color: "#FFFFFF",
      maxLines: null,
      minFontSize: 24,
    });
    expect(nodes.find((node) => node.type === "image")).toMatchObject({
      source: { source: "templateAsset", mediaType: "image" },
      fit: "cover",
      borderRadius: 12,
      mask: "roundedRect",
    });
    expect(nodes.find((node) => node.type === "shape")).toMatchObject({
      fill: "#010203",
      stroke: "#334455",
      worldTransform: { tx: 90 },
    });
    expect(nodes.find((node) => node.type === "device")).toMatchObject({
      device: { dependencyId: "device-phone", resourceId: "phone-pro" },
      screenSource: { source: "templateAsset", mediaType: "image" },
      screenFit: "fill",
      screenPlayback: null,
    });
    expect(nodes.find((node) => node.type === "card")).toMatchObject({
      background: "#445566",
      borderColor: "#778899",
      borderWidth: 1,
      shadowPreset: "md",
    });
    expect(nodes.find((node) => node.type === "effect")).toMatchObject({
      worldTransform: { tx: 80 },
      opacity: 0.4,
      blur: 20,
      effect: { type: "glow", color: "#334455", blur: 75 },
    });
  });

  it("applies aspect canvas, transform, and text layout before resolution", () => {
    const compiled = compileEngineFixture(
      complexEngineTemplate(),
      engineRuntimeContext({ aspectVariantId: "square" }),
    );
    const graph = resolve(compiled, 500);
    const text = graph.activeScenes[0]?.layers.find(
      (node) => node.type === "text",
    );
    expect(graph.canvas).toEqual({ width: 1080, height: 1080 });
    expect(text).toMatchObject({
      width: 500,
      worldTransform: { tx: 110 },
      fontSize: 48,
      maxLines: 2,
      minFontSize: 20,
    });
  });

  it("keeps Unicode typewriter output on grapheme boundaries", () => {
    const text = resolve(
      compileEngineFixture(),
      250,
    ).activeScenes[0]?.layers.find((node) => node.type === "text");
    expect(text).toMatchObject({ visibleText: "A" });
  });

  it.each([
    [
      { type: "grain", amount: 0.4, seed: 42 },
      { type: "grain", amount: 0.4, seed: 42 },
    ],
    [
      {
        type: "dotPattern",
        color: { kind: "static", value: "#ABCDEF" },
        spacing: 20,
        radius: 2,
        opacity: 0.5,
      },
      {
        type: "dotPattern",
        color: "#ABCDEF",
        spacing: 20,
        radius: 2,
        opacity: 0.5,
      },
    ],
    [
      {
        type: "gridPattern",
        color: { kind: "theme", token: "accent" },
        spacing: 24,
        lineWidth: 1,
        opacity: 0.25,
      },
      {
        type: "gridPattern",
        color: "#334455",
        spacing: 24,
        lineWidth: 1,
        opacity: 0.25,
      },
    ],
  ])("assembles canonical %s effect data", (effect, expected) => {
    const input = complexEngineTemplateInput();
    const scene = (
      input.scenes as Array<{ layers: Record<string, unknown>[] }>
    )[0];
    const layer = scene?.layers.find(
      (candidate) => candidate.id === "effect-main",
    );
    if (layer === undefined) throw new Error("Effect fixture failed");
    layer.effect = effect;
    const graph = resolve(
      compileEngineFixture(parseTemplateV1(input), engineRuntimeContext()),
      500,
    );
    expect(
      graph.activeScenes[0]?.layers.find((node) => node.type === "effect"),
    ).toMatchObject({ effect: expected });
  });

  it("normalizes optional public node fields to explicit null", () => {
    const input = complexEngineTemplateInput();
    const scene = (
      input.scenes as Array<{ layers: Record<string, unknown>[] }>
    )[0];
    const image = scene?.layers.find((layer) => layer.id === "image-main");
    const shape = scene?.layers.find((layer) => layer.id === "shape-main");
    const card = scene?.layers.find((layer) => layer.id === "card-main");
    if (image === undefined || shape === undefined || card === undefined) {
      throw new Error("Nullable fixture failed");
    }
    delete image.borderRadius;
    delete image.mask;
    delete shape.stroke;
    delete shape.strokeWidth;
    delete shape.cornerRadius;
    delete card.borderColor;
    delete card.borderWidth;
    delete card.shadowPreset;
    const graph = resolve(
      compileEngineFixture(parseTemplateV1(input), engineRuntimeContext()),
      500,
    );
    expect(
      graph.activeScenes[0]?.layers.find((node) => node.type === "image"),
    ).toMatchObject({
      borderRadius: null,
      mask: null,
    });
    expect(
      graph.activeScenes[0]?.layers.find((node) => node.type === "shape"),
    ).toMatchObject({
      stroke: null,
      strokeWidth: null,
      cornerRadius: null,
    });
    expect(
      graph.activeScenes[0]?.layers.find((node) => node.type === "card"),
    ).toMatchObject({
      borderColor: null,
      borderWidth: null,
      shadowPreset: null,
    });
  });

  it("emits only layers admitted by local and ancestor visibility gates", () => {
    const input = complexEngineTemplateInput();
    const scene = (
      input.scenes as Array<{ layers: Record<string, unknown>[] }>
    )[0];
    const image = scene?.layers.find((layer) => layer.id === "image-main");
    const shape = scene?.layers.find((layer) => layer.id === "shape-main");
    const group = scene?.layers.find((layer) => layer.id === "group-main");
    if (image === undefined || shape === undefined || group === undefined) {
      throw new Error("Visibility fixture failed");
    }
    image.activeRange = { startMs: 600, endMs: 900 };
    shape.visible = false;
    group.visible = false;
    const graph = resolve(
      compileEngineFixture(parseTemplateV1(input), engineRuntimeContext()),
      500,
    );
    expect(
      graph.activeScenes[0]?.layers.map((node) => node.layerId),
    ).not.toEqual(
      expect.arrayContaining(["image-main", "shape-main", "effect-main"]),
    );
  });
});

describe("Task 9 media, audio, and duration integration", () => {
  it("uses scene-local video playback, activeRange start, fractions, and no modulo", () => {
    const compiled = compileEngineFixture();
    const atStart = resolve(compiled, 100).activeScenes[0]?.layers.find(
      (node) => node.type === "video",
    );
    const fractional = resolve(compiled, 250.5).activeScenes[0]?.layers.find(
      (node) => node.type === "video",
    );
    expect(atStart).toMatchObject({
      requestedPlaybackMs: 200,
      loop: true,
      muted: false,
    });
    expect(fractional).toMatchObject({ requestedPlaybackMs: 350.5 });
  });

  it("integrates Task 8 audio fades and final-endpoint omission", () => {
    const compiled = compileEngineFixture();
    expect(resolve(compiled, 99).audio).toEqual([]);
    expect(resolve(compiled, 100).audio[0]).toMatchObject({
      audioTrackId: "audio-main",
      requestedPlaybackMs: 50,
      gain: 0,
      loop: true,
      source: { source: "templateAsset", mediaType: "audio" },
    });
    expect(resolve(compiled, 200).audio[0]?.gain).toBeCloseTo(0.4);
    expect(resolve(compiled, 1_000).audio).toEqual([]);
  });

  it("uses selected duration for root timing and final endpoint", () => {
    const compiled = compileEngineFixture(
      complexEngineTemplate(),
      engineRuntimeContext({ durationVariantId: "long" }),
    );
    const graph = resolve(compiled, 1_500);
    expect(graph.totalDurationMs).toBe(1_500);
    expect(graph.activeScenes[0]).toMatchObject({
      localTimeMs: 1_500,
      durationMs: 1_500,
    });
    expect(graph.audio).toEqual([]);
  });
});

describe("Task 9 determinism and compiled reuse", () => {
  it("compiles a stable snapshot independent of later caller mutation", () => {
    const template = complexEngineTemplate();
    const runtimeContext = engineRuntimeContext();
    const before = JSON.stringify({ template, runtimeContext });
    const compiledResult = compileTemplateV1({ template, runtimeContext });
    const repeatedCompile = compileTemplateV1({ template, runtimeContext });
    if (!compiledResult.ok) throw new Error("Compile failed");
    expect(repeatedCompile).toEqual(compiledResult);
    expect(JSON.stringify({ template, runtimeContext })).toBe(before);
    (template.scenes[0] as { durationMs: number }).durationMs = 999;
    (
      runtimeContext.inputValues.headline as { type: "text"; value: string }
    ).value = "Mutated";

    const graph = resolve(compiledResult.value, 500);
    expect(graph.totalDurationMs).toBe(1_000);
    expect(graph.activeScenes[0]?.layers[0]).toMatchObject({
      fullText: "A👨‍👩‍👧‍👦B",
    });
  });

  it("resolves one compiled artifact repeatedly without mutation or state accumulation", () => {
    const compiled = compileEngineFixture();
    const times = [0, 100.5, 500, 900, 1_000];
    const first = times.map((timeMs) => resolve(compiled, timeMs));
    const second = times.map((timeMs) => resolve(compiled, timeMs));
    expect(second).toEqual(first);
    expect(resolve(compiled, 500)).toEqual(resolve(compiled, 500));
  });

  it("round-trips the complete graph as canonical JSON without internal state", () => {
    const graph = resolve(compileEngineFixture(), 500);
    const roundTrip = resolvedSceneGraphV1Schema.parse(
      JSON.parse(JSON.stringify(graph)),
    );
    expect(roundTrip).toEqual(graph);
    expect(graph).not.toHaveProperty("compiledState");
    expect(graph).not.toHaveProperty("rawTemplate");
    expect(
      graph.activeScenes[0]?.layers.every((node) => !("locked" in node)),
    ).toBe(true);
  });
});

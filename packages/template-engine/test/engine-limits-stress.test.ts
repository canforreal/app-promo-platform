import { parseTemplateV1, type TemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { compileTemplateV1, resolveSceneGraphAtTime } from "../src/index.js";
import { group, shape, transform } from "./group-flattening-fixtures.js";
import {
  emptyRuntimeContext,
  runtimeTemplateInput,
} from "./runtime-fixtures.js";

function baseInput(): Record<string, unknown> {
  const input = runtimeTemplateInput();
  input.inputs = [];
  input.dependencies = [];
  input.scenes = [];
  return input;
}

function compile(template: TemplateV1, runtimeContext = emptyRuntimeContext()) {
  const result = compileTemplateV1({ template, runtimeContext });
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "compile failed");
  return result.value;
}

function resolve(compiled: ReturnType<typeof compile>, timeMs: number) {
  const result = resolveSceneGraphAtTime({ compiled, timeMs });
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "resolve failed");
  return result.value;
}

describe("Task 10 canonical-limit stress", () => {
  it("compiles and resolves 50 scenes with 500 total visual layers", () => {
    const input = baseInput();
    input.scenes = Array.from({ length: 50 }, (_, sceneIndex) => ({
      id: `scene-${sceneIndex}`,
      durationMs: 1_000,
      layers: Array.from({ length: 10 }, (_, layerIndex) =>
        shape(`layer-${sceneIndex}-${layerIndex}`, { zIndex: layerIndex }),
      ),
    }));
    input.transitions = Array.from({ length: 49 }, (_, index) => ({
      fromSceneId: `scene-${index}`,
      toSceneId: `scene-${index + 1}`,
      type: "fade",
      durationMs: 100,
      easing: "linear",
    }));
    const compiled = compile(parseTemplateV1(input));
    expect(resolve(compiled, 0).activeScenes[0]!.layers).toHaveLength(10);
    expect(resolve(compiled, 900).activeScenes).toHaveLength(2);
    expect(resolve(compiled, 45_099.5).activeScenes[0]!.sceneId).toBe(
      "scene-49",
    );
    expect(resolve(compiled, 45_100).activeScenes[0]!.layers).toHaveLength(10);
  });

  it("resolves a 499-group chain iteratively and emits its leaf once", () => {
    const input = baseInput();
    const layers = Array.from({ length: 499 }, (_, index) =>
      group(`group-${index}`, [index === 498 ? "leaf" : `group-${index + 1}`], {
        transform: transform({ x: 1 }),
      }),
    );
    layers.push(shape("leaf", { transform: transform({ x: 1 }) }) as never);
    input.scenes = [{ id: "deep", durationMs: 1_000, layers }];
    const graph = resolve(compile(parseTemplateV1(input)), 500);
    expect(graph.activeScenes[0]!.layers).toHaveLength(1);
    expect(graph.activeScenes[0]!.layers[0]).toMatchObject({
      layerId: "leaf",
      worldTransform: { tx: 500 },
    });
  });

  it.each([
    ["hidden", { visible: false }],
    ["inactive", { activeRange: { startMs: 100, endMs: 900 } }],
  ])(
    "prunes a public-pipeline deep %s group branch before propagation",
    (_name, gate) => {
      const input = baseInput();
      const layers = Array.from({ length: 156 }, (_, index) =>
        group(
          `overflow-group-${index}`,
          [index === 155 ? "leaf" : `overflow-group-${index + 1}`],
          {
            transform: transform({ scaleX: 100, scaleY: 100 }),
            ...(index === 0 ? gate : {}),
          },
        ),
      );
      layers.push(shape("leaf") as never);
      input.scenes = [{ id: "pruned", durationMs: 1_000, layers }];
      const compiled = compile(parseTemplateV1(input));
      const first = resolve(compiled, 0);
      const second = resolve(compiled, 0);
      expect(first.activeScenes).toMatchObject([{ layers: [] }]);
      expect(second).toEqual(first);
    },
  );

  it("resolves a maximum-width group without duplicates and preserves ordering", () => {
    const input = baseInput();
    const children = Array.from({ length: 100 }, (_, index) => `wide-${index}`);
    input.scenes = [
      {
        id: "wide",
        durationMs: 1_000,
        layers: [
          group("wide-group", children),
          ...children.map((id, index) => shape(id, { zIndex: index % 5 })),
        ],
      },
    ];
    const layers = resolve(compile(parseTemplateV1(input)), 500)
      .activeScenes[0]!.layers;
    expect(layers).toHaveLength(100);
    expect(new Set(layers.map((layer) => layer.layerId))).toHaveLength(100);
    expect(layers.map((layer) => layer.layerId).slice(0, 3)).toEqual([
      "wide-0",
      "wide-5",
      "wide-10",
    ]);
  });

  it("resolves 500 keyframes and 16 simultaneously active audio tracks", () => {
    const input = baseInput();
    input.dependencies = [
      {
        dependencyId: "audio-asset",
        type: "asset",
        mediaType: "audio",
        resourceId: "audio-resource",
        version: "1.0.0",
      },
    ];
    input.scenes = [
      {
        id: "animated",
        durationMs: 1_000,
        layers: [
          shape("animated-shape", {
            animations: [
              {
                property: "x",
                keyframes: Array.from({ length: 500 }, (_, timeMs) => ({
                  timeMs,
                  value: timeMs,
                  easing: "linear",
                })),
              },
            ],
          }),
        ],
      },
    ];
    input.audioTracks = Array.from({ length: 16 }, (_, index) => ({
      id: `audio-${index}`,
      source: { kind: "asset", dependencyId: "audio-asset" },
      startMs: 0,
      endMs: 1_000,
      volume: index / 15,
      loop: false,
    }));
    const compiled = compile(parseTemplateV1(input));
    expect(resolve(compiled, 250).activeScenes[0]!.layers[0]).toMatchObject({
      worldTransform: { tx: 250 },
    });
    const graph = resolve(compiled, 500);
    expect(graph.activeScenes[0]!.layers[0]).toMatchObject({
      worldTransform: { tx: 499 },
    });
    expect(graph.audio).toHaveLength(16);
    expect(graph.audio[0]!.gain).toBe(0);
    expect(graph.audio[15]!.gain).toBe(1);
  });

  it("compiles maximum input/aspect/duration variant counts and reuses the artifact", () => {
    const input = baseInput();
    input.inputs = Array.from({ length: 100 }, (_, index) => ({
      id: `input-${index}`,
      type: "text",
      label: `Input ${index}`,
      required: false,
    }));
    input.scenes = [
      {
        id: "variant-scene",
        durationMs: 1_000,
        layers: [shape("variant-layer")],
      },
    ];
    input.aspectVariants = ["portrait", "square", "landscape"].map(
      (id, index) => ({
        id,
        canvas: { width: 1_000 + index, height: 2_000 - index },
        layerOverrides: { "variant-layer": { transform: { x: index + 1 } } },
      }),
    );
    input.durationVariants = Array.from({ length: 20 }, (_, index) => ({
      id: `duration-${index}`,
      sceneDurationsMs: { "variant-scene": 1_000 + index },
    }));
    const compiled = compile(parseTemplateV1(input), {
      ...emptyRuntimeContext(),
      aspectVariantId: "landscape",
      durationVariantId: "duration-19",
    });
    const times = Array.from(
      { length: 200 },
      (_, index) => (index * 1_019) / 199,
    );
    const first = times.map((timeMs) => resolve(compiled, timeMs));
    const second = times.map((timeMs) => resolve(compiled, timeMs));
    expect(second).toEqual(first);
    expect(first.at(-1)).toMatchObject({
      totalDurationMs: 1_019,
      canvas: { width: 1_002, height: 1_998 },
      activeScenes: [{ layers: [{ worldTransform: { tx: 3 } }] }],
    });
  });
});

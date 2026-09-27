import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  TEMPLATE_SCHEMA_LIMITS,
  parseTemplateV1,
  utf8ByteLength,
  validateTemplateV1,
} from "../src/index.ts";

type JsonRecord = Record<string, unknown>;

function baseTemplate(): JsonRecord {
  return {
    schemaVersion: "1.0",
    templateId: "limit-template",
    templateVersion: "1.0.0",
    metadata: { name: "Limit Template", locale: "en" },
    category: { categoryId: "test" },
    accessTier: "free",
    canvas: { width: 1080, height: 1920 },
    themeTokens: {
      primary: "#111111",
      secondary: "#222222",
      accent: "#333333",
      background: "#444444",
      text: "#FFFFFF",
    },
    scenes: [{ id: "scene", durationMs: 1000, layers: [] }],
  };
}

function shapeLayer(id: string): JsonRecord {
  return {
    id,
    type: "shape",
    transform: { x: 0, y: 0, width: 1, height: 1 },
    shape: "rectangle",
    fill: { kind: "theme", token: "primary" },
  };
}

function scenesOf(template: JsonRecord): JsonRecord[] {
  return template.scenes as JsonRecord[];
}

function layersOf(template: JsonRecord, sceneIndex = 0): JsonRecord[] {
  return scenesOf(template)[sceneIndex]?.layers as JsonRecord[];
}

function expectInvalidCode(template: unknown, code: string): void {
  const result = validateTemplateV1(template);
  expect(result.valid).toBe(false);
  if (!result.valid) {
    expect(result.errors.map((issue) => issue.code)).toContain(code);
    expect("template" in result).toBe(false);
  }
}

describe("canonical defensive limits", () => {
  it("exports the reviewed safety ceilings", () => {
    expect(TEMPLATE_SCHEMA_LIMITS).toMatchObject({
      serializedTemplateBytes: 1_048_576,
      scenes: 50,
      totalLayers: 500,
      inputs: 100,
      tags: 50,
      animationTracksPerLayer: 32,
      keyframesPerTrack: 500,
      transitions: 100,
      audioTracks: 16,
      aspectVariants: 3,
      durationVariants: 20,
      totalComputedDurationMs: 120_000,
      identifierLength: 128,
      nameLength: 120,
      labelLength: 120,
      descriptionLength: 1000,
    });
  });

  it("accepts 500 total layers across scenes and rejects 501 globally", () => {
    const accepted = baseTemplate();
    accepted.scenes = [
      {
        id: "first",
        durationMs: 1000,
        layers: Array.from({ length: 250 }, (_, index) =>
          shapeLayer(`first-${index}`),
        ),
      },
      {
        id: "second",
        durationMs: 1000,
        layers: Array.from({ length: 250 }, (_, index) =>
          shapeLayer(`second-${index}`),
        ),
      },
    ];
    expect(validateTemplateV1(accepted).valid).toBe(true);

    layersOf(accepted, 1).push(shapeLayer("overflow"));
    expectInvalidCode(accepted, "total_layer_limit_exceeded");
  });

  it("accepts 50 scenes and rejects 51", () => {
    const accepted = baseTemplate();
    accepted.scenes = Array.from({ length: 50 }, (_, index) => ({
      id: `scene-${index}`,
      durationMs: 1000,
      layers: [],
    }));
    expect(validateTemplateV1(accepted).valid).toBe(true);

    scenesOf(accepted).push({ id: "scene-50", durationMs: 1000, layers: [] });
    expectInvalidCode(accepted, "invalid_scene");
  });

  it("accepts 100 inputs and rejects 101", () => {
    const accepted = baseTemplate();
    accepted.inputs = Array.from({ length: 100 }, (_, index) => ({
      id: `input-${index}`,
      type: "text",
      label: `Input ${index}`,
      required: false,
    }));
    expect(validateTemplateV1(accepted).valid).toBe(true);
    (accepted.inputs as JsonRecord[]).push({
      id: "input-100",
      type: "text",
      label: "Input 100",
      required: false,
    });
    expectInvalidCode(accepted, "invalid_input");
  });

  it("accepts 50 tags and rejects 51", () => {
    const accepted = baseTemplate();
    accepted.tags = Array.from({ length: 50 }, (_, index) => `tag-${index}`);
    expect(validateTemplateV1(accepted).valid).toBe(true);
    (accepted.tags as string[]).push("tag-50");
    expectInvalidCode(accepted, "invalid_tags");
  });

  it("accepts 500 ordered keyframes and rejects 501", () => {
    const accepted = baseTemplate();
    scenesOf(accepted)[0]!.durationMs = 1000;
    layersOf(accepted).push({
      ...shapeLayer("animated"),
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
    });
    expect(validateTemplateV1(accepted).valid).toBe(true);
    const track = layersOf(accepted)[0]!.animations as JsonRecord[];
    (track[0]!.keyframes as JsonRecord[]).push({
      timeMs: 500,
      value: 500,
      easing: "linear",
    });
    expectInvalidCode(accepted, "invalid_scene");
  });

  it("accepts 16 audio tracks and rejects 17", () => {
    const accepted = baseTemplate();
    accepted.inputs = [
      { id: "music", type: "audio", label: "Music", required: false },
    ];
    accepted.audioTracks = Array.from({ length: 16 }, (_, index) => ({
      id: `track-${index}`,
      source: { kind: "input", inputId: "music" },
      startMs: 0,
      volume: 1,
      loop: false,
    }));
    expect(validateTemplateV1(accepted).valid).toBe(true);
    (accepted.audioTracks as JsonRecord[]).push({
      id: "track-16",
      source: { kind: "input", inputId: "music" },
      startMs: 0,
      volume: 1,
      loop: false,
    });
    expectInvalidCode(accepted, "invalid_audio_track");
  });

  it("accepts the three canonical aspects and rejects a fourth entry", () => {
    const accepted = baseTemplate();
    accepted.aspectVariants = ["portrait", "square", "landscape"].map((id) => ({
      id,
      canvas: { width: 100, height: 100 },
      layerOverrides: {},
    }));
    expect(validateTemplateV1(accepted).valid).toBe(true);
    (accepted.aspectVariants as JsonRecord[]).push({
      id: "square",
      canvas: { width: 100, height: 100 },
      layerOverrides: {},
    });
    expectInvalidCode(accepted, "invalid_aspect_variant");
  });

  it("accepts 20 complete duration variants and rejects 21", () => {
    const accepted = baseTemplate();
    accepted.durationVariants = Array.from({ length: 20 }, (_, index) => ({
      id: `duration-${index}`,
      sceneDurationsMs: { scene: 1000 },
    }));
    expect(validateTemplateV1(accepted).valid).toBe(true);
    (accepted.durationVariants as JsonRecord[]).push({
      id: "duration-20",
      sceneDurationsMs: { scene: 1000 },
    });
    expectInvalidCode(accepted, "invalid_duration_variant");
  });

  it("accepts 120000ms and rejects larger base and variant totals", () => {
    const baseBoundary = baseTemplate();
    scenesOf(baseBoundary)[0]!.durationMs = 120_000;
    expect(validateTemplateV1(baseBoundary).valid).toBe(true);
    scenesOf(baseBoundary)[0]!.durationMs = 120_001;
    expectInvalidCode(baseBoundary, "invalid_scene");

    const variantBoundary = baseTemplate();
    variantBoundary.durationVariants = [
      { id: "boundary", sceneDurationsMs: { scene: 120_000 } },
    ];
    expect(validateTemplateV1(variantBoundary).valid).toBe(true);
    (variantBoundary.durationVariants as JsonRecord[])[0] = {
      id: "overflow",
      sceneDurationsMs: { scene: 120_001 },
    };
    expectInvalidCode(variantBoundary, "invalid_duration_variant");
  });

  it("keeps generic safety ceilings distinct from natural semantic maxima", () => {
    expect(TEMPLATE_SCHEMA_LIMITS.animationTracksPerLayer).toBe(32);
    expect(TEMPLATE_SCHEMA_LIMITS.transitions).toBe(100);

    const duplicateTrack = baseTemplate();
    layersOf(duplicateTrack).push({
      ...shapeLayer("shape"),
      animations: [
        {
          property: "x",
          keyframes: [{ timeMs: 0, value: 0, easing: "linear" }],
        },
        {
          property: "x",
          keyframes: [{ timeMs: 1, value: 1, easing: "linear" }],
        },
      ],
    });
    expectInvalidCode(duplicateTrack, "invalid_scene");

    const naturalTransitions = baseTemplate();
    naturalTransitions.scenes = Array.from({ length: 50 }, (_, index) => ({
      id: `scene-${index}`,
      durationMs: 1000,
      layers: [],
    }));
    naturalTransitions.transitions = Array.from({ length: 49 }, (_, index) => ({
      fromSceneId: `scene-${index}`,
      toSceneId: `scene-${index + 1}`,
      type: "fade",
      durationMs: 100,
      easing: "linear",
    }));
    expect(validateTemplateV1(naturalTransitions).valid).toBe(true);
  });
});

describe("serialized and string boundaries", () => {
  it("measures the inclusive one-MiB boundary in UTF-8 bytes", () => {
    const asciiAtLimit = "a".repeat(
      TEMPLATE_SCHEMA_LIMITS.serializedTemplateBytes,
    );
    const unicodeAtLimit = "ş".repeat(
      TEMPLATE_SCHEMA_LIMITS.serializedTemplateBytes / 2,
    );
    expect(utf8ByteLength(asciiAtLimit)).toBe(1_048_576);
    expect(utf8ByteLength(unicodeAtLimit)).toBe(1_048_576);
    expectInvalidCode(`${asciiAtLimit}a`, "template_too_large");
    expectInvalidCode(`${unicodeAtLimit}a`, "template_too_large");
  });

  it("rejects an otherwise bounded materialized template over one MiB", () => {
    const oversized = baseTemplate();
    oversized.dependencies = [
      {
        dependencyId: "font",
        type: "font",
        resourceId: "font-resource",
        version: "1.0.0",
      },
    ];
    scenesOf(oversized)[0]!.layers = Array.from(
      { length: 220 },
      (_, index) => ({
        id: `text-${index}`,
        type: "text",
        transform: { x: 0, y: 0, width: 100, height: 100 },
        content: { kind: "static", value: "x".repeat(5000) },
        fontDependencyId: "font",
        fontSize: 20,
        fontWeight: 400,
        lineHeight: 1.2,
        letterSpacing: 0,
        textAlign: "left",
        verticalAlign: "top",
        color: { kind: "theme", token: "text" },
        overflow: "clip",
      }),
    );
    expect(utf8ByteLength(JSON.stringify(oversized))).toBeGreaterThan(
      TEMPLATE_SCHEMA_LIMITS.serializedTemplateBytes,
    );
    expectInvalidCode(oversized, "template_too_large");
  });

  it("accepts exact string bounds and rejects one Unicode character over", () => {
    const accepted = baseTemplate();
    accepted.templateId = "i".repeat(128);
    accepted.metadata = {
      name: "🚀".repeat(120),
      locale: "en",
      description: "ş".repeat(1000),
    };
    accepted.inputs = [
      {
        id: "input",
        type: "text",
        label: "L".repeat(120),
        required: false,
      },
    ];
    expect(validateTemplateV1(accepted).valid).toBe(true);

    for (const mutation of [
      (value: JsonRecord) => {
        value.templateId = "i".repeat(129);
      },
      (value: JsonRecord) => {
        (value.metadata as JsonRecord).name = "🚀".repeat(121);
      },
      (value: JsonRecord) => {
        (value.metadata as JsonRecord).description = "ş".repeat(1001);
      },
      (value: JsonRecord) => {
        ((value.inputs as JsonRecord[])[0] as JsonRecord).label = "L".repeat(
          121,
        );
      },
    ]) {
      const invalid = structuredClone(accepted);
      mutation(invalid);
      expect(validateTemplateV1(invalid).valid).toBe(false);
    }
  });
});

describe("compatibility behavior and package boundary", () => {
  it("does not mutate nested caller input while applying defaults", () => {
    const fixtureUrl = new URL(
      "./fixtures/valid/complex-reference-template.json",
      import.meta.url,
    );
    const input = JSON.parse(readFileSync(fixtureUrl, "utf8")) as JsonRecord;
    const before = structuredClone(input);
    const parsed = parseTemplateV1(input);
    expect(input).toEqual(before);
    expect(parsed).not.toBe(input);
  });

  it("keeps structural success distinct from canonical semantic validity", async () => {
    const { templateStructureV1Schema } = await import("../src/index.ts");
    const structuralOnly = baseTemplate();
    structuralOnly.aspectVariants = [
      {
        id: "square",
        canvas: { width: 100, height: 100 },
        layerOverrides: { missing: { visible: false } },
      },
    ];
    expect(templateStructureV1Schema.safeParse(structuralOnly).success).toBe(
      true,
    );
    expectInvalidCode(structuralOnly, "aspect_layer_not_found");
  });

  it("uses only Zod at runtime and has no forbidden source imports", () => {
    const packageJson = JSON.parse(
      readFileSync(new URL("../package.json", import.meta.url), "utf8"),
    ) as { dependencies?: Record<string, string> };
    expect(packageJson.dependencies).toEqual({ zod: "4.6.5" });

    const sourceDirectory = new URL("../src/", import.meta.url);
    const forbidden = [
      "react",
      "next",
      "fastify",
      "pg",
      "@app-promo/database",
      "@app-promo/storage",
      "@app-promo/queue",
      "@app-promo/billing",
      "ffmpeg",
    ];
    for (const file of readdirSync(sourceDirectory).filter((name) =>
      name.endsWith(".ts"),
    )) {
      const source = readFileSync(
        new URL(file, sourceDirectory),
        "utf8",
      ).toLowerCase();
      for (const specifier of forbidden) {
        expect(source).not.toMatch(
          new RegExp(`from\\s+["']${specifier.replace("@", "\\@")}`),
        );
      }
    }
  });

  it("does not expose task-incremental schema construction internals", async () => {
    const publicApi: Record<string, unknown> = await import("../src/index.ts");
    for (const internalName of [
      "createLayerFoundationV1Schema",
      "preAnimationLayerFoundationV1Schema",
      "task5LayerFoundationV1Schema",
      "validateTask5LayerFoundationV1",
      "task6LayerFoundationV1Schema",
      "validateTask6LayerFoundationV1",
    ]) {
      expect(publicApi).not.toHaveProperty(internalName);
    }
  });
});

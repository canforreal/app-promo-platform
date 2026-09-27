import { z } from "zod";
import { describe, expect, it } from "vitest";

import {
  TEMPLATE_SCHEMA_LIMITS,
  activeRangeV1Schema,
  sceneFoundationCollectionV1Schema,
  sceneFoundationV1Schema,
  transformV1Schema,
  validateActiveRangeWithinSceneV1,
  validateGlobalLayerIdsV1,
  validateSceneFoundationCollectionV1,
} from "../src/index.ts";
import { createLayerFoundationV1Schema } from "../src/layer-common.ts";

const minimalTransform = {
  x: 0,
  y: 0,
  width: 100,
  height: 200,
} as const;

const testLayerSchema = createLayerFoundationV1Schema("test-layer", {
  testPayload: z.string().optional(),
});

describe("scene foundation", () => {
  it("accepts the strict foundation fields without pretending to parse layers", () => {
    expect(
      sceneFoundationV1Schema.parse({ id: "intro", durationMs: 3_000 }),
    ).toEqual({ id: "intro", durationMs: 3_000 });
    expect(
      sceneFoundationV1Schema.parse({
        id: "outro",
        durationMs: 1,
        name: "Call to action",
      }),
    ).toEqual({ id: "outro", durationMs: 1, name: "Call to action" });
  });

  it("requires a canonical id and duration", () => {
    for (const candidate of [
      { durationMs: 1_000 },
      { id: "../intro", durationMs: 1_000 },
      { id: "intro" },
    ]) {
      expect(sceneFoundationV1Schema.safeParse(candidate).success).toBe(false);
    }
  });

  it.each([0, -1, 1.5, 120_001, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid scene duration %s",
    (durationMs) => {
      expect(
        sceneFoundationV1Schema.safeParse({ id: "intro", durationMs }).success,
      ).toBe(false);
    },
  );

  it("rejects invalid names, unknown fields, and runtime instances", () => {
    expect(
      sceneFoundationV1Schema.safeParse({
        id: "intro",
        durationMs: 1_000,
        name: "x".repeat(TEMPLATE_SCHEMA_LIMITS.nameLength + 1),
      }).success,
    ).toBe(false);
    expect(
      sceneFoundationV1Schema.safeParse({
        id: "intro",
        durationMs: 1_000,
        layers: [],
      }).success,
    ).toBe(false);

    class Scene {
      id = "intro";
      durationMs = 1_000;
    }
    expect(sceneFoundationV1Schema.safeParse(new Scene()).success).toBe(false);
  });
});

describe("scene foundation collection", () => {
  it("requires 1..50 scenes and preserves array order", () => {
    const scenes = [
      { id: "second", durationMs: 2_000 },
      { id: "first", durationMs: 1_000 },
    ];
    expect(sceneFoundationCollectionV1Schema.parse(scenes)).toEqual(scenes);
    expect(sceneFoundationCollectionV1Schema.safeParse([]).success).toBe(false);

    const maximum = Array.from(
      { length: TEMPLATE_SCHEMA_LIMITS.scenes },
      (_, index) => ({ id: `scene-${index}`, durationMs: 1 }),
    );
    expect(sceneFoundationCollectionV1Schema.safeParse(maximum).success).toBe(
      true,
    );
    expect(
      sceneFoundationCollectionV1Schema.safeParse([
        ...maximum,
        { id: "over-limit", durationMs: 1 },
      ]).success,
    ).toBe(false);
  });

  it("rejects duplicate scene IDs with a stable code", () => {
    const result = validateSceneFoundationCollectionV1([
      { id: "intro", durationMs: 1_000 },
      { id: "intro", durationMs: 2_000 },
    ]);
    expect(result).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({
          code: "duplicate_scene_id",
          path: [1, "id"],
        }),
      ],
    });
  });

  it("returns stable duration errors without partial data", () => {
    const result = validateSceneFoundationCollectionV1([
      { id: "intro", durationMs: 0 },
    ]);
    expect(result).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "invalid_scene_duration" })],
    });
    expect("data" in result).toBe(false);
  });
});

describe("TransformV1", () => {
  it("normalizes only the documented optional subfields", () => {
    expect(transformV1Schema.parse(minimalTransform)).toEqual({
      ...minimalTransform,
      scaleX: 1,
      scaleY: 1,
      rotationDeg: 0,
      anchorX: 0.5,
      anchorY: 0.5,
    });
  });

  it("accepts finite off-canvas coordinates, decimal dimensions, and anchor bounds", () => {
    expect(
      transformV1Schema.safeParse({
        x: -10.5,
        y: -20.25,
        width: 100.5,
        height: 200.25,
        scaleX: 0.01,
        scaleY: 100,
        rotationDeg: -720.5,
        anchorX: 0,
        anchorY: 1,
      }).success,
    ).toBe(true);
  });

  it.each([
    { ...minimalTransform, width: 0 },
    { ...minimalTransform, height: -1 },
    { ...minimalTransform, scaleX: 0 },
    { ...minimalTransform, scaleY: 100.01 },
    { ...minimalTransform, anchorX: -0.01 },
    { ...minimalTransform, anchorY: 1.01 },
    { ...minimalTransform, x: Number.NaN },
    { ...minimalTransform, y: Number.POSITIVE_INFINITY },
    { ...minimalTransform, rotationDeg: Number.NEGATIVE_INFINITY },
  ])("rejects invalid transform %#", (candidate) => {
    expect(transformV1Schema.safeParse(candidate).success).toBe(false);
  });

  it("rejects unknown fields and non-plain objects", () => {
    expect(
      transformV1Schema.safeParse({ ...minimalTransform, css: "scale(1)" })
        .success,
    ).toBe(false);

    class Transform {
      x = 0;
      y = 0;
      width = 10;
      height = 10;
    }
    expect(transformV1Schema.safeParse(new Transform()).success).toBe(false);
  });
});

describe("ActiveRangeV1", () => {
  it("accepts scene-local integer ranges beginning at zero", () => {
    expect(activeRangeV1Schema.parse({ startMs: 0, endMs: 1_000 })).toEqual({
      startMs: 0,
      endMs: 1_000,
    });
  });

  it.each([
    { startMs: 1, endMs: 1 },
    { startMs: 2, endMs: 1 },
    { startMs: -1, endMs: 1 },
    { startMs: 0.5, endMs: 1 },
    { startMs: 0, endMs: 1.5 },
    { startMs: 0, endMs: 1, frame: 0 },
  ])("rejects invalid active range %#", (candidate) => {
    expect(activeRangeV1Schema.safeParse(candidate).success).toBe(false);
  });

  it("checks the end against supplied scene context", () => {
    expect(
      validateActiveRangeWithinSceneV1({ startMs: 0, endMs: 1_001 }, 1_000),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "active_range_out_of_scene" })],
    });
    expect(
      validateActiveRangeWithinSceneV1({ startMs: 0, endMs: 1_000 }, 1_000)
        .valid,
    ).toBe(true);
  });
});

describe("common layer foundation", () => {
  it("requires id, an exact supplied type, and transform", () => {
    expect(
      testLayerSchema.safeParse({
        id: "title",
        type: "test-layer",
        transform: minimalTransform,
      }).success,
    ).toBe(true);
    for (const candidate of [
      { type: "test-layer", transform: minimalTransform },
      { id: "title", transform: minimalTransform },
      { id: "title", type: "test-layer" },
      { id: "title", type: "text", transform: minimalTransform },
    ]) {
      expect(testLayerSchema.safeParse(candidate).success).toBe(false);
    }
  });

  it("normalizes safe common defaults and leaves optional fields absent", () => {
    const parsed = testLayerSchema.parse({
      id: "title",
      type: "test-layer",
      transform: minimalTransform,
    });
    expect(parsed).toMatchObject({
      visible: true,
      locked: false,
      zIndex: 0,
      opacity: 1,
    });
    expect("name" in parsed).toBe(false);
    expect("activeRange" in parsed).toBe(false);
    expect("animations" in parsed).toBe(false);
  });

  it("accepts optional fields and opacity bounds", () => {
    for (const opacity of [0, 1]) {
      expect(
        testLayerSchema.safeParse({
          id: `layer-${opacity}`,
          type: "test-layer",
          transform: minimalTransform,
          name: "Layer",
          visible: false,
          locked: true,
          zIndex: -10,
          opacity,
          activeRange: { startMs: 0, endMs: 100 },
          testPayload: "test-only",
        }).success,
      ).toBe(true);
    }
  });

  it("rejects invalid opacity, non-integer z-index, unknown fields, and animations", () => {
    for (const candidate of [
      { opacity: -0.01 },
      { opacity: 1.01 },
      { zIndex: 1.5 },
      { cssTransform: "translateX(1px)" },
      { animations: [] },
    ]) {
      expect(
        testLayerSchema.safeParse({
          id: "title",
          type: "test-layer",
          transform: minimalTransform,
          ...candidate,
        }).success,
      ).toBe(false);
    }
  });

  it("preserves equal-z-index array order without sorting by ID", () => {
    const layers = [
      { id: "z-last", type: "test-layer", transform: minimalTransform },
      { id: "a-first", type: "test-layer", transform: minimalTransform },
    ];
    expect(
      z
        .array(testLayerSchema)
        .parse(layers)
        .map((layer) => layer.id),
    ).toEqual(["z-last", "a-first"]);
  });

  it("prevents concrete schemas from redefining common or future animation fields", () => {
    expect(() =>
      createLayerFoundationV1Schema("bad-layer", { id: z.string() }),
    ).toThrow("cannot redefine common field");
    expect(() =>
      createLayerFoundationV1Schema("bad-layer", {
        animations: z.array(z.string()),
      }),
    ).toThrow("cannot redefine common field");
  });
});

describe("global layer ID foundation", () => {
  it("accepts unique IDs across collections and preserves traversal order", () => {
    const result = validateGlobalLayerIdsV1([
      ["scene-one-title", "scene-one-image"],
      ["scene-two-title"],
    ]);
    expect(result).toMatchObject({
      valid: true,
      data: ["scene-one-title", "scene-one-image", "scene-two-title"],
    });
  });

  it("rejects duplicate IDs across different collections", () => {
    expect(
      validateGlobalLayerIdsV1([["shared"], ["other", "shared"]]),
    ).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({ code: "duplicate_layer_id", path: [1, 1] }),
      ],
    });
  });

  it("rejects invalid layer identifier syntax", () => {
    expect(validateGlobalLayerIdsV1([["../layer"]])).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "invalid_identifier" })],
    });
  });
});

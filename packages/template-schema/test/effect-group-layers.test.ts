import { describe, expect, it } from "vitest";

import {
  effectLayerFoundationV1Schema,
  effectV1Schema,
  groupLayerFoundationV1Schema,
} from "../src/index.ts";
import {
  preAnimationLayerFoundationV1Schema,
  type PreAnimationLayerFoundationV1,
} from "../src/layer-foundation.ts";
import {
  task6LayerFoundationV1Schema,
  validateTask6LayerFoundationV1,
  type Task6LayerFoundationV1,
} from "../src/task6-layers.ts";

const transform = { x: 0, y: 0, width: 400, height: 800 } as const;
const staticWhite = { kind: "static", value: "#FFFFFF" } as const;

function effectLayer(effect: Record<string, unknown>) {
  return { id: "effect", type: "effect", transform, effect } as const;
}

function groupLayer(childLayerIds: readonly string[] = ["headline"]) {
  return { id: "group", type: "group", transform, childLayerIds } as const;
}

const effects = {
  glow: { type: "glow", color: staticWhite, intensity: 0.5, blur: 100 },
  grain: { type: "grain", amount: 0.25, seed: 42 },
  dotPattern: {
    type: "dotPattern",
    color: staticWhite,
    spacing: 20,
    radius: 4,
    opacity: 0.5,
  },
  gridPattern: {
    type: "gridPattern",
    color: staticWhite,
    spacing: 20,
    lineWidth: 2,
    opacity: 0.5,
  },
} as const;

describe("effect layer foundation", () => {
  it("accepts all four effect branches with common defaults", () => {
    for (const effect of Object.values(effects)) {
      expect(
        effectLayerFoundationV1Schema.parse(effectLayer(effect)),
      ).toMatchObject({
        type: "effect",
        effect,
        visible: true,
        locked: false,
        zIndex: 0,
        opacity: 1,
      });
    }
  });

  it("enforces glow color, intensity, and blur bounds", () => {
    for (const color of [
      staticWhite,
      { kind: "input", inputId: "glow-color" },
      { kind: "theme", token: "accent" },
    ]) {
      for (const [intensity, blur] of [
        [0, 0],
        [1, 500],
      ]) {
        expect(
          effectV1Schema.safeParse({
            ...effects.glow,
            color,
            intensity,
            blur,
          }).success,
        ).toBe(true);
      }
    }
    for (const override of [
      { intensity: -0.01 },
      { intensity: 1.01 },
      { blur: -0.01 },
      { blur: 500.01 },
      { color: { kind: "css", value: "red" } },
    ]) {
      expect(
        effectV1Schema.safeParse({ ...effects.glow, ...override }).success,
      ).toBe(false);
    }
  });

  it("enforces grain amount and deterministic integer seed bounds", () => {
    for (const candidate of [
      { ...effects.grain, amount: 0, seed: 0 },
      { ...effects.grain, amount: 1, seed: 2_147_483_647 },
    ]) {
      expect(effectV1Schema.safeParse(candidate).success).toBe(true);
      expect(effectV1Schema.parse(candidate).seed).toBe(candidate.seed);
    }
    for (const override of [
      { amount: -0.01 },
      { amount: 1.01 },
      { seed: -1 },
      { seed: 2_147_483_648 },
      { seed: 1.5 },
    ]) {
      expect(
        effectV1Schema.safeParse({ ...effects.grain, ...override }).success,
      ).toBe(false);
    }
  });

  it("enforces dot-pattern spacing, radius, opacity, and color", () => {
    expect(
      effectV1Schema.safeParse({
        ...effects.dotPattern,
        spacing: 1_000,
        radius: 500,
        opacity: 0,
      }).success,
    ).toBe(true);
    expect(
      effectV1Schema.safeParse({ ...effects.dotPattern, opacity: 1 }).success,
    ).toBe(true);
    for (const override of [
      { spacing: 0 },
      { spacing: 1_001 },
      { radius: 0 },
      { radius: 501 },
      { opacity: -0.01 },
      { opacity: 1.01 },
      { color: "#FFFFFF" },
    ]) {
      expect(
        effectV1Schema.safeParse({ ...effects.dotPattern, ...override })
          .success,
      ).toBe(false);
    }
  });

  it("enforces grid-pattern spacing, line width, opacity, and color", () => {
    expect(
      effectV1Schema.safeParse({
        ...effects.gridPattern,
        spacing: 1_000,
        lineWidth: 100,
        opacity: 0,
      }).success,
    ).toBe(true);
    expect(
      effectV1Schema.safeParse({ ...effects.gridPattern, opacity: 1 }).success,
    ).toBe(true);
    for (const override of [
      { spacing: 0 },
      { spacing: 1_001 },
      { lineWidth: 0 },
      { lineWidth: 101 },
      { opacity: -0.01 },
      { opacity: 1.01 },
      { color: { kind: "shader", code: "void main() {}" } },
    ]) {
      expect(
        effectV1Schema.safeParse({ ...effects.gridPattern, ...override })
          .success,
      ).toBe(false);
    }
  });

  it("rejects unknown effects, shaders, CSS, and unknown fields", () => {
    for (const effect of [
      { type: "custom" },
      { type: "shader", code: "void main() {}" },
      { type: "blur", amount: 4 },
      { ...effects.glow, cssFilter: "blur(10px)" },
      { ...effects.grain, randomize: true },
      { ...effects.dotPattern, rendererHint: "canvas" },
      { ...effects.gridPattern, shaderUniforms: {} },
    ]) {
      expect(effectV1Schema.safeParse(effect).success).toBe(false);
    }
    expect(
      effectLayerFoundationV1Schema.safeParse({
        ...effectLayer(effects.glow),
        shader: "custom",
      }).success,
    ).toBe(false);
  });

  it("returns stable effect type and parameter codes", () => {
    expect(
      validateTask6LayerFoundationV1(effectLayer({ type: "shader" })),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "unsupported_effect_type" })],
    });
    expect(
      validateTask6LayerFoundationV1(
        effectLayer({ ...effects.glow, intensity: 2 }),
      ),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "invalid_effect_parameter" })],
    });
  });
});

describe("group layer foundation", () => {
  it("accepts one, multiple, and 100 unique children with common defaults", () => {
    for (const childLayerIds of [
      ["one"],
      ["one", "two", "nested-group"],
      Array.from({ length: 100 }, (_, index) => `child-${index}`),
    ]) {
      expect(
        groupLayerFoundationV1Schema.parse(groupLayer(childLayerIds)),
      ).toMatchObject({
        type: "group",
        childLayerIds,
        visible: true,
        locked: false,
        zIndex: 0,
        opacity: 1,
      });
    }
  });

  it("rejects empty and over-limit child collections", () => {
    expect(validateTask6LayerFoundationV1(groupLayer([]))).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "empty_group" })],
    });
    expect(
      groupLayerFoundationV1Schema.safeParse(
        groupLayer(Array.from({ length: 101 }, (_, index) => `child-${index}`)),
      ).success,
    ).toBe(false);
  });

  it("rejects duplicates without silently deduplicating", () => {
    expect(
      validateTask6LayerFoundationV1(groupLayer(["one", "two", "one"])),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "duplicate_group_child" })],
    });
  });

  it("rejects direct self-reference with a stable code", () => {
    expect(validateTask6LayerFoundationV1(groupLayer(["group"]))).toMatchObject(
      {
        valid: false,
        errors: [expect.objectContaining({ code: "group_self_reference" })],
      },
    );
  });

  it("validates child IDs and preserves declaration order", () => {
    const childLayerIds = ["third", "first", "second"];
    expect(
      groupLayerFoundationV1Schema.parse(groupLayer(childLayerIds))
        .childLayerIds,
    ).toEqual(childLayerIds);
    expect(
      groupLayerFoundationV1Schema.safeParse(groupLayer(["../child"])).success,
    ).toBe(false);
  });

  it("rejects nested objects, automatic layout, and unknown fields", () => {
    for (const extra of [
      { children: [{ id: "child" }] },
      { direction: "row" },
      { gap: 16 },
      { align: "center" },
      { animations: [] },
    ]) {
      expect(
        groupLayerFoundationV1Schema.safeParse({
          ...groupLayer(),
          ...extra,
        }).success,
      ).toBe(false);
    }
  });
});

describe("Task 6 unions", () => {
  it("narrows the four Task 6 layer foundations", () => {
    const parsed = [
      {
        id: "device",
        type: "device",
        transform,
        deviceDependencyId: "phone",
        screenSource: { kind: "input", inputId: "screen" },
        screenFit: "cover",
      },
      {
        id: "card",
        type: "card",
        transform,
        background: staticWhite,
        borderRadius: 10,
      },
      effectLayer(effects.glow),
      groupLayer(),
    ].map((layer) => task6LayerFoundationV1Schema.parse(layer));

    function identify(layer: Task6LayerFoundationV1): string {
      switch (layer.type) {
        case "device":
          return layer.screenFit;
        case "card":
          return String(layer.borderRadius);
        case "effect":
          return layer.effect.type;
        case "group":
          return layer.childLayerIds[0] ?? "";
      }
    }

    expect(parsed.map(identify)).toEqual(["cover", "10", "glow", "headline"]);
  });

  it("accepts and narrows all eight pre-animation foundations", () => {
    const layers = [
      {
        id: "text",
        type: "text",
        transform,
        content: { kind: "static", value: "Text" },
        fontDependencyId: "font-main",
        fontSize: 20,
        fontWeight: 400,
        lineHeight: 1.2,
        letterSpacing: 0,
        textAlign: "left",
        verticalAlign: "top",
        color: staticWhite,
        overflow: "clip",
      },
      {
        id: "image",
        type: "image",
        transform,
        source: { kind: "input", inputId: "image" },
        fit: "cover",
      },
      {
        id: "video",
        type: "video",
        transform,
        source: { kind: "asset", dependencyId: "video" },
        fit: "contain",
      },
      {
        id: "shape",
        type: "shape",
        transform,
        shape: "rectangle",
        fill: staticWhite,
      },
      {
        id: "device",
        type: "device",
        transform,
        deviceDependencyId: "phone",
        screenSource: { kind: "input", inputId: "screen" },
        screenFit: "cover",
      },
      {
        id: "card",
        type: "card",
        transform,
        background: staticWhite,
        borderRadius: 10,
      },
      effectLayer(effects.grain),
      groupLayer(),
    ];
    const parsed = layers.map((layer) =>
      preAnimationLayerFoundationV1Schema.parse(layer),
    );

    function typeOf(layer: PreAnimationLayerFoundationV1): string {
      switch (layer.type) {
        case "text":
        case "image":
        case "video":
        case "shape":
        case "device":
        case "card":
        case "effect":
        case "group":
          return layer.type;
      }
    }

    expect(parsed.map(typeOf)).toEqual([
      "text",
      "image",
      "video",
      "shape",
      "device",
      "card",
      "effect",
      "group",
    ]);
  });

  it.each(["component", "audio", "html", "custom", "unknown"])(
    "rejects the non-canonical visual layer type %s",
    (type) => {
      expect(
        preAnimationLayerFoundationV1Schema.safeParse({
          id: "unsupported",
          type,
          transform,
        }).success,
      ).toBe(false);
    },
  );
});

import { describe, expect, it } from "vitest";

import {
  TEMPLATE_SCHEMA_LIMITS,
  layerV1Schema,
  sceneCollectionV1Schema,
  sceneV1Schema,
  validateSceneCollectionV1,
  validateSceneV1,
  type LayerV1,
} from "../src/index.ts";

const transform = { x: 0, y: 0, width: 400, height: 800 } as const;
const staticWhite = { kind: "static", value: "#FFFFFF" } as const;
const animation = {
  property: "x",
  keyframes: [
    { timeMs: 0, value: 0, easing: "linear" },
    { timeMs: 1_000, value: 100, easing: "easeOut" },
  ],
} as const;

function eightLayerInputs(): readonly Record<string, unknown>[] {
  return [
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
    {
      id: "effect",
      type: "effect",
      transform,
      effect: { type: "grain", amount: 0.2, seed: 42 },
    },
    {
      id: "group",
      type: "group",
      transform,
      childLayerIds: ["text"],
    },
  ];
}

function shapeLayer(
  id: string,
  extra: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    id,
    type: "shape",
    transform,
    shape: "rectangle",
    fill: staticWhite,
    ...extra,
  };
}

describe("final LayerV1", () => {
  it("accepts and narrows exactly all eight canonical variants", () => {
    const parsed = eightLayerInputs().map((layer) =>
      layerV1Schema.parse(layer),
    );

    function identify(layer: LayerV1): string {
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

    expect(parsed.map(identify)).toEqual([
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

  it("normalizes omitted animations to [] on every variant", () => {
    for (const layer of eightLayerInputs()) {
      expect(layerV1Schema.parse(layer)).toMatchObject({
        visible: true,
        locked: false,
        zIndex: 0,
        opacity: 1,
        animations: [],
      });
    }
  });

  it("accepts fully validated generic animations on every variant", () => {
    for (const layer of eightLayerInputs()) {
      expect(
        layerV1Schema.safeParse({ ...layer, animations: [animation] }).success,
      ).toBe(true);
    }
  });

  it("preserves strict foundation rules after animation composition", () => {
    expect(
      layerV1Schema.safeParse({
        ...eightLayerInputs()[0],
        fontWeight: 550,
      }).success,
    ).toBe(false);
    expect(
      layerV1Schema.safeParse({
        ...eightLayerInputs()[1],
        source: { url: "https://example.test/image.png" },
      }).success,
    ).toBe(false);
    expect(
      layerV1Schema.safeParse({ ...eightLayerInputs()[5], children: [] })
        .success,
    ).toBe(false);
  });

  it.each(["component", "audio", "html", "custom", "unknown"])(
    "rejects non-canonical layer type %s",
    (type) => {
      expect(
        layerV1Schema.safeParse({ id: "bad", type, transform }).success,
      ).toBe(false);
    },
  );

  it("rejects unknown layer fields and non-plain runtime objects", () => {
    expect(
      layerV1Schema.safeParse({ ...eightLayerInputs()[3], css: "blur(2px)" })
        .success,
    ).toBe(false);

    class RuntimeLayer {
      id = "runtime";
      type = "shape";
      transform = transform;
      shape = "rectangle";
      fill = staticWhite;
    }
    expect(layerV1Schema.safeParse(new RuntimeLayer()).success).toBe(false);
  });
});

describe("final SceneV1", () => {
  it("accepts empty layers and preserves layer order", () => {
    expect(
      sceneV1Schema.parse({ id: "empty", durationMs: 1, layers: [] }),
    ).toEqual({ id: "empty", durationMs: 1, layers: [] });

    const layers = [shapeLayer("second"), shapeLayer("first")];
    expect(
      sceneV1Schema
        .parse({ id: "ordered", durationMs: 1_000, layers })
        .layers.map((layer) => layer.id),
    ).toEqual(["second", "first"]);
  });

  it("accepts multiple different final layer variants", () => {
    expect(
      sceneV1Schema.safeParse({
        id: "mixed",
        durationMs: 1_000,
        layers: eightLayerInputs(),
      }).success,
    ).toBe(true);
  });

  it("rejects duplicate layer IDs within one scene with a stable code", () => {
    expect(
      validateSceneV1({
        id: "duplicate",
        durationMs: 1_000,
        layers: [shapeLayer("same"), shapeLayer("same")],
      }),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "duplicate_layer_id" })],
    });
  });

  it("accepts scene boundary keyframes and rejects keyframes after scene end", () => {
    const atBounds = shapeLayer("animated", {
      animations: [
        {
          property: "x",
          keyframes: [
            { timeMs: 0, value: 0, easing: "linear" },
            { timeMs: 1_000, value: 100, easing: "linear" },
          ],
        },
      ],
    });
    expect(
      sceneV1Schema.safeParse({
        id: "bounds",
        durationMs: 1_000,
        layers: [atBounds],
      }).success,
    ).toBe(true);

    const afterScene = shapeLayer("animated", {
      animations: [
        {
          property: "x",
          keyframes: [{ timeMs: 1_001, value: 0, easing: "linear" }],
        },
      ],
    });
    expect(
      validateSceneV1({
        id: "after",
        durationMs: 1_000,
        layers: [afterScene],
      }),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "keyframe_out_of_scene" })],
    });
  });

  it("uses inclusive activeRange bounds for keyframes", () => {
    for (const timeMs of [100, 500]) {
      expect(
        sceneV1Schema.safeParse({
          id: `valid-${timeMs}`,
          durationMs: 1_000,
          layers: [
            shapeLayer("animated", {
              activeRange: { startMs: 100, endMs: 500 },
              animations: [
                {
                  property: "x",
                  keyframes: [{ timeMs, value: 0, easing: "linear" }],
                },
              ],
            }),
          ],
        }).success,
      ).toBe(true);
    }
    for (const timeMs of [99, 501]) {
      expect(
        validateSceneV1({
          id: `invalid-${timeMs}`,
          durationMs: 1_000,
          layers: [
            shapeLayer("animated", {
              activeRange: { startMs: 100, endMs: 500 },
              animations: [
                {
                  property: "x",
                  keyframes: [{ timeMs, value: 0, easing: "linear" }],
                },
              ],
            }),
          ],
        }),
      ).toMatchObject({
        valid: false,
        errors: [
          expect.objectContaining({ code: "keyframe_out_of_active_range" }),
        ],
      });
    }
  });

  it("rejects active ranges beyond the scene duration", () => {
    expect(
      validateSceneV1({
        id: "range",
        durationMs: 1_000,
        layers: [
          shapeLayer("shape", {
            activeRange: { startMs: 100, endMs: 1_001 },
          }),
        ],
      }),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "active_range_out_of_scene" })],
    });
  });

  it("closes textReveal timing against scene duration and activeRange", () => {
    const text = eightLayerInputs()[0];
    expect(
      sceneV1Schema.safeParse({
        id: "reveal",
        durationMs: 1_000,
        layers: [
          {
            ...text,
            textReveal: {
              type: "typewriter",
              startMs: 1_000,
              charactersPerSecond: 24,
              cursor: { enabled: false },
            },
          },
        ],
      }).success,
    ).toBe(true);
    expect(
      validateSceneV1({
        id: "reveal-after",
        durationMs: 1_000,
        layers: [
          {
            ...text,
            textReveal: {
              type: "typewriter",
              startMs: 1_001,
              charactersPerSecond: 24,
              cursor: { enabled: false },
            },
          },
        ],
      }),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "text_reveal_out_of_scene" })],
    });

    expect(
      sceneV1Schema.safeParse({
        id: "active-reveal",
        durationMs: 1_000,
        layers: [
          {
            ...text,
            activeRange: { startMs: 100, endMs: 500 },
            textReveal: {
              type: "typewriter",
              startMs: 100,
              charactersPerSecond: 24,
              cursor: { enabled: false },
            },
          },
        ],
      }).success,
    ).toBe(true);
  });

  it("rejects unknown scene fields and invalid nested layers", () => {
    expect(
      sceneV1Schema.safeParse({
        id: "unknown",
        durationMs: 1_000,
        layers: [],
        transition: "fade",
      }).success,
    ).toBe(false);
    expect(
      sceneV1Schema.safeParse({
        id: "bad-layer",
        durationMs: 1_000,
        layers: [{ id: "audio", type: "audio", transform }],
      }).success,
    ).toBe(false);
  });
});

describe("final SceneV1 collection", () => {
  it("requires 1..50 scenes and preserves scene order", () => {
    const scenes = [
      { id: "second", durationMs: 2, layers: [] },
      { id: "first", durationMs: 1, layers: [] },
    ];
    expect(
      sceneCollectionV1Schema.parse(scenes).map((scene) => scene.id),
    ).toEqual(["second", "first"]);
    expect(sceneCollectionV1Schema.safeParse([]).success).toBe(false);

    const maximum = Array.from(
      { length: TEMPLATE_SCHEMA_LIMITS.scenes },
      (_, index) => ({ id: `scene-${index}`, durationMs: 1, layers: [] }),
    );
    expect(sceneCollectionV1Schema.safeParse(maximum).success).toBe(true);
    expect(
      sceneCollectionV1Schema.safeParse([
        ...maximum,
        { id: "over-limit", durationMs: 1, layers: [] },
      ]).success,
    ).toBe(false);
  });

  it("rejects duplicate scene IDs with a stable code", () => {
    expect(
      validateSceneCollectionV1([
        { id: "same", durationMs: 1, layers: [] },
        { id: "same", durationMs: 1, layers: [] },
      ]),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "duplicate_scene_id" })],
    });
  });
});

import { describe, expect, it } from "vitest";

import {
  imageLayerFoundationV1Schema,
  shapeLayerFoundationV1Schema,
  videoLayerFoundationV1Schema,
} from "../src/index.ts";
import {
  task5LayerFoundationV1Schema,
  type Task5LayerFoundationV1,
} from "../src/task5-layers.ts";

const transform = { x: 0, y: 0, width: 400, height: 800 } as const;
const inputSource = { kind: "input", inputId: "media-input" } as const;
const assetSource = {
  kind: "asset",
  dependencyId: "media-asset",
} as const;

function imageLayer() {
  return {
    id: "hero-image",
    type: "image",
    transform,
    source: inputSource,
    fit: "cover",
  } as const;
}

function videoLayer() {
  return {
    id: "hero-video",
    type: "video",
    transform,
    source: assetSource,
    fit: "contain",
  } as const;
}

function shapeLayer(shape: "rectangle" | "ellipse" | "line" = "rectangle") {
  return {
    id: `${shape}-shape`,
    type: "shape",
    transform,
    shape,
    fill: { kind: "theme", token: "primary" },
  } as const;
}

describe("image layer foundation", () => {
  it("accepts input/asset sources and inherits common defaults", () => {
    expect(imageLayerFoundationV1Schema.parse(imageLayer())).toMatchObject({
      type: "image",
      source: inputSource,
      visible: true,
      locked: false,
      zIndex: 0,
      opacity: 1,
    });
    expect(
      imageLayerFoundationV1Schema.safeParse({
        ...imageLayer(),
        source: assetSource,
      }).success,
    ).toBe(true);
  });

  it("allows only cover, contain, and fill", () => {
    for (const fit of ["cover", "contain", "fill"]) {
      expect(
        imageLayerFoundationV1Schema.safeParse({ ...imageLayer(), fit })
          .success,
      ).toBe(true);
    }
    expect(
      imageLayerFoundationV1Schema.safeParse({
        ...imageLayer(),
        fit: "scale-down",
      }).success,
    ).toBe(false);
  });

  it("enforces borderRadius bounds", () => {
    for (const borderRadius of [0, 8_192, 12.5]) {
      expect(
        imageLayerFoundationV1Schema.safeParse({
          ...imageLayer(),
          borderRadius,
        }).success,
      ).toBe(true);
    }
    for (const borderRadius of [-1, 8_193, Number.POSITIVE_INFINITY, "20px"]) {
      expect(
        imageLayerFoundationV1Schema.safeParse({
          ...imageLayer(),
          borderRadius,
        }).success,
      ).toBe(false);
    }
  });

  it("accepts only roundedRect and circle masks", () => {
    for (const mask of ["roundedRect", "circle"]) {
      expect(
        imageLayerFoundationV1Schema.safeParse({ ...imageLayer(), mask })
          .success,
      ).toBe(true);
    }
    for (const mask of ["deviceScreen", "path", "<svg></svg>", "url(#mask)"]) {
      expect(
        imageLayerFoundationV1Schema.safeParse({ ...imageLayer(), mask })
          .success,
      ).toBe(false);
    }
  });

  it("rejects unknown image fields and direct remote sources", () => {
    expect(
      imageLayerFoundationV1Schema.safeParse({
        ...imageLayer(),
        blur: 10,
      }).success,
    ).toBe(false);
    expect(
      imageLayerFoundationV1Schema.safeParse({
        ...imageLayer(),
        source: { url: "https://example.test/image.png" },
      }).success,
    ).toBe(false);
  });
});

describe("video layer foundation", () => {
  it("normalizes playback and common defaults", () => {
    expect(videoLayerFoundationV1Schema.parse(videoLayer())).toMatchObject({
      type: "video",
      source: assetSource,
      fit: "contain",
      startOffsetMs: 0,
      loop: false,
      muted: true,
      visible: true,
      locked: false,
      zIndex: 0,
      opacity: 1,
    });
  });

  it("accepts input/asset sources and the shared fit enum", () => {
    for (const source of [inputSource, assetSource]) {
      for (const fit of ["cover", "contain", "fill"]) {
        expect(
          videoLayerFoundationV1Schema.safeParse({
            ...videoLayer(),
            source,
            fit,
          }).success,
        ).toBe(true);
      }
    }
  });

  it("accepts explicit playback metadata without coercion", () => {
    expect(
      videoLayerFoundationV1Schema.parse({
        ...videoLayer(),
        startOffsetMs: 1_500,
        loop: true,
        muted: false,
      }),
    ).toMatchObject({ startOffsetMs: 1_500, loop: true, muted: false });
  });

  it("rejects invalid offsets and primitive playback values", () => {
    for (const candidate of [
      { startOffsetMs: -1 },
      { startOffsetMs: 1.5 },
      { startOffsetMs: Number.POSITIVE_INFINITY },
      { loop: "true" },
      { muted: 1 },
    ]) {
      expect(
        videoLayerFoundationV1Schema.safeParse({
          ...videoLayer(),
          ...candidate,
        }).success,
      ).toBe(false);
    }
  });

  it("rejects invalid fit, unknown fields, and direct paths", () => {
    expect(
      videoLayerFoundationV1Schema.safeParse({
        ...videoLayer(),
        fit: "none",
      }).success,
    ).toBe(false);
    expect(
      videoLayerFoundationV1Schema.safeParse({
        ...videoLayer(),
        autoplay: true,
      }).success,
    ).toBe(false);
    expect(
      videoLayerFoundationV1Schema.safeParse({
        ...videoLayer(),
        source: { path: "C:\\video.mp4" },
      }).success,
    ).toBe(false);
  });
});

describe("shape layer foundation", () => {
  it.each(["rectangle", "ellipse", "line"] as const)(
    "accepts a %s with inherited common defaults",
    (shape) => {
      expect(
        shapeLayerFoundationV1Schema.parse(shapeLayer(shape)),
      ).toMatchObject({
        type: "shape",
        shape,
        visible: true,
        locked: false,
        zIndex: 0,
        opacity: 1,
      });
    },
  );

  it("accepts static/input/theme fill and optional stroke sources", () => {
    for (const fill of [
      { kind: "static", value: "#123456" },
      { kind: "input", inputId: "shape-color" },
      { kind: "theme", token: "accent" },
    ]) {
      expect(
        shapeLayerFoundationV1Schema.safeParse({
          ...shapeLayer(),
          fill,
          stroke: { kind: "static", value: "#FFFFFF" },
          strokeWidth: 2.5,
        }).success,
      ).toBe(true);
    }
  });

  it("rejects invalid shapes and stroke widths", () => {
    expect(
      shapeLayerFoundationV1Schema.safeParse({
        ...shapeLayer(),
        shape: "triangle",
      }).success,
    ).toBe(false);
    for (const strokeWidth of [
      -1,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      "2px",
    ]) {
      expect(
        shapeLayerFoundationV1Schema.safeParse({
          ...shapeLayer(),
          strokeWidth,
        }).success,
      ).toBe(false);
    }
  });

  it("allows non-negative rectangle corner radius only", () => {
    for (const cornerRadius of [0, 24.5]) {
      expect(
        shapeLayerFoundationV1Schema.safeParse({
          ...shapeLayer("rectangle"),
          cornerRadius,
        }).success,
      ).toBe(true);
    }
    for (const candidate of [
      { ...shapeLayer("rectangle"), cornerRadius: -1 },
      { ...shapeLayer("ellipse"), cornerRadius: 10 },
      { ...shapeLayer("line"), cornerRadius: 10 },
    ]) {
      expect(shapeLayerFoundationV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });

  it("rejects arbitrary paths, gradients, and unknown fields", () => {
    for (const candidate of [
      { path: "M0 0L10 10" },
      { fill: { kind: "gradient", stops: [] } },
      { cssFilter: "blur(2px)" },
      { animations: [] },
    ]) {
      expect(
        shapeLayerFoundationV1Schema.safeParse({
          ...shapeLayer(),
          ...candidate,
        }).success,
      ).toBe(false);
    }
  });
});

describe("Task 5 four-layer foundation union", () => {
  it("selects and narrows the four implemented foundations", () => {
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
        color: { kind: "static", value: "#FFFFFF" },
        overflow: "clip",
      },
      imageLayer(),
      videoLayer(),
      shapeLayer(),
    ];
    const parsed = layers.map((layer) =>
      task5LayerFoundationV1Schema.parse(layer),
    );

    function identify(layer: Task5LayerFoundationV1): string {
      switch (layer.type) {
        case "text":
          return `text:${layer.fontWeight}`;
        case "image":
          return `image:${layer.fit}`;
        case "video":
          return `video:${layer.muted}`;
        case "shape":
          return `shape:${layer.shape}`;
      }
    }

    expect(parsed.map(identify)).toEqual([
      "text:400",
      "image:cover",
      "video:true",
      "shape:rectangle",
    ]);
  });

  it.each(["device", "card", "effect", "group", "unknown"])(
    "rejects the non-Task-5 type %s without defining its future contract",
    (type) => {
      expect(
        task5LayerFoundationV1Schema.safeParse({
          id: "future",
          type,
          transform,
        }).success,
      ).toBe(false);
    },
  );
});

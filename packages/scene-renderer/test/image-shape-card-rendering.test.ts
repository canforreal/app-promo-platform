import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type {
  ResolvedCardNodeV1,
  ResolvedImageNodeV1,
  ResolvedShapeNodeV1,
  ResolvedVisualNodeV1,
} from "@app-promo/template-engine";
import { describe, expect, it } from "vitest";

import * as publicRenderer from "../src/index.js";
import type { PreparedImageV1 } from "../src/index.js";
import { renderVisualLayersToSceneV1 } from "../src/internal/common-node.js";
import {
  renderCardNodeToScratchV1,
  renderImageNodeToScratchV1,
  renderShapeNodeToScratchV1,
} from "../src/internal/image-shape-card-rendering.js";
import {
  createFakeSurface,
  type FakeCanvasContext,
} from "./canvas-fixtures.js";

const path = ["activeScenes", 0, "layers", 0] as const;
const common = {
  sceneId: "scene-main",
  width: 100,
  height: 50,
  worldTransform: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
  opacity: 0.4,
  blur: 7,
};
const drawable = {} as CanvasImageSource;
const preparedImage: PreparedImageV1 = {
  drawable,
  intrinsicWidth: 200,
  intrinsicHeight: 100,
  originClean: true,
  mediaType: "image",
};

function imageNode(
  overrides: Partial<ResolvedImageNodeV1> = {},
): ResolvedImageNodeV1 {
  return {
    ...common,
    type: "image",
    layerId: "image-main",
    source: {
      source: "runtimeMedia",
      media: { mediaId: "image-main", mediaType: "image" },
    },
    fit: "fill",
    borderRadius: null,
    mask: null,
    ...overrides,
  };
}

function shapeNode(
  overrides: Partial<ResolvedShapeNodeV1> = {},
): ResolvedShapeNodeV1 {
  return {
    ...common,
    type: "shape",
    layerId: "shape-main",
    shape: "rectangle",
    fill: "#123456",
    stroke: null,
    strokeWidth: null,
    cornerRadius: null,
    ...overrides,
  };
}

function cardNode(
  overrides: Partial<ResolvedCardNodeV1> = {},
): ResolvedCardNodeV1 {
  return {
    ...common,
    type: "card",
    layerId: "card-main",
    background: "#123456",
    borderRadius: 10,
    borderColor: null,
    borderWidth: null,
    shadowPreset: null,
    ...overrides,
  };
}

function commandsNamed(
  context: FakeCanvasContext,
  name: string,
): Array<{ name: string; args: unknown[] }> {
  return context.commands.filter((command) => command.name === name);
}

describe("image rendering", () => {
  it("draws fill from PreparedImageV1 after the mandatory local clip", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderImageNodeToScratchV1(
        surface.context,
        imageNode(),
        preparedImage,
        path,
      ),
    ).toEqual({ ok: true, value: undefined });

    expect(commandsNamed(context, "rect")[0]?.args).toEqual([0, 0, 100, 50]);
    expect(commandsNamed(context, "drawImage")).toEqual([
      { name: "drawImage", args: [drawable, 0, 0, 100, 50] },
    ]);
  });

  it.each([
    [200, 100, 100, 50, 0, 0],
    [100, 200, 25, 50, 37.5, 0],
    [300, 100, 100, 100 * (100 / 300), 0, (50 - 100 * (100 / 300)) / 2],
  ])(
    "centers contain for source %sx%s",
    (sourceWidth, sourceHeight, width, height, x, y) => {
      const { context, surface } = createFakeSurface();
      const result = renderImageNodeToScratchV1(
        surface.context,
        imageNode({ fit: "contain" }),
        {
          ...preparedImage,
          intrinsicWidth: sourceWidth,
          intrinsicHeight: sourceHeight,
        },
        path,
      );
      expect(result.ok).toBe(true);
      expect(commandsNamed(context, "drawImage")[0]?.args).toEqual([
        drawable,
        x,
        y,
        width,
        height,
      ]);
    },
  );

  it.each([
    [200, 100, 0, 0, 200, 100],
    [100, 200, 0, 75, 100, 50],
    [300, 100, 50, 0, 200, 100],
  ])(
    "uses a centered nine-argument source crop for %sx%s",
    (sourceWidth, sourceHeight, sourceX, sourceY, cropWidth, cropHeight) => {
      const { context, surface } = createFakeSurface();
      const result = renderImageNodeToScratchV1(
        surface.context,
        imageNode({ fit: "cover" }),
        {
          ...preparedImage,
          intrinsicWidth: sourceWidth,
          intrinsicHeight: sourceHeight,
        },
        path,
      );
      expect(result.ok).toBe(true);
      expect(commandsNamed(context, "drawImage")[0]?.args).toEqual([
        drawable,
        sourceX,
        sourceY,
        cropWidth,
        cropHeight,
        0,
        0,
        100,
        50,
      ]);
    },
  );

  it("applies roundedRect fallback radius and lets circle ignore borderRadius", () => {
    const rounded = createFakeSurface();
    expect(
      renderImageNodeToScratchV1(
        rounded.surface.context,
        imageNode({ mask: "roundedRect" }),
        preparedImage,
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(rounded.context, "moveTo").at(-1)?.args).toEqual([
      6.25, 0,
    ]);

    const circle = createFakeSurface();
    expect(
      renderImageNodeToScratchV1(
        circle.surface.context,
        imageNode({ mask: "circle", borderRadius: 49 }),
        preparedImage,
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(circle.context, "ellipse")).toEqual([
      { name: "ellipse", args: [50, 25, 50, 25, 0, 0, 2 * Math.PI] },
    ]);
    expect(commandsNamed(circle.context, "moveTo")).toEqual([]);
  });

  it("intersects the base clip with explicit borderRadius when mask is null", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderImageNodeToScratchV1(
        surface.context,
        imageNode({ borderRadius: 100 }),
        preparedImage,
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "clip")).toHaveLength(2);
    expect(commandsNamed(context, "moveTo").at(-1)?.args).toEqual([25, 0]);
  });

  it("uses explicit borderRadius for roundedRect mask composition", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderImageNodeToScratchV1(
        surface.context,
        imageNode({ mask: "roundedRect", borderRadius: 12 }),
        preparedImage,
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "clip")).toHaveLength(2);
    expect(commandsNamed(context, "moveTo").at(-1)?.args).toEqual([12, 0]);
  });

  it("maps malformed prepared images to an invariant at the node path", () => {
    const { surface } = createFakeSurface();
    expect(
      renderImageNodeToScratchV1(
        surface.context,
        imageNode(),
        { ...preparedImage, originClean: false } as unknown as PreparedImageV1,
        path,
      ),
    ).toEqual({
      ok: false,
      error: {
        code: "renderer_invariant_violation",
        path: [...path],
        message: "The renderer could not complete safely.",
      },
    });
  });
});

describe("shape rendering", () => {
  it("fills the full rounded rectangle then strokes its exact inset contour", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderShapeNodeToScratchV1(
        surface.context,
        shapeNode({ stroke: "#abcdef", strokeWidth: 10, cornerRadius: 8 }),
        path,
      ).ok,
    ).toBe(true);

    expect(commandsNamed(context, "fill")).toHaveLength(1);
    expect(commandsNamed(context, "stroke")).toHaveLength(1);
    expect(commandsNamed(context, "moveTo").map(({ args }) => args)).toEqual([
      [8, 0],
      [8, 5],
    ]);
    expect(context.strokeStyle).toBe("#ffffff");
  });

  it.each([0, 50, 60])(
    "omits a rectangle stroke at width %s without suppressing fill",
    (strokeWidth) => {
      const { context, surface } = createFakeSurface();
      expect(
        renderShapeNodeToScratchV1(
          surface.context,
          shapeNode({ stroke: "#abcdef", strokeWidth }),
          path,
        ).ok,
      ).toBe(true);
      expect(commandsNamed(context, "fill")).toHaveLength(1);
      expect(commandsNamed(context, "stroke")).toHaveLength(0);
    },
  );

  it("keeps a just-below-limit stroke and clamps its inset radius to zero", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderShapeNodeToScratchV1(
        surface.context,
        shapeNode({ stroke: "#abcdef", strokeWidth: 49, cornerRadius: 1 }),
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "stroke")).toHaveLength(1);
    expect(commandsNamed(context, "rect").at(-1)?.args).toEqual([
      24.5, 24.5, 51, 1,
    ]);
  });

  it("normalizes a large corner radius against the inset stroke bounds", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderShapeNodeToScratchV1(
        surface.context,
        shapeNode({ stroke: "#abcdef", strokeWidth: 10, cornerRadius: 100 }),
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "moveTo").map(({ args }) => args)).toEqual([
      [25, 0],
      [25, 5],
    ]);
  });

  it("uses full and inset ellipse radii with the same center", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderShapeNodeToScratchV1(
        surface.context,
        shapeNode({ shape: "ellipse", stroke: "#abcdef", strokeWidth: 10 }),
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "ellipse").map(({ args }) => args)).toEqual([
      [50, 25, 50, 25, 0, 0, 2 * Math.PI],
      [50, 25, 45, 20, 0, 0, 2 * Math.PI],
    ]);
  });

  it("omits an oversized ellipse stroke and retains its fill", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderShapeNodeToScratchV1(
        surface.context,
        shapeNode({ shape: "ellipse", stroke: "#abcdef", strokeWidth: 50 }),
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "ellipse")).toHaveLength(1);
    expect(commandsNamed(context, "fill")).toHaveLength(1);
    expect(commandsNamed(context, "stroke")).toHaveLength(0);
  });

  it("draws only the canonical horizontal butt-cap line", () => {
    const { context, surface } = createFakeSurface();
    const observations: Array<Record<string, unknown>> = [];
    surface.context.stroke = () => {
      observations.push({
        lineCap: context.lineCap,
        lineJoin: context.lineJoin,
        lineWidth: context.lineWidth,
        strokeStyle: context.strokeStyle,
      });
      context.commands.push({ name: "stroke", args: [] });
    };
    expect(
      renderShapeNodeToScratchV1(
        surface.context,
        shapeNode({ shape: "line", stroke: null, strokeWidth: null }),
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "moveTo")).toEqual([
      { name: "moveTo", args: [0, 25] },
    ]);
    expect(commandsNamed(context, "lineTo")).toEqual([
      { name: "lineTo", args: [100, 25] },
    ]);
    expect(commandsNamed(context, "fill")).toHaveLength(0);
    expect(observations).toEqual([
      {
        lineCap: "butt",
        lineJoin: "miter",
        lineWidth: 1,
        strokeStyle: "#123456",
      },
    ]);
  });
});

describe("card rendering", () => {
  it.each([
    [null, "rgba(0, 0, 0, 0)", 0, 0],
    ["none", "rgba(0, 0, 0, 0)", 0, 0],
    ["sm", "rgba(0,0,0,0.20)", 4, 2],
    ["md", "rgba(0,0,0,0.22)", 12, 6],
    ["lg", "rgba(0,0,0,0.25)", 24, 12],
    ["glow", "rgba(18,52,86,0.45)", 24, 0],
  ] as const)(
    "uses one background fill and canonical %s shadow state",
    (shadowPreset, shadowColor, shadowBlur, shadowOffsetY) => {
      const { context, surface } = createFakeSurface();
      const fills: Array<Record<string, unknown>> = [];
      surface.context.fill = () => {
        fills.push({
          fillStyle: context.fillStyle,
          shadowBlur: context.shadowBlur,
          shadowColor: context.shadowColor,
          shadowOffsetX: context.shadowOffsetX,
          shadowOffsetY: context.shadowOffsetY,
        });
        context.commands.push({ name: "fill", args: [] });
      };
      expect(
        renderCardNodeToScratchV1(
          surface.context,
          cardNode({ shadowPreset }),
          path,
        ).ok,
      ).toBe(true);
      expect(fills).toEqual([
        {
          fillStyle: "#123456",
          shadowBlur,
          shadowColor,
          shadowOffsetX: 0,
          shadowOffsetY,
        },
      ]);
      expect(commandsNamed(context, "fill")).toHaveLength(1);
    },
  );

  it("resets shadow before drawing the exact inset border", () => {
    const { context, surface } = createFakeSurface();
    const strokes: Array<Record<string, unknown>> = [];
    surface.context.stroke = () => {
      strokes.push({
        lineWidth: context.lineWidth,
        shadowBlur: context.shadowBlur,
        shadowColor: context.shadowColor,
        shadowOffsetX: context.shadowOffsetX,
        shadowOffsetY: context.shadowOffsetY,
        strokeStyle: context.strokeStyle,
      });
      context.commands.push({ name: "stroke", args: [] });
    };
    expect(
      renderCardNodeToScratchV1(
        surface.context,
        cardNode({
          shadowPreset: "lg",
          borderColor: "#abcdef",
          borderWidth: 4,
        }),
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "moveTo").map(({ args }) => args)).toEqual([
      [10, 0],
      [10, 2],
    ]);
    expect(strokes).toEqual([
      {
        lineWidth: 4,
        shadowBlur: 0,
        shadowColor: "rgba(0, 0, 0, 0)",
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        strokeStyle: "#abcdef",
      },
    ]);
  });

  it("omits an oversized border without suppressing background or shadow", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderCardNodeToScratchV1(
        surface.context,
        cardNode({
          shadowPreset: "md",
          borderColor: "#abcdef",
          borderWidth: 50,
        }),
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "fill")).toHaveLength(1);
    expect(commandsNamed(context, "stroke")).toHaveLength(0);
  });

  it.each([0, 50, 60])("omits a Card border at width %s", (borderWidth) => {
    const { context, surface } = createFakeSurface();
    expect(
      renderCardNodeToScratchV1(
        surface.context,
        cardNode({ borderColor: "#abcdef", borderWidth }),
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "fill")).toHaveLength(1);
    expect(commandsNamed(context, "stroke")).toHaveLength(0);
  });

  it("draws a just-below-limit Card border with zero inset radius", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderCardNodeToScratchV1(
        surface.context,
        cardNode({ borderColor: "#abcdef", borderWidth: 49, borderRadius: 1 }),
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "stroke")).toHaveLength(1);
    expect(commandsNamed(context, "rect").at(-1)?.args).toEqual([
      24.5, 24.5, 51, 1,
    ]);
  });
});

describe("Task 3 integration and boundaries", () => {
  it.each(["image", "shape", "card"] as const)(
    "renders %s only in scratch and leaves common transform/opacity/blur to Task 3",
    (type) => {
      const scene = createFakeSurface(100, 50);
      const scratch = createFakeSurface(100, 50);
      const node: ResolvedVisualNodeV1 =
        type === "image"
          ? imageNode()
          : type === "shape"
            ? shapeNode()
            : cardNode();

      const result = renderVisualLayersToSceneV1({
        sceneSurface: scene.surface,
        scratchSurface: scratch.surface,
        layers: [node],
        scenePath: ["activeScenes", 0],
        drawNode: (context, current, currentPath) => {
          expect(context.globalAlpha).toBe(1);
          expect(context.filter).toBe("none");
          expect(context.transform).toEqual([1, 2, 3, 4, 5, 6]);
          if (current.type === "image") {
            return renderImageNodeToScratchV1(
              context,
              current,
              preparedImage,
              currentPath,
            );
          }
          if (current.type === "shape") {
            return renderShapeNodeToScratchV1(context, current, currentPath);
          }
          if (current.type === "card") {
            return renderCardNodeToScratchV1(context, current, currentPath);
          }
          throw new Error("unexpected node");
        },
      });

      expect(result).toEqual({ ok: true, value: undefined });
      expect(commandsNamed(scene.context, "drawImage")).toEqual([
        { name: "drawImage", args: [scratch.surface.canvas, 0, 0] },
      ]);
      expect(scene.context.globalAlpha).toBe(0.5);
      expect(scene.context.filter).toBe("blur(2px)");
    },
  );

  it.each(["image", "shape", "card"] as const)(
    "still executes the %s callback when common opacity is zero",
    (type) => {
      const scene = createFakeSurface(100, 50);
      const scratch = createFakeSurface(100, 50);
      const node: ResolvedVisualNodeV1 =
        type === "image"
          ? imageNode({ opacity: 0 })
          : type === "shape"
            ? shapeNode({ opacity: 0 })
            : cardNode({ opacity: 0 });
      let called = false;

      const result = renderVisualLayersToSceneV1({
        sceneSurface: scene.surface,
        scratchSurface: scratch.surface,
        layers: [node],
        scenePath: ["activeScenes", 0],
        drawNode: (context, current, currentPath) => {
          called = true;
          if (current.type === "image") {
            return renderImageNodeToScratchV1(
              context,
              current,
              preparedImage,
              currentPath,
            );
          }
          if (current.type === "shape") {
            return renderShapeNodeToScratchV1(context, current, currentPath);
          }
          if (current.type === "card") {
            return renderCardNodeToScratchV1(context, current, currentPath);
          }
          throw new Error("unexpected node");
        },
      });

      expect(result.ok).toBe(true);
      expect(called).toBe(true);
    },
  );

  it("restores every type-specific Canvas state", () => {
    const { context, surface } = createFakeSurface();
    const original = {
      fillStyle: context.fillStyle,
      lineCap: context.lineCap,
      lineJoin: context.lineJoin,
      lineWidth: context.lineWidth,
      shadowBlur: context.shadowBlur,
      shadowColor: context.shadowColor,
      shadowOffsetX: context.shadowOffsetX,
      shadowOffsetY: context.shadowOffsetY,
      strokeStyle: context.strokeStyle,
    };
    expect(
      renderCardNodeToScratchV1(
        surface.context,
        cardNode({
          shadowPreset: "lg",
          borderColor: "#abcdef",
          borderWidth: 4,
        }),
        path,
      ).ok,
    ).toBe(true);
    expect(context).toMatchObject(original);
  });

  it("keeps Task 5 helpers internal and contains no later-task mechanism", () => {
    for (const name of [
      "renderImageNodeToScratchV1",
      "renderShapeNodeToScratchV1",
      "renderCardNodeToScratchV1",
      "fitImageV1",
    ]) {
      expect(publicRenderer).not.toHaveProperty(name);
    }

    const source = readFileSync(
      fileURLToPath(
        new URL(
          "../src/internal/image-shape-card-rendering.ts",
          import.meta.url,
        ),
      ),
      "utf8",
    );
    for (const forbidden of [
      /prepareImage\s*\(/u,
      /prepareVideoFrame\s*\(/u,
      /prepareDevice\s*\(/u,
      /\bfetch\s*\(/u,
      /XMLHttpRequest/u,
      /["']node:fs["']/u,
      /\beval\b/u,
      /\bFunction\b/u,
      /\bMath\.random\b/u,
      /SceneRendererRenderInputV1/u,
      /renderSceneGraphToCanvasV1/u,
      /ResolvedVideoNodeV1/u,
      /ResolvedDeviceNodeV1/u,
      /ResolvedEffectNodeV1/u,
    ]) {
      expect(source).not.toMatch(forbidden);
    }
  });
});

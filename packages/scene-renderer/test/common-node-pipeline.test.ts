import type { ResolvedVisualNodeV1 } from "@app-promo/template-engine";
import { describe, expect, it } from "vitest";

import {
  drawNodeToScratchWithWorldStateV1,
  renderVisualLayersToSceneV1,
} from "../src/internal/common-node.js";
import {
  rendererFailureV1,
  rendererSuccessV1,
} from "../src/internal/errors.js";
import { createFakeSurface } from "./canvas-fixtures.js";

function shapeNode(
  layerId: string,
  overrides: Partial<ResolvedVisualNodeV1> = {},
): ResolvedVisualNodeV1 {
  return {
    type: "shape",
    sceneId: "scene-main",
    layerId,
    width: 80,
    height: 40,
    worldTransform: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
    opacity: 0.5,
    blur: 12.5,
    shape: "rectangle",
    fill: "#112233",
    stroke: null,
    strokeWidth: null,
    cornerRadius: null,
    ...overrides,
  } as ResolvedVisualNodeV1;
}

describe("canonical two-stage common node pipeline", () => {
  it("clears supplied surfaces and preserves layer order through scratch then scene", () => {
    const scene = createFakeSurface(320, 180);
    const scratch = createFakeSurface(320, 180);
    const layers = [
      shapeNode("layer-3", { opacity: 1, blur: 0 }),
      shapeNode("layer-1"),
      shapeNode("layer-2", { opacity: 0, blur: 0 }),
    ];
    const events: string[] = [];
    const composites: Array<Record<string, unknown>> = [];
    let currentLayer = "";

    const originalSceneClear = scene.context.clearRect.bind(scene.context);
    scene.context.clearRect = (...args: number[]) => {
      events.push("scene:clear");
      originalSceneClear(...args);
    };
    const originalScratchClear = scratch.context.clearRect.bind(
      scratch.context,
    );
    scratch.context.clearRect = (...args: number[]) => {
      events.push("scratch:clear");
      originalScratchClear(...args);
    };
    scene.context.drawImage = (...args: unknown[]) => {
      events.push(`scene:composite:${currentLayer}`);
      composites.push({
        args,
        filter: scene.context.filter,
        globalAlpha: scene.context.globalAlpha,
        globalCompositeOperation: scene.context.globalCompositeOperation,
        transform: [...scene.context.transform],
      });
    };

    const result = renderVisualLayersToSceneV1({
      sceneSurface: scene.surface,
      scratchSurface: scratch.surface,
      layers,
      scenePath: ["activeScenes", 0],
      drawNode: (context, node, path) => {
        currentLayer = node.layerId;
        events.push(`scratch:draw:${node.layerId}`);
        expect(path).toEqual([
          "activeScenes",
          0,
          "layers",
          layers.indexOf(node),
        ]);
        expect(context.globalAlpha).toBe(1);
        expect(context.filter).toBe("none");
        expect(context.globalCompositeOperation).toBe("source-over");
        expect(scratch.context.transform).toEqual([1, 2, 3, 4, 5, 6]);

        context.globalAlpha = 0.25;
        context.filter = "blur(99px)";
        context.globalCompositeOperation = "multiply";
        context.setTransform(9, 8, 7, 6, 5, 4);
        return rendererSuccessV1(undefined);
      },
    });

    expect(result).toEqual({ ok: true, value: undefined });
    expect(events).toEqual([
      "scene:clear",
      "scratch:clear",
      "scratch:draw:layer-3",
      "scene:composite:layer-3",
      "scratch:clear",
      "scratch:draw:layer-1",
      "scene:composite:layer-1",
      "scratch:clear",
      "scratch:draw:layer-2",
      "scene:composite:layer-2",
    ]);
    expect(composites).toEqual([
      {
        args: [scratch.surface.canvas, 0, 0],
        filter: "none",
        globalAlpha: 1,
        globalCompositeOperation: "source-over",
        transform: [1, 0, 0, 1, 0, 0],
      },
      {
        args: [scratch.surface.canvas, 0, 0],
        filter: "blur(12.5px)",
        globalAlpha: 0.5,
        globalCompositeOperation: "source-over",
        transform: [1, 0, 0, 1, 0, 0],
      },
      {
        args: [scratch.surface.canvas, 0, 0],
        filter: "none",
        globalAlpha: 0,
        globalCompositeOperation: "source-over",
        transform: [1, 0, 0, 1, 0, 0],
      },
    ]);
    expect(scene.context.transform).toEqual([2, 0, 0, 2, 10, 20]);
    expect(scene.context.globalAlpha).toBe(0.5);
    expect(scene.context.filter).toBe("blur(2px)");
    expect(scratch.context.transform).toEqual([2, 0, 0, 2, 10, 20]);
    expect(scratch.context.globalAlpha).toBe(0.5);
    expect(scratch.context.filter).toBe("blur(2px)");
  });

  it("uses the asymmetric world matrix only on scratch", () => {
    const scene = createFakeSurface();
    const scratch = createFakeSurface();
    const node = shapeNode("matrix");

    expect(
      renderVisualLayersToSceneV1({
        sceneSurface: scene.surface,
        scratchSurface: scratch.surface,
        layers: [node],
        scenePath: ["activeScenes", 1],
        drawNode: () => rendererSuccessV1(undefined),
      }),
    ).toEqual({ ok: true, value: undefined });

    expect(
      scratch.context.commands.filter(
        (command) => command.name === "setTransform",
      ),
    ).toEqual([
      { name: "setTransform", args: [1, 0, 0, 1, 0, 0] },
      { name: "setTransform", args: [1, 2, 3, 4, 5, 6] },
    ]);
    expect(
      scene.context.commands.filter(
        (command) => command.name === "setTransform",
      ),
    ).toEqual([
      { name: "setTransform", args: [1, 0, 0, 1, 0, 0] },
      { name: "setTransform", args: [1, 0, 0, 1, 0, 0] },
    ]);
  });

  it("restores scratch and does not composite when the callback throws", () => {
    const scene = createFakeSurface();
    const scratch = createFakeSurface();
    const path = ["activeScenes", 0, "layers", 0] as const;
    let compositeCount = 0;
    scene.context.drawImage = () => {
      compositeCount += 1;
    };

    const result = renderVisualLayersToSceneV1({
      sceneSurface: scene.surface,
      scratchSurface: scratch.surface,
      layers: [shapeNode("throw")],
      scenePath: ["activeScenes", 0],
      drawNode: () => {
        throw new Error("private-token-value");
      },
    });

    expect(result).toEqual({
      ok: false,
      error: {
        code: "renderer_invariant_violation",
        path: [...path],
        message: "The renderer could not complete safely.",
      },
    });
    expect(JSON.stringify(result)).not.toContain("private-token-value");
    expect(compositeCount).toBe(0);
    expect(scratch.context.commands.at(-1)).toEqual({
      name: "restore",
      args: [],
    });
  });

  it("maps a scene composite throw to a path-safe invariant error", () => {
    const scene = createFakeSurface();
    const scratch = createFakeSurface();
    scene.context.drawImage = () => {
      throw new Error("private-canvas-detail");
    };

    const result = renderVisualLayersToSceneV1({
      sceneSurface: scene.surface,
      scratchSurface: scratch.surface,
      layers: [shapeNode("composite")],
      scenePath: ["activeScenes", 1],
      drawNode: () => rendererSuccessV1(undefined),
    });

    expect(result).toMatchObject({
      ok: false,
      error: {
        code: "renderer_invariant_violation",
        path: ["activeScenes", 1, "layers", 0],
      },
    });
    expect(JSON.stringify(result)).not.toContain("private-canvas-detail");
    expect(scene.context.commands.at(-1)).toEqual({
      name: "restore",
      args: [],
    });
  });

  it("preserves a structured callback failure after restoring scratch state", () => {
    const scratch = createFakeSurface();
    const callbackFailure = rendererFailureV1("resource_unavailable", [
      "activeScenes",
      0,
      "layers",
      0,
      "source",
    ]);
    const result = drawNodeToScratchWithWorldStateV1({
      scratchSurface: scratch.surface,
      node: shapeNode("resource"),
      path: ["activeScenes", 0, "layers", 0],
      drawNode: () => callbackFailure,
    });

    expect(result).toEqual(callbackFailure);
    expect(scratch.context.commands.at(-1)).toEqual({
      name: "restore",
      args: [],
    });
  });

  it.each([
    ["width", { width: 0 }],
    ["height", { height: Number.POSITIVE_INFINITY }],
    ["matrix", { worldTransform: { a: 1, b: 0, c: NaN, d: 1, tx: 0, ty: 0 } }],
    ["opacity", { opacity: 1.01 }],
    ["blur", { blur: 501 }],
  ])(
    "rejects invalid %s before installing a world matrix",
    (_name, override) => {
      const scratch = createFakeSurface();
      const result = drawNodeToScratchWithWorldStateV1({
        scratchSurface: scratch.surface,
        node: shapeNode("invalid", override as Partial<ResolvedVisualNodeV1>),
        path: ["activeScenes", 0, "layers", 3],
        drawNode: () => rendererSuccessV1(undefined),
      });

      expect(result).toMatchObject({
        ok: false,
        error: {
          code: "renderer_invariant_violation",
          path: ["activeScenes", 0, "layers", 3],
        },
      });
      expect(scratch.context.commands).toEqual([]);
    },
  );

  it("rejects aliased or dimension-mismatched supplied surfaces", () => {
    const scene = createFakeSurface(100, 50);
    const different = createFakeSurface(101, 50);
    const common = {
      layers: [] as ResolvedVisualNodeV1[],
      scenePath: ["activeScenes", 0],
      drawNode: () => rendererSuccessV1(undefined),
    };

    expect(
      renderVisualLayersToSceneV1({
        sceneSurface: scene.surface,
        scratchSurface: scene.surface,
        ...common,
      }),
    ).toMatchObject({ ok: false, error: { path: ["activeScenes", 0] } });
    expect(
      renderVisualLayersToSceneV1({
        sceneSurface: scene.surface,
        scratchSurface: different.surface,
        ...common,
      }),
    ).toMatchObject({ ok: false, error: { path: ["activeScenes", 0] } });
    expect(scene.context.commands).toEqual([]);
  });
});

import type {
  ResolvedEffectNodeV1,
  ResolvedEffectV1,
  ResolvedVisualNodeV1,
} from "@app-promo/template-engine";
import { describe, expect, it } from "vitest";

import * as publicRenderer from "../src/index.js";
import {
  MAX_GRAIN_CELLS_V1,
  MAX_PATTERN_PRIMITIVES_V1,
  createXorshift32V1,
  renderEffectNodeToScratchV1,
  resolveDotPatternCountsV1,
  resolveGrainCountsV1,
  resolveGridCountsV1,
} from "../src/internal/effect-rendering.js";
import { renderVisualLayersToSceneV1 } from "../src/internal/common-node.js";
import { createFakeSurface } from "./canvas-fixtures.js";

const PATH = ["activeScenes", 0, "layers", 2] as const;

function effectNode(
  effect: ResolvedEffectV1,
  overrides: Partial<ResolvedEffectNodeV1> = {},
): ResolvedEffectNodeV1 {
  return {
    type: "effect",
    sceneId: "scene-main",
    layerId: "effect-main",
    width: 20,
    height: 10,
    worldTransform: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
    opacity: 1,
    blur: 0,
    effect,
    ...overrides,
  };
}

function commandNames(context: {
  commands: Array<{ name: string }>;
}): string[] {
  return context.commands.map((command) => command.name);
}

function renderGrainCommands(seed: number): Array<{
  args: unknown[];
  fillStyle: unknown;
}> {
  const { context } = createFakeSurface();
  const draws: Array<{ args: unknown[]; fillStyle: unknown }> = [];
  context.fillRect = (...args: unknown[]) => {
    draws.push({ args, fillStyle: context.fillStyle });
  };
  expect(
    renderEffectNodeToScratchV1(
      context as CanvasRenderingContext2D,
      effectNode({ type: "grain", amount: 0.5, seed }, { width: 2, height: 2 }),
      PATH,
    ),
  ).toEqual({ ok: true, value: undefined });
  return draws;
}

describe("Task 7 effect rendering", () => {
  it.each([
    [0.75, 18, "rgba(17,34,51,0.75)"],
    [0, 0, "rgba(17,34,51,0)"],
  ] as const)(
    "renders Glow with one fill at intensity %s and blur %s",
    (intensity, effectBlur, expectedColor) => {
      const { context } = createFakeSurface();
      const fills: Array<Record<string, unknown>> = [];
      context.fillRect = (...args: unknown[]) => {
        fills.push({
          args,
          fillStyle: context.fillStyle,
          shadowBlur: context.shadowBlur,
          shadowColor: context.shadowColor,
          shadowOffsetX: context.shadowOffsetX,
          shadowOffsetY: context.shadowOffsetY,
          globalAlpha: context.globalAlpha,
          filter: context.filter,
        });
      };

      expect(
        renderEffectNodeToScratchV1(
          context as CanvasRenderingContext2D,
          effectNode({
            type: "glow",
            color: "#112233",
            intensity,
            blur: effectBlur,
          }),
          PATH,
        ),
      ).toEqual({ ok: true, value: undefined });

      expect(fills).toEqual([
        {
          args: [0, 0, 20, 10],
          fillStyle: expectedColor,
          shadowBlur: effectBlur,
          shadowColor: expectedColor,
          shadowOffsetX: 0,
          shadowOffsetY: 0,
          globalAlpha: 0.5,
          filter: "blur(2px)",
        },
      ]);
      expect(commandNames(context)).toEqual([
        "save",
        "beginPath",
        "rect",
        "clip",
        "save",
        "restore",
        "restore",
      ]);
    },
  );

  it("associates xorshift32 output with Grain cells in row-major order", () => {
    expect(renderGrainCommands(1)).toEqual([
      { args: [0, 0, 1, 1], fillStyle: "rgba(33,33,33,0.175)" },
      { args: [1, 0, 1, 1], fillStyle: "rgba(1,1,1,0.175)" },
      { args: [0, 1, 1, 1], fillStyle: "rgba(197,197,197,0.175)" },
      { args: [1, 1, 1, 1], fillStyle: "rgba(79,79,79,0.175)" },
    ]);
  });

  it("uses the canonical nonzero replacement for a zero Grain seed", () => {
    const next = createXorshift32V1(0);
    expect([next(), next()]).toEqual([1_085_196_063, 2_447_379_481]);
  });

  it("keeps Grain deterministic across repeated and interleaved renders", () => {
    const first = renderGrainCommands(17);
    renderGrainCommands(99);
    expect(renderGrainCommands(17)).toEqual(first);
    expect(renderGrainCommands(18)).not.toEqual(first);
  });

  it("uses ceil dimensions for fractional Grain cell bounds", () => {
    expect(resolveGrainCountsV1(2.1, 1.2, PATH)).toEqual({
      ok: true,
      value: { columns: 3, rows: 2 },
    });
  });

  it("accepts the exact Grain budget without enumerating cells", () => {
    expect(resolveGrainCountsV1(4096, 2048, PATH)).toEqual({
      ok: true,
      value: { columns: 4096, rows: 2048 },
    });
    expect(4096 * 2048).toBe(MAX_GRAIN_CELLS_V1);
  });

  it.each([
    [MAX_GRAIN_CELLS_V1 + 1, 1],
    [Number.MAX_VALUE, 1],
  ])(
    "rejects unsafe or over-budget Grain %s×%s before Canvas state",
    (width, height) => {
      const { context } = createFakeSurface();
      const result = renderEffectNodeToScratchV1(
        context as CanvasRenderingContext2D,
        effectNode({ type: "grain", amount: 1, seed: 1 }, { width, height }),
        PATH,
      );
      expect(result).toMatchObject({
        ok: false,
        error: { code: "effect_complexity_exceeded", path: [...PATH] },
      });
      expect(context.commands).toEqual([]);
    },
  );

  it("draws Dot subpaths row-major with one shared fill and strict boundaries", () => {
    const { context } = createFakeSurface();
    let fillState: unknown;
    context.fill = () => {
      context.commands.push({ name: "fill", args: [] });
      fillState = context.fillStyle;
    };

    expect(
      renderEffectNodeToScratchV1(
        context as CanvasRenderingContext2D,
        effectNode(
          {
            type: "dotPattern",
            color: "#abcdef",
            spacing: 10,
            radius: 6,
            opacity: 0.4,
          },
          { width: 20, height: 20 },
        ),
        PATH,
      ),
    ).toEqual({ ok: true, value: undefined });

    expect(context.commands.filter(({ name }) => name === "moveTo")).toEqual([
      { name: "moveTo", args: [6, 0] },
      { name: "moveTo", args: [16, 0] },
      { name: "moveTo", args: [6, 10] },
      { name: "moveTo", args: [16, 10] },
    ]);
    expect(context.commands.filter(({ name }) => name === "arc")).toEqual([
      { name: "arc", args: [0, 0, 6, 0, 2 * Math.PI] },
      { name: "arc", args: [10, 0, 6, 0, 2 * Math.PI] },
      { name: "arc", args: [0, 10, 6, 0, 2 * Math.PI] },
      { name: "arc", args: [10, 10, 6, 0, 2 * Math.PI] },
    ]);
    expect(
      context.commands.filter(({ name }) => name === "beginPath"),
    ).toHaveLength(2);
    expect(context.commands.filter(({ name }) => name === "fill")).toHaveLength(
      1,
    );
    expect(
      context.commands.filter(({ name }) => name === "closePath"),
    ).toHaveLength(0);
    expect(fillState).toBe("rgba(171,205,239,0.4)");
  });

  it("accepts the exact Dot budget and rejects budget+1 without path commands", () => {
    expect(
      resolveDotPatternCountsV1(MAX_PATTERN_PRIMITIVES_V1, 1, 1, PATH),
    ).toEqual({
      ok: true,
      value: { columns: MAX_PATTERN_PRIMITIVES_V1, rows: 1 },
    });
    const { context } = createFakeSurface();
    const result = renderEffectNodeToScratchV1(
      context as CanvasRenderingContext2D,
      effectNode(
        {
          type: "dotPattern",
          color: "#000000",
          spacing: 1,
          radius: 1,
          opacity: 1,
        },
        { width: MAX_PATTERN_PRIMITIVES_V1 + 1, height: 1 },
      ),
      PATH,
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "effect_complexity_exceeded" },
    });
    expect(context.commands).toEqual([]);
  });

  it("rejects tiny Dot spacing safely before a floating loop or Canvas command", () => {
    expect(
      resolveDotPatternCountsV1(1, 1, Number.MIN_VALUE, PATH),
    ).toMatchObject({
      ok: false,
      error: { code: "effect_complexity_exceeded", path: [...PATH] },
    });
  });

  it("draws one Grid path with ascending verticals before horizontals", () => {
    const { context } = createFakeSurface();
    let strokeState: Record<string, unknown> | undefined;
    context.stroke = () => {
      context.commands.push({ name: "stroke", args: [] });
      strokeState = {
        lineWidth: context.lineWidth,
        strokeStyle: context.strokeStyle,
        lineCap: context.lineCap,
        lineJoin: context.lineJoin,
      };
    };

    expect(
      renderEffectNodeToScratchV1(
        context as CanvasRenderingContext2D,
        effectNode(
          {
            type: "gridPattern",
            color: "#102030",
            spacing: 10,
            lineWidth: 2.5,
            opacity: 0.25,
          },
          { width: 20, height: 20 },
        ),
        PATH,
      ),
    ).toEqual({ ok: true, value: undefined });

    expect(
      context.commands.filter(
        ({ name }) => name === "moveTo" || name === "lineTo",
      ),
    ).toEqual([
      { name: "moveTo", args: [0, 0] },
      { name: "lineTo", args: [0, 20] },
      { name: "moveTo", args: [10, 0] },
      { name: "lineTo", args: [10, 20] },
      { name: "moveTo", args: [0, 0] },
      { name: "lineTo", args: [20, 0] },
      { name: "moveTo", args: [0, 10] },
      { name: "lineTo", args: [20, 10] },
    ]);
    expect(
      context.commands.filter(({ name }) => name === "beginPath"),
    ).toHaveLength(2);
    expect(
      context.commands.filter(({ name }) => name === "stroke"),
    ).toHaveLength(1);
    expect(strokeState).toEqual({
      lineWidth: 2.5,
      strokeStyle: "rgba(16,32,48,0.25)",
      lineCap: "butt",
      lineJoin: "miter",
    });
  });

  it("accepts the exact Grid budget and rejects budget+1 before path commands", () => {
    expect(
      resolveGridCountsV1(MAX_PATTERN_PRIMITIVES_V1 - 1, 1, 1, PATH),
    ).toEqual({
      ok: true,
      value: { vertical: MAX_PATTERN_PRIMITIVES_V1 - 1, horizontal: 1 },
    });
    const { context } = createFakeSurface();
    const result = renderEffectNodeToScratchV1(
      context as CanvasRenderingContext2D,
      effectNode(
        {
          type: "gridPattern",
          color: "#000000",
          spacing: 1,
          lineWidth: 1,
          opacity: 1,
        },
        { width: MAX_PATTERN_PRIMITIVES_V1, height: 1 },
      ),
      PATH,
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "effect_complexity_exceeded", path: [...PATH] },
    });
    expect(context.commands).toEqual([]);
  });

  it("dispatches every canonical variant", () => {
    const effects: ResolvedEffectV1[] = [
      { type: "glow", color: "#000000", intensity: 1, blur: 1 },
      { type: "grain", amount: 1, seed: 1 },
      {
        type: "dotPattern",
        color: "#000000",
        spacing: 10,
        radius: 1,
        opacity: 1,
      },
      {
        type: "gridPattern",
        color: "#000000",
        spacing: 10,
        lineWidth: 1,
        opacity: 1,
      },
    ];
    for (const effect of effects) {
      expect(
        renderEffectNodeToScratchV1(
          createFakeSurface().context as CanvasRenderingContext2D,
          effectNode(effect, { width: 1, height: 1 }),
          PATH,
        ).ok,
      ).toBe(true);
    }
  });

  it("rejects malformed and unknown effects without Canvas mutation", () => {
    for (const effect of [
      { type: "glow", color: "bad", intensity: 1, blur: 1 },
      { type: "futureEffect" },
    ]) {
      const { context } = createFakeSurface();
      const result = renderEffectNodeToScratchV1(
        context as CanvasRenderingContext2D,
        effectNode(effect as ResolvedEffectV1),
        PATH,
      );
      expect(result).toMatchObject({
        ok: false,
        error: { code: "renderer_invariant_violation", path: [...PATH] },
      });
      expect(context.commands).toEqual([]);
    }
  });

  it.each(["fillRect", "arc", "stroke"] as const)(
    "maps a throwing %s Canvas command to a safe invariant",
    (method) => {
      const { context } = createFakeSurface();
      context[method] = () => {
        throw new Error("private-effect-secret");
      };
      const effect: ResolvedEffectV1 =
        method === "fillRect"
          ? { type: "glow", color: "#000000", intensity: 1, blur: 1 }
          : method === "arc"
            ? {
                type: "dotPattern",
                color: "#000000",
                spacing: 10,
                radius: 1,
                opacity: 1,
              }
            : {
                type: "gridPattern",
                color: "#000000",
                spacing: 10,
                lineWidth: 1,
                opacity: 1,
              };
      const result = renderEffectNodeToScratchV1(
        context as CanvasRenderingContext2D,
        effectNode(effect),
        PATH,
      );
      expect(result).toMatchObject({
        ok: false,
        error: { code: "renderer_invariant_violation", path: [...PATH] },
      });
      expect(JSON.stringify(result)).not.toContain("private-effect-secret");
    },
  );

  it("keeps effect-owned state isolated", () => {
    const { context } = createFakeSurface();
    const before = {
      fillStyle: context.fillStyle,
      lineCap: context.lineCap,
      lineJoin: context.lineJoin,
      lineWidth: context.lineWidth,
      shadowBlur: context.shadowBlur,
      shadowColor: context.shadowColor,
      strokeStyle: context.strokeStyle,
    };
    expect(
      renderEffectNodeToScratchV1(
        context as CanvasRenderingContext2D,
        effectNode({
          type: "gridPattern",
          color: "#abcdef",
          spacing: 10,
          lineWidth: 3,
          opacity: 0.5,
        }),
        PATH,
      ).ok,
    ).toBe(true);
    expect(context).toMatchObject(before);
  });

  it.each([1, 0])(
    "integrates with Task 3 while preserving common opacity %s and blur ownership",
    (opacity) => {
      const scene = createFakeSurface(100, 50);
      const scratch = createFakeSurface(100, 50);
      const glowFills: Array<{
        shadowBlur: number;
        globalAlpha: number;
        filter: string;
      }> = [];
      const composites: Array<{ alpha: number; filter: string }> = [];
      scratch.context.fillRect = () => {
        glowFills.push({
          shadowBlur: scratch.context.shadowBlur,
          globalAlpha: scratch.context.globalAlpha,
          filter: scratch.context.filter,
        });
      };
      scene.context.drawImage = () => {
        composites.push({
          alpha: scene.context.globalAlpha,
          filter: scene.context.filter,
        });
      };
      const node = effectNode(
        { type: "glow", color: "#000000", intensity: 0.6, blur: 7 },
        { opacity, blur: 13 },
      );

      const result = renderVisualLayersToSceneV1({
        sceneSurface: scene.surface,
        scratchSurface: scratch.surface,
        layers: [node as ResolvedVisualNodeV1],
        scenePath: ["activeScenes", 0],
        drawNode: (context, current, path) =>
          current.type === "effect"
            ? renderEffectNodeToScratchV1(context, current, path)
            : (() => {
                throw new Error("unexpected node");
              })(),
      });

      expect(result).toEqual({ ok: true, value: undefined });
      expect(glowFills).toEqual([
        { shadowBlur: 7, globalAlpha: 1, filter: "none" },
      ]);
      expect(composites).toEqual([{ alpha: opacity, filter: "blur(13px)" }]);
    },
  );

  it("keeps Task 7 helpers and Task 8+ APIs out of the package root", () => {
    for (const name of [
      "renderEffectNodeToScratchV1",
      "createXorshift32V1",
      "MAX_GRAIN_CELLS_V1",
      "MAX_PATTERN_PRIMITIVES_V1",
      "SceneRendererRenderInputV1",
    ]) {
      expect(publicRenderer).not.toHaveProperty(name);
    }
  });
});

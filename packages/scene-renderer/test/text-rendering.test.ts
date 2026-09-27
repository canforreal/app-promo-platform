import type {
  ResolvedTextNodeV1,
  ResolvedVisualNodeV1,
} from "@app-promo/template-engine";
import { describe, expect, it } from "vitest";

import type { PreparedFontV1 } from "../src/index.js";
import { renderVisualLayersToSceneV1 } from "../src/internal/common-node.js";
import { rendererFailureV1 } from "../src/internal/errors.js";
import {
  layoutTextNodeV1,
  renderTextNodeToScratchV1,
} from "../src/internal/text-rendering.js";
import {
  createFakeSurface,
  type FakeCanvasContext,
} from "./canvas-fixtures.js";

const path = ["activeScenes", 0, "layers", 0] as const;
const preparedFont: PreparedFontV1 = { cssFamily: "PromoFixture", ready: true };

function textNode(
  visibleText: string,
  overrides: Partial<ResolvedTextNodeV1> = {},
): ResolvedTextNodeV1 {
  return {
    type: "text",
    sceneId: "scene-main",
    layerId: "text-main",
    width: 100,
    height: 50,
    worldTransform: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
    opacity: 0.4,
    blur: 7,
    fullText: visibleText,
    visibleText,
    cursorVisible: false,
    font: { source: "catalog", fontId: "font-main", version: "1.0.0" },
    fontSize: 20,
    fontWeight: 500,
    lineHeight: 1,
    letterSpacing: 0,
    textAlign: "left",
    verticalAlign: "top",
    color: "#123456",
    overflow: "clip",
    maxLines: null,
    minFontSize: null,
    ...overrides,
  };
}

function installMetrics(context: FakeCanvasContext): void {
  context.measureText = (text: string) => {
    context.commands.push({ name: "measureText", args: [text] });
    return {
      width:
        Array.from(
          new Intl.Segmenter("und", { granularity: "grapheme" }).segment(text),
        ).length * 10,
      actualBoundingBoxAscent: 8,
      actualBoundingBoxDescent: 2,
    } as TextMetrics;
  };
}

describe("Canvas text command emission", () => {
  it("draws a zero-spacing line once with exact deterministic text state", () => {
    const { context, surface } = createFakeSurface();
    installMetrics(context);
    const observations: Array<Record<string, unknown>> = [];
    surface.context.fillText = (...args: unknown[]) => {
      observations.push({
        args,
        direction: context.direction,
        fillStyle: context.fillStyle,
        font: context.font,
        textAlign: context.textAlign,
        textBaseline: context.textBaseline,
      });
      context.commands.push({ name: "fillText", args });
    };

    expect(
      renderTextNodeToScratchV1(
        surface.context,
        textNode("Hello"),
        preparedFont,
        path,
      ),
    ).toEqual({ ok: true, value: undefined });
    expect(observations).toEqual([
      {
        args: ["Hello", 0, 8],
        direction: "ltr",
        fillStyle: "#123456",
        font: "500 20px PromoFixture",
        textAlign: "left",
        textBaseline: "alphabetic",
      },
    ]);
    expect(observations[0]?.args).toHaveLength(3);
  });

  it.each([
    [2, [0, 12], 22],
    [-2, [0, 8], 18],
  ] as const)(
    "draws nonzero spacing %s per grapheme with no trailing spacing",
    (letterSpacing, expectedX, expectedCaretX) => {
      const { context, surface } = createFakeSurface();
      installMetrics(context);
      const draws: unknown[][] = [];
      surface.context.fillText = (...args: unknown[]) => {
        draws.push(args);
      };

      const node = textNode("AB", { letterSpacing, cursorVisible: true });
      const layout = layoutTextNodeV1(
        surface.context,
        node,
        preparedFont,
        path,
      );
      expect(layout).toMatchObject({ ok: true });
      if (!layout.ok) throw new Error("expected layout success");
      expect(layout.value.caret?.x).toBe(expectedCaretX);

      expect(
        renderTextNodeToScratchV1(surface.context, node, preparedFont, path),
      ).toMatchObject({ ok: true });
      expect(draws.map((args) => args[1])).toEqual(expectedX);
      expect(draws.every((args) => args.length === 3)).toBe(true);
    },
  );

  it("draws no glyph for an empty line but places the canonical caret", () => {
    const { context, surface } = createFakeSurface();
    installMetrics(context);
    expect(
      renderTextNodeToScratchV1(
        surface.context,
        textNode("", { cursorVisible: true }),
        preparedFont,
        path,
      ),
    ).toMatchObject({ ok: true });
    expect(context.commands.filter(({ name }) => name === "fillText")).toEqual(
      [],
    );
    expect(
      context.commands.filter(({ name }) => name === "fillRect").at(-1),
    ).toEqual({ name: "fillRect", args: [0, 0, 1, 20] });
  });

  it("places the caret after the final displayed multiline geometry", () => {
    const { context, surface } = createFakeSurface();
    installMetrics(context);
    const node = textNode("A\nBB", { cursorVisible: true });
    const result = layoutTextNodeV1(surface.context, node, preparedFont, path);
    expect(result).toMatchObject({ ok: true });
    if (!result.ok) throw new Error("expected layout success");
    expect(result.value.caret).toEqual({ x: 20, y: 20, width: 1, height: 20 });
  });

  it("draws only visibleText and treats script-like content as literal glyphs", () => {
    const { context, surface } = createFakeSurface(1_000, 100);
    installMetrics(context);
    const node = textNode("<script>alert(1)</script>", {
      width: 1_000,
      fullText: "PRIVATE FULL TEXT",
    });
    expect(
      renderTextNodeToScratchV1(surface.context, node, preparedFont, path),
    ).toMatchObject({ ok: true });
    const draws = context.commands.filter(({ name }) => name === "fillText");
    expect(draws).toEqual([
      {
        name: "fillText",
        args: ["<script>alert(1)</script>", 0, 8],
      },
    ]);
    expect(JSON.stringify(context.commands)).not.toContain("PRIVATE FULL TEXT");
  });

  it("uses the Task 3 rectangle clip before glyph and caret drawing", () => {
    const { context, surface } = createFakeSurface();
    installMetrics(context);
    expect(
      renderTextNodeToScratchV1(
        surface.context,
        textNode("A", { cursorVisible: true }),
        preparedFont,
        path,
      ),
    ).toMatchObject({ ok: true });
    const names = context.commands.map(({ name }) => name);
    expect(names.indexOf("beginPath")).toBeLessThan(names.indexOf("fillText"));
    expect(names.indexOf("clip")).toBeLessThan(names.indexOf("fillText"));
    expect(context.commands).toContainEqual({
      name: "rect",
      args: [0, 0, 100, 50],
    });
  });

  it("contains Canvas draw failures in the safe invariant result", () => {
    const { context, surface } = createFakeSurface();
    installMetrics(context);
    surface.context.fillText = () => {
      throw new Error("private Canvas detail");
    };
    const result = renderTextNodeToScratchV1(
      surface.context,
      textNode("A"),
      preparedFont,
      path,
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation", path: [...path] },
    });
    expect(JSON.stringify(result)).not.toContain("private Canvas detail");
  });
});

describe("Task 3 scratch-stage integration", () => {
  it("draws under the existing world transform without applying common opacity or blur", () => {
    const scene = createFakeSurface(100, 50);
    const scratch = createFakeSurface(100, 50);
    installMetrics(scratch.context);
    const node = textNode("A");
    const textStates: Array<Record<string, unknown>> = [];
    scratch.surface.context.fillText = (...args: unknown[]) => {
      textStates.push({
        args,
        filter: scratch.context.filter,
        globalAlpha: scratch.context.globalAlpha,
        transform: [...scratch.context.transform],
      });
    };

    const result = renderVisualLayersToSceneV1({
      sceneSurface: scene.surface,
      scratchSurface: scratch.surface,
      layers: [node],
      scenePath: ["activeScenes", 0],
      drawNode: (context, resolvedNode, resolvedPath) =>
        resolvedNode.type === "text"
          ? renderTextNodeToScratchV1(
              context,
              resolvedNode,
              preparedFont,
              resolvedPath,
            )
          : rendererFailureV1("renderer_invariant_violation", [
              ...resolvedPath,
            ]),
    });

    expect(result).toEqual({ ok: true, value: undefined });
    expect(textStates).toEqual([
      {
        args: ["A", 0, 8],
        filter: "none",
        globalAlpha: 1,
        transform: [1, 2, 3, 4, 5, 6],
      },
    ]);
    expect(
      scratch.context.commands.filter(({ name }) => name === "setTransform"),
    ).toEqual([
      { name: "setTransform", args: [1, 0, 0, 1, 0, 0] },
      { name: "setTransform", args: [1, 2, 3, 4, 5, 6] },
    ]);
    expect(scene.context.commands).toContainEqual({
      name: "drawImage",
      args: [scratch.surface.canvas, 0, 0],
    });
  });

  it("restores all text-specific Canvas state after the scratch callback", () => {
    const { context, surface } = createFakeSurface();
    installMetrics(context);
    const before = {
      direction: context.direction,
      fillStyle: context.fillStyle,
      font: context.font,
      textAlign: context.textAlign,
      textBaseline: context.textBaseline,
    };
    expect(
      renderTextNodeToScratchV1(
        surface.context,
        textNode("A"),
        preparedFont,
        path,
      ),
    ).toMatchObject({ ok: true });
    expect({
      direction: context.direction,
      fillStyle: context.fillStyle,
      font: context.font,
      textAlign: context.textAlign,
      textBaseline: context.textBaseline,
    }).toEqual(before);
  });

  it("remains a narrow synchronous text callback with no node dispatcher", () => {
    const node: ResolvedVisualNodeV1 = textNode("A");
    expect(node.type).toBe("text");
    const { context, surface } = createFakeSurface();
    installMetrics(context);
    const result = renderTextNodeToScratchV1(
      surface.context,
      node,
      preparedFont,
      path,
    );
    expect(result).not.toBeInstanceOf(Promise);
  });
});

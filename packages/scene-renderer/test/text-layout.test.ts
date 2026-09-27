import type { ResolvedTextNodeV1 } from "@app-promo/template-engine";
import { describe, expect, it } from "vitest";

import type { PreparedFontV1 } from "../src/index.js";
import {
  layoutTextNodeV1,
  type TextLayoutV1,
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
    width: 1_000,
    height: 1_000,
    worldTransform: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
    opacity: 1,
    blur: 0,
    fullText: visibleText,
    visibleText,
    cursorVisible: false,
    font: { source: "catalog", fontId: "font-main", version: "1.0.0" },
    fontSize: 20,
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: 0,
    textAlign: "left",
    verticalAlign: "top",
    color: "#112233",
    overflow: "clip",
    maxLines: null,
    minFontSize: null,
    ...overrides,
  };
}

function graphemeCount(text: string): number {
  return Array.from(
    new Intl.Segmenter("und", { granularity: "grapheme" }).segment(text),
  ).length;
}

function installMetrics(
  context: FakeCanvasContext,
  widthForText: (text: string, context: FakeCanvasContext) => number = (text) =>
    graphemeCount(text) * 10,
): void {
  context.measureText = (text: string) => {
    context.commands.push({ name: "measureText", args: [text] });
    return {
      width: widthForText(text, context),
      actualBoundingBoxAscent: 8,
      actualBoundingBoxDescent: 2,
    } as TextMetrics;
  };
}

function layout(
  node: ResolvedTextNodeV1,
  configure?: (context: FakeCanvasContext) => void,
): { context: FakeCanvasContext; value: TextLayoutV1 } {
  const { context, surface } = createFakeSurface();
  installMetrics(context);
  configure?.(context);
  const result = layoutTextNodeV1(surface.context, node, preparedFont, path);
  expect(result).toMatchObject({ ok: true });
  if (!result.ok) throw new Error("expected layout success");
  return { context, value: result.value };
}

describe("canonical text normalization and wrapping", () => {
  it.each([
    ["", [""]],
    ["A", ["A"]],
    ["\nA", ["", "A"]],
    ["A\n", ["A", ""]],
    ["A\n\nB", ["A", "", "B"]],
    ["A\r\nB", ["A", "B"]],
    ["A\rB", ["A", "B"]],
    ["A\tB", ["A    B"]],
  ])("normalizes and preserves %j", (visibleText, expected) => {
    const { value } = layout(textNode(visibleText));
    expect(value.lines.map(({ text }) => text)).toEqual(expected);
  });

  it("preserves a maximal U+0020 run at its canonical break", () => {
    expect(
      layout(textNode("A   B", { width: 45 })).value.lines.map(
        ({ text }) => text,
      ),
    ).toEqual(["A   ", "B"]);
    expect(
      layout(textNode("A   B", { width: 50 })).value.lines.map(
        ({ text }) => text,
      ),
    ).toEqual(["A   B"]);
  });

  it("treats non-U+0020 whitespace as ordinary preserved grapheme content", () => {
    const { value } = layout(textNode("A\u00a0B", { width: 20 }));
    expect(value.lines.map(({ text }) => text)).toEqual(["A\u00a0", "B"]);
  });

  it.each(["e\u0301", "👨‍👩‍👧‍👦", "🇹🇷", "界"])(
    "never splits grapheme %s",
    (cluster) => {
      const { value } = layout(textNode(`${cluster}A`, { width: 10 }));
      expect(value.lines.map(({ text }) => text)).toEqual([cluster, "A"]);
      expect(value.lines[0]?.graphemes).toEqual([cluster]);
    },
  );

  it("emits an oversized grapheme alone", () => {
    const { value } = layout(textNode("AB", { width: 5 }));
    expect(value.lines.map(({ text, width }) => ({ text, width }))).toEqual([
      { text: "A", width: 10 },
      { text: "B", width: 10 },
    ]);
  });
});

describe("canonical measurement, metrics, and alignment", () => {
  it("uses one whole-line measurement model at zero letter spacing", () => {
    const { context, value } = layout(textNode("ABC"));
    expect(value.lines[0]?.width).toBe(30);
    expect(
      context.commands.filter(
        ({ name, args }) => name === "measureText" && args[0] === "ABC",
      ),
    ).toHaveLength(1);
  });

  it.each([
    [2, 22],
    [-2, 18],
  ])("uses grapheme widths with spacing %s", (letterSpacing, expected) => {
    const { value } = layout(textNode("AB", { letterSpacing }));
    expect(value.lines[0]?.width).toBe(expected);
  });

  it("uses dimensionless lineHeight, font metrics, and exact alignments", () => {
    const { value } = layout(
      textNode("A\nBB", {
        width: 100,
        height: 100,
        lineHeight: 1.5,
        textAlign: "right",
        verticalAlign: "bottom",
      }),
    );
    expect(value.lineAdvancePx).toBe(30);
    expect(value.textBlockHeightPx).toBe(40);
    expect(value.lines).toMatchObject([
      { x: 90, baselineY: 68 },
      { x: 80, baselineY: 98 },
    ]);
  });

  it("uses the exact prepared family and effective size in Canvas font", () => {
    const { context, value } = layout(textNode("A", { fontWeight: 700 }));
    expect(value.font).toBe("700 20px PromoFixture");
    expect(context.font).toBe(value.font);
    expect(context.textAlign).toBe("left");
    expect(context.textBaseline).toBe("alphabetic");
    expect(context.direction).toBe("ltr");
  });

  it("installs deterministic Canvas text state before every measurement", () => {
    const { context, surface } = createFakeSurface();
    const observations: Array<Record<string, unknown>> = [];
    context.measureText = (text: string) => {
      observations.push({
        direction: context.direction,
        font: context.font,
        text,
        textAlign: context.textAlign,
        textBaseline: context.textBaseline,
      });
      return {
        width: text.length * 10,
        actualBoundingBoxAscent: 8,
        actualBoundingBoxDescent: 2,
      } as TextMetrics;
    };
    expect(
      layoutTextNodeV1(surface.context, textNode("AB"), preparedFont, path),
    ).toMatchObject({ ok: true });
    expect(observations.length).toBeGreaterThan(0);
    expect(observations).toEqual(
      observations.map(({ text }) => ({
        direction: "ltr",
        font: "400 20px PromoFixture",
        text,
        textAlign: "left",
        textBaseline: "alphabetic",
      })),
    );
  });

  it("fails safely when required Canvas metrics are unavailable", () => {
    const { context, surface } = createFakeSurface();
    context.measureText = () => ({ width: 10 }) as TextMetrics;
    expect(
      layoutTextNodeV1(surface.context, textNode("A"), preparedFont, path),
    ).toEqual({
      ok: false,
      error: {
        code: "unsupported_canvas_environment",
        path: null,
        message: "The Canvas environment is unsupported.",
      },
    });
  });

  it("fails safely when Intl.Segmenter is unavailable and restores it", () => {
    const descriptor = Object.getOwnPropertyDescriptor(Intl, "Segmenter");
    Object.defineProperty(Intl, "Segmenter", {
      configurable: true,
      value: undefined,
    });
    try {
      const { context, surface } = createFakeSurface();
      context.measureText = (text: string) =>
        ({
          width: text.length * 10,
          actualBoundingBoxAscent: 8,
          actualBoundingBoxDescent: 2,
        }) as TextMetrics;
      expect(
        layoutTextNodeV1(surface.context, textNode("A"), preparedFont, path),
      ).toMatchObject({
        ok: false,
        error: { code: "unsupported_canvas_environment", path: null },
      });
    } finally {
      if (descriptor === undefined) Reflect.deleteProperty(Intl, "Segmenter");
      else Object.defineProperty(Intl, "Segmenter", descriptor);
    }
  });

  it("rejects malformed prepared font state without a system fallback", () => {
    const { context, surface } = createFakeSurface();
    installMetrics(context);
    expect(
      layoutTextNodeV1(
        surface.context,
        textNode("A"),
        { cssFamily: "", ready: true },
        path,
      ),
    ).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation", path: [...path] },
    });
  });
});

describe("canonical text overflow", () => {
  it("applies maxLines after wrapping and counts empty visual lines", () => {
    const { value } = layout(
      textNode("A\n\nB", { maxLines: 2, overflow: "clip" }),
    );
    expect(value.lines.map(({ text }) => text)).toEqual(["A", ""]);
  });

  it("uses height capacity and draws no ellipsis or caret at zero capacity", () => {
    const { value } = layout(
      textNode("A\nB", {
        height: 9,
        overflow: "ellipsis",
        cursorVisible: true,
      }),
    );
    expect(value.lines).toEqual([]);
    expect(value.textBlockHeightPx).toBe(0);
    expect(value.caret).toBeNull();
  });

  it("ellipsizes only the final retained line without pulling hidden text", () => {
    const { value } = layout(
      textNode("AB\nCD\nEF", {
        width: 40,
        height: 40,
        lineHeight: 1,
        maxLines: 2,
        overflow: "ellipsis",
      }),
    );
    expect(value.lines.map(({ text }) => text)).toEqual(["AB", "CD…"]);
  });

  it("reduces only whole graphemes from the retained final-line prefix", () => {
    const { value } = layout(
      textNode("AB\nCD\nEF", {
        width: 25,
        height: 40,
        lineHeight: 1,
        maxLines: 2,
        overflow: "ellipsis",
      }),
    );
    expect(value.lines.map(({ text }) => text)).toEqual(["AB", "C…"]);
  });

  it("uses the smaller of maxLines and height capacities", () => {
    const maxLinesWins = layout(
      textNode("A\nB\nC", {
        height: 100,
        maxLines: 1,
        overflow: "ellipsis",
      }),
    ).value;
    expect(maxLinesWins.lines.map(({ text }) => text)).toEqual(["A…"]);

    const heightWins = layout(
      textNode("A\nB\nC", {
        height: 30,
        lineHeight: 1,
        maxLines: 3,
        overflow: "ellipsis",
      }),
    ).value;
    expect(heightWins.lines.map(({ text }) => text)).toEqual(["A", "B…"]);
  });

  it("keeps lines unchanged when ellipsis truncation is unnecessary", () => {
    const { value } = layout(
      textNode("A\nB", {
        height: 30,
        lineHeight: 1,
        overflow: "ellipsis",
      }),
    );
    expect(value.lines.map(({ text }) => text)).toEqual(["A", "B"]);
  });

  it("retains and clips U+2026 when ellipsis alone is wider than the box", () => {
    const { value } = layout(
      textNode("A", { width: 5, height: 10, overflow: "ellipsis" }),
    );
    expect(value.lines).toMatchObject([{ text: "…", width: 10 }]);
  });

  it("selects the first fitting start-anchored shrink candidate", () => {
    const { value } = layout(
      textNode("A", {
        width: 19.995,
        fontSize: 20.01,
        minFontSize: 19.98,
        overflow: "shrink",
      }),
      (context) =>
        installMetrics(context, (text, current) => {
          if (text === "Mg") return 20;
          return Number.parseFloat(current.font.split(" ")[1] ?? "0");
        }),
    );
    expect(value.effectiveFontSize).toBe(19.994375);
  });

  it("selects the exact authored start immediately when it fits", () => {
    const { context, value } = layout(
      textNode("A", {
        fontSize: 20.01,
        minFontSize: 19.98,
        overflow: "shrink",
      }),
    );
    expect(value.effectiveFontSize).toBe(20.01);
    expect(
      context.commands.filter(
        ({ name, args }) => name === "measureText" && args[0] === "Mg",
      ),
    ).toHaveLength(1);
  });

  it("uses exactly one logical pixel for a null shrink minimum", () => {
    const { value } = layout(
      textNode("A", {
        width: 1,
        fontSize: 1.02,
        minFontSize: null,
        overflow: "shrink",
      }),
      (context) =>
        installMetrics(context, (text, current) => {
          if (text === "Mg") return 1;
          return Number.parseFloat(current.font.split(" ")[1] ?? "0");
        }),
    );
    expect(value.effectiveFontSize).toBe(1);
  });

  it("appends and evaluates the exact shrink minimum endpoint", () => {
    const { context, value } = layout(
      textNode("A", {
        width: 19.98,
        fontSize: 20.01,
        minFontSize: 19.98,
        overflow: "shrink",
      }),
      (current) =>
        installMetrics(current, (text, measuredContext) => {
          if (text === "Mg") return 20;
          return Number.parseFloat(measuredContext.font.split(" ")[1] ?? "0");
        }),
    );
    expect(value.effectiveFontSize).toBe(19.98);
    expect(
      context.commands.filter(
        ({ name, args }) => name === "measureText" && args[0] === "Mg",
      ),
    ).toHaveLength(3);
  });

  it("falls back to clipped layout at exact minimum when none fits", () => {
    const { value } = layout(
      textNode("AB", {
        width: 5,
        fontSize: 2,
        minFontSize: 1,
        overflow: "shrink",
      }),
    );
    expect(value.effectiveFontSize).toBe(1);
    expect(value.lines.map(({ text }) => text)).toEqual(["A", "B"]);
  });
});

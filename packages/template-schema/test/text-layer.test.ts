import { describe, expect, it } from "vitest";

import {
  fontWeightV1Schema,
  textLayerFoundationV1Schema,
  typewriterTextRevealV1Schema,
} from "../src/index.ts";
import { validateTask5LayerFoundationV1 } from "../src/task5-layers.ts";

const transform = { x: 0, y: 0, width: 800, height: 200 } as const;

function textLayer() {
  return {
    id: "headline",
    type: "text",
    transform,
    content: { kind: "static", value: "Build something great" },
    fontDependencyId: "font-main",
    fontSize: 64,
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: 0,
    textAlign: "center",
    verticalAlign: "middle",
    color: { kind: "theme", token: "text" },
    overflow: "clip",
  } as const;
}

describe("text layer foundation", () => {
  it("parses the canonical payload and inherits common defaults", () => {
    expect(textLayerFoundationV1Schema.parse(textLayer())).toMatchObject({
      id: "headline",
      type: "text",
      visible: true,
      locked: false,
      zIndex: 0,
      opacity: 1,
      content: { kind: "static", value: "Build something great" },
      fontDependencyId: "font-main",
    });
  });

  it("requires every canonical payload field", () => {
    for (const field of [
      "content",
      "fontDependencyId",
      "fontSize",
      "fontWeight",
      "lineHeight",
      "letterSpacing",
      "textAlign",
      "verticalAlign",
      "color",
      "overflow",
    ] as const) {
      const candidate: Record<string, unknown> = { ...textLayer() };
      delete candidate[field];
      expect(textLayerFoundationV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });

  it("accepts only structured static or input text content", () => {
    expect(
      textLayerFoundationV1Schema.safeParse({
        ...textLayer(),
        content: { kind: "input", inputId: "app-name" },
      }).success,
    ).toBe(true);
    for (const content of [
      "{{appName}}",
      "${appName}",
      { kind: "theme", token: "headline" },
      { kind: "script", value: "run()" },
    ]) {
      expect(
        textLayerFoundationV1Schema.safeParse({ ...textLayer(), content })
          .success,
      ).toBe(false);
    }
  });

  it("requires a valid fallback DependencyId and validates optional fontInputId syntax", () => {
    expect(
      textLayerFoundationV1Schema.safeParse({
        ...textLayer(),
        fontInputId: "brand-font",
      }).success,
    ).toBe(true);
    for (const candidate of [
      { fontDependencyId: "https://fonts.test/inter.woff2" },
      { fontDependencyId: "Inter Regular" },
      { fontInputId: "../font" },
    ]) {
      expect(
        textLayerFoundationV1Schema.safeParse({
          ...textLayer(),
          ...candidate,
        }).success,
      ).toBe(false);
    }
  });

  it("accepts only weights 100 through 900 in steps of 100", () => {
    for (const fontWeight of [100, 200, 300, 400, 500, 600, 700, 800, 900]) {
      expect(fontWeightV1Schema.safeParse(fontWeight).success).toBe(true);
    }
    for (const fontWeight of [0, 550, 1_000, "normal", "bold"]) {
      expect(
        textLayerFoundationV1Schema.safeParse({
          ...textLayer(),
          fontWeight,
        }).success,
      ).toBe(false);
    }
  });

  it("enforces finite positive fontSize and lineHeight plus finite letterSpacing", () => {
    for (const candidate of [
      { fontSize: 0 },
      { fontSize: -1 },
      { fontSize: Number.NaN },
      { fontSize: Number.POSITIVE_INFINITY },
      { lineHeight: 0 },
      { lineHeight: "1.5em" },
      { letterSpacing: Number.NEGATIVE_INFINITY },
      { letterSpacing: "2px" },
    ]) {
      expect(
        textLayerFoundationV1Schema.safeParse({
          ...textLayer(),
          ...candidate,
        }).success,
      ).toBe(false);
    }
  });

  it("enforces horizontal and vertical alignment enums", () => {
    for (const textAlign of ["left", "center", "right"]) {
      expect(
        textLayerFoundationV1Schema.safeParse({ ...textLayer(), textAlign })
          .success,
      ).toBe(true);
    }
    for (const verticalAlign of ["top", "middle", "bottom"]) {
      expect(
        textLayerFoundationV1Schema.safeParse({ ...textLayer(), verticalAlign })
          .success,
      ).toBe(true);
    }
    expect(
      textLayerFoundationV1Schema.safeParse({
        ...textLayer(),
        textAlign: "justify",
      }).success,
    ).toBe(false);
    expect(
      textLayerFoundationV1Schema.safeParse({
        ...textLayer(),
        verticalAlign: "baseline",
      }).success,
    ).toBe(false);
  });

  it("accepts static, input, and theme color sources", () => {
    for (const color of [
      { kind: "static", value: "#abcdef" },
      { kind: "input", inputId: "brand-color" },
      { kind: "theme", token: "primary" },
    ]) {
      expect(
        textLayerFoundationV1Schema.safeParse({ ...textLayer(), color })
          .success,
      ).toBe(true);
    }
    expect(
      textLayerFoundationV1Schema.parse({
        ...textLayer(),
        color: { kind: "static", value: "#abcdef" },
      }).color,
    ).toEqual({ kind: "static", value: "#ABCDEF" });
  });

  it("enforces overflow and minFontSize conditional rules", () => {
    expect(
      textLayerFoundationV1Schema.safeParse({
        ...textLayer(),
        overflow: "shrink",
        minFontSize: 24,
      }).success,
    ).toBe(true);
    expect(
      validateTask5LayerFoundationV1({
        ...textLayer(),
        overflow: "shrink",
      }),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "missing_min_font_size" })],
    });
    expect(
      validateTask5LayerFoundationV1({ ...textLayer(), minFontSize: 24 }),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "unexpected_min_font_size" })],
    });
    expect(
      textLayerFoundationV1Schema.safeParse({
        ...textLayer(),
        overflow: "shrink",
        minFontSize: 65,
      }).success,
    ).toBe(false);
  });

  it("accepts maxLines 1..50 and rejects values outside the range", () => {
    for (const maxLines of [1, 50]) {
      expect(
        textLayerFoundationV1Schema.safeParse({ ...textLayer(), maxLines })
          .success,
      ).toBe(true);
    }
    for (const maxLines of [0, 51, 1.5]) {
      expect(
        textLayerFoundationV1Schema.safeParse({ ...textLayer(), maxLines })
          .success,
      ).toBe(false);
    }
  });

  it("rejects unknown layer fields and animations", () => {
    expect(
      textLayerFoundationV1Schema.safeParse({
        ...textLayer(),
        fontFamily: "Inter",
      }).success,
    ).toBe(false);
    expect(
      textLayerFoundationV1Schema.safeParse({
        ...textLayer(),
        animations: [],
      }).success,
    ).toBe(false);
  });

  it("checks textReveal against a locally available activeRange", () => {
    expect(
      textLayerFoundationV1Schema.safeParse({
        ...textLayer(),
        activeRange: { startMs: 100, endMs: 500 },
        textReveal: {
          type: "typewriter",
          startMs: 100,
          charactersPerSecond: 24,
          cursor: { enabled: false },
        },
      }).success,
    ).toBe(true);
    expect(
      validateTask5LayerFoundationV1({
        ...textLayer(),
        activeRange: { startMs: 100, endMs: 500 },
        textReveal: {
          type: "typewriter",
          startMs: 99,
          charactersPerSecond: 24,
          cursor: { enabled: false },
        },
      }),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "invalid_text_reveal" })],
    });
  });
});

describe("typewriter text reveal", () => {
  it("accepts the exact enabled and disabled cursor forms", () => {
    expect(
      typewriterTextRevealV1Schema.safeParse({
        type: "typewriter",
        startMs: 0,
        charactersPerSecond: 24,
        cursor: { enabled: true, blinkIntervalMs: 500 },
      }).success,
    ).toBe(true);
    expect(
      typewriterTextRevealV1Schema.safeParse({
        type: "typewriter",
        startMs: 10,
        charactersPerSecond: 1_000,
        cursor: { enabled: false },
      }).success,
    ).toBe(true);
  });

  it.each([
    { startMs: -1 },
    { startMs: 0.5 },
    { charactersPerSecond: 0 },
    { charactersPerSecond: -1 },
    { charactersPerSecond: 1_001 },
    { charactersPerSecond: Number.POSITIVE_INFINITY },
  ])("rejects invalid typewriter timing/rate %#", (override) => {
    expect(
      typewriterTextRevealV1Schema.safeParse({
        type: "typewriter",
        startMs: 0,
        charactersPerSecond: 24,
        cursor: { enabled: false },
        ...override,
      }).success,
    ).toBe(false);
  });

  it("enforces cursor blink conditional rules and bounds", () => {
    for (const cursor of [
      { enabled: true },
      { enabled: true, blinkIntervalMs: 49 },
      { enabled: true, blinkIntervalMs: 5_001 },
      { enabled: false, blinkIntervalMs: 500 },
    ]) {
      expect(
        typewriterTextRevealV1Schema.safeParse({
          type: "typewriter",
          startMs: 0,
          charactersPerSecond: 24,
          cursor,
        }).success,
      ).toBe(false);
    }
  });

  it("rejects unknown reveal types and fields", () => {
    expect(
      typewriterTextRevealV1Schema.safeParse({
        type: "fade",
        startMs: 0,
        charactersPerSecond: 24,
        cursor: { enabled: false },
      }).success,
    ).toBe(false);
    expect(
      typewriterTextRevealV1Schema.safeParse({
        type: "typewriter",
        startMs: 0,
        charactersPerSecond: 24,
        cursor: { enabled: false },
        frameIndex: 0,
      }).success,
    ).toBe(false);
  });
});

import { describe, expect, it } from "vitest";

import {
  CORE_THEME_TOKEN_NAMES,
  TEMPLATE_SCHEMA_LIMITS,
  colorHexV1Schema,
  colorValueSourceV1Schema,
  inputValueSourceV1Schema,
  textValueSourceV1Schema,
  themeTokenMapV1Schema,
  themeValueSourceV1Schema,
  validateThemeTokenReference,
} from "../src/index.ts";

const coreTheme = {
  primary: "#7C3AED",
  secondary: "#2563EB",
  accent: "#F59E0B",
  background: "#0F172A",
  text: "#FFFFFF",
} as const;

describe("canonical colors", () => {
  it("normalizes lowercase input to uppercase", () => {
    expect(colorHexV1Schema.parse("#abcdef")).toBe("#ABCDEF");
  });
});

describe("typed value sources", () => {
  it("accepts typed static, input, and theme sources", () => {
    expect(
      textValueSourceV1Schema.parse({ kind: "static", value: "App name" }),
    ).toEqual({ kind: "static", value: "App name" });
    expect(
      inputValueSourceV1Schema.parse({ kind: "input", inputId: "app-name" }),
    ).toEqual({ kind: "input", inputId: "app-name" });
    expect(
      colorValueSourceV1Schema.parse({ kind: "theme", token: "primary" }),
    ).toEqual({ kind: "theme", token: "primary" });
    expect(
      colorValueSourceV1Schema.parse({ kind: "static", value: "#abcdef" }),
    ).toEqual({ kind: "static", value: "#ABCDEF" });
  });

  it("rejects unknown kinds, extra fields, and incompatible static values", () => {
    for (const candidate of [
      { kind: "expression", value: "{{appName}}" },
      { kind: "static", value: "#FFFFFF", script: "eval()" },
      { kind: "static", value: "red" },
    ]) {
      expect(colorValueSourceV1Schema.safeParse(candidate).success).toBe(false);
    }
    expect(textValueSourceV1Schema.safeParse("{{appName}}").success).toBe(
      false,
    );
    expect(textValueSourceV1Schema.safeParse("${appName}").success).toBe(false);
  });

  it("rejects invalid input and theme reference syntax", () => {
    for (const inputId of ["input.appName", "../appName", "${appName}"]) {
      expect(
        inputValueSourceV1Schema.safeParse({ kind: "input", inputId }).success,
      ).toBe(false);
    }
    for (const token of [
      "var(--primary)",
      "primary; background:url(x)",
      "{{primary}}",
    ]) {
      expect(
        themeValueSourceV1Schema.safeParse({ kind: "theme", token }).success,
      ).toBe(false);
    }
  });

  it("rejects non-plain binding objects", () => {
    class Binding {
      kind = "input";
      inputId = "app-name";
    }
    expect(inputValueSourceV1Schema.safeParse(new Binding()).success).toBe(
      false,
    );
  });
});

describe("theme token map", () => {
  it("requires exactly the documented core names", () => {
    expect(CORE_THEME_TOKEN_NAMES).toEqual([
      "primary",
      "secondary",
      "accent",
      "background",
      "text",
    ]);
    expect(themeTokenMapV1Schema.parse(coreTheme)).toEqual(coreTheme);
    const missingText: Record<string, string> = { ...coreTheme };
    delete missingText.text;
    expect(themeTokenMapV1Schema.safeParse(missingText).success).toBe(false);
  });

  it("normalizes colors and rejects invalid values", () => {
    expect(
      themeTokenMapV1Schema.parse({ ...coreTheme, primary: "#abcdef" }).primary,
    ).toBe("#ABCDEF");
    expect(
      themeTokenMapV1Schema.safeParse({ ...coreTheme, accent: "var(--accent)" })
        .success,
    ).toBe(false);
  });

  it("accepts one and 32 custom tokens but rejects 33", () => {
    expect(
      themeTokenMapV1Schema.safeParse({ ...coreTheme, brandMuted: "#64748B" })
        .success,
    ).toBe(true);

    const customTokens = Object.fromEntries(
      Array.from(
        { length: TEMPLATE_SCHEMA_LIMITS.customThemeTokens },
        (_, index) => [`custom-${index}`, "#123456"],
      ),
    );
    expect(
      themeTokenMapV1Schema.safeParse({ ...coreTheme, ...customTokens })
        .success,
    ).toBe(true);
    expect(
      themeTokenMapV1Schema.safeParse({
        ...coreTheme,
        ...customTokens,
        extra: "#123456",
      }).success,
    ).toBe(false);
  });

  it("rejects invalid custom identifiers and runtime objects", () => {
    for (const key of [
      "brand.muted",
      "var(--brand)",
      "{{brand}}",
      "has space",
    ]) {
      expect(
        themeTokenMapV1Schema.safeParse({ ...coreTheme, [key]: "#123456" })
          .success,
      ).toBe(false);
    }
    expect(themeTokenMapV1Schema.safeParse(new Map()).success).toBe(false);
    expect(themeTokenMapV1Schema.safeParse(new Date()).success).toBe(false);
  });

  it("uses one key per token so duplicate/core-colliding keys are unrepresentable", () => {
    const fromDuplicateEntries = Object.fromEntries([
      ["primary", "#000000"],
      ["primary", "#FFFFFF"],
      ...Object.entries(coreTheme).filter(([key]) => key !== "primary"),
    ]);
    expect(
      Object.keys(fromDuplicateEntries).filter((key) => key === "primary"),
    ).toHaveLength(1);
    expect(themeTokenMapV1Schema.parse(fromDuplicateEntries).primary).toBe(
      "#FFFFFF",
    );
  });

  it("validates known and unknown references with stable codes", () => {
    const tokens = { ...coreTheme, brandMuted: "#64748B" };
    expect(validateThemeTokenReference("primary", tokens).valid).toBe(true);
    expect(validateThemeTokenReference("brandMuted", tokens).valid).toBe(true);
    expect(validateThemeTokenReference("missing", tokens)).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "unknown_theme_token" })],
    });
  });
});

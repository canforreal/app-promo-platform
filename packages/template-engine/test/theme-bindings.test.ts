import {
  colorValueSourceV1Schema,
  managedMediaSourceV1Schema,
  textValueSourceV1Schema,
} from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import {
  resolveColorValueSourceV1,
  resolveMediaSourceV1,
  resolveTextValueSourceV1,
} from "../src/runtime/bindings.js";
import { resolveThemeTokenColorV1 } from "../src/runtime/theme.js";
import { validateRuntimeContextV1 } from "../src/runtime/validation.js";
import { emptyRuntimeContext, runtimeTemplate } from "./runtime-fixtures.js";

function validatedContext(inputValues: Record<string, unknown> = {}) {
  const result = validateRuntimeContextV1(runtimeTemplate(), {
    ...emptyRuntimeContext(),
    inputValues,
  });
  if (!result.ok) throw new Error("Runtime context fixture failed");
  return result.value;
}

describe("Task 2 theme resolution", () => {
  it("uses a declared override before the template token and canonicalizes it", () => {
    const template = runtimeTemplate();
    const validation = validateRuntimeContextV1(template, {
      ...emptyRuntimeContext(),
      themeOverrides: { accent: "#aabbcc" },
    });
    expect(validation.ok).toBe(true);
    if (!validation.ok) return;
    expect(
      resolveThemeTokenColorV1(template, validation.value, "accent"),
    ).toEqual({ ok: true, value: "#AABBCC" });
    expect(
      resolveThemeTokenColorV1(template, validation.value, "primary"),
    ).toEqual({ ok: true, value: "#112233" });
  });

  it.each([
    [{ accent: "red" }, "invalid_theme_override"],
    [{ undeclared: "#FFFFFF" }, "unknown_theme_override"],
    [{ "Bad Token": "#FFFFFF" }, "unknown_theme_override"],
  ])("rejects invalid or undeclared overrides", (themeOverrides, code) => {
    const result = validateRuntimeContextV1(runtimeTemplate(), {
      ...emptyRuntimeContext(),
      themeOverrides,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]?.code).toBe(code);
  });
});

describe("Task 2 binding primitives", () => {
  it("resolves static, runtime-input and default text without binding residue", () => {
    const template = runtimeTemplate();
    expect(
      resolveTextValueSourceV1(
        template,
        validatedContext(),
        textValueSourceV1Schema.parse({ kind: "static", value: "Static" }),
      ),
    ).toEqual({ ok: true, value: "Static" });
    expect(
      resolveTextValueSourceV1(
        template,
        validatedContext({ headline: { type: "text", value: "Runtime" } }),
        textValueSourceV1Schema.parse({ kind: "input", inputId: "headline" }),
      ),
    ).toEqual({ ok: true, value: "Runtime" });
    expect(
      resolveTextValueSourceV1(
        template,
        validatedContext(),
        textValueSourceV1Schema.parse({ kind: "input", inputId: "headline" }),
      ),
    ).toEqual({ ok: true, value: "Default headline" });
  });

  it("reports an actually used unresolved optional text binding", () => {
    const result = resolveTextValueSourceV1(
      runtimeTemplate(),
      validatedContext(),
      textValueSourceV1Schema.parse({
        kind: "input",
        inputId: "optional-text",
      }),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatchObject({
        code: "missing_required_runtime_input",
        path: ["inputValues", "optional-text"],
      });
    }
  });

  it("resolves static, input/default and theme color sources", () => {
    const template = runtimeTemplate();
    const staticSource = colorValueSourceV1Schema.parse({
      kind: "static",
      value: "#aabbcc",
    });
    const inputSource = colorValueSourceV1Schema.parse({
      kind: "input",
      inputId: "brand-color",
    });
    const themeSource = colorValueSourceV1Schema.parse({
      kind: "theme",
      token: "accent",
    });
    expect(
      resolveColorValueSourceV1(template, validatedContext(), staticSource),
    ).toEqual({ ok: true, value: "#AABBCC" });
    expect(
      resolveColorValueSourceV1(
        template,
        validatedContext({
          "brand-color": { type: "color", value: "#010203" },
        }),
        inputSource,
      ),
    ).toEqual({ ok: true, value: "#010203" });
    expect(
      resolveColorValueSourceV1(template, validatedContext(), inputSource),
    ).toEqual({ ok: true, value: "#AABBCC" });
    expect(
      resolveColorValueSourceV1(template, validatedContext(), themeSource),
    ).toEqual({ ok: true, value: "#334455" });
  });

  it("preserves runtime media identity and resolves template asset identity", () => {
    const template = runtimeTemplate();
    const runtimeSource = managedMediaSourceV1Schema.parse({
      kind: "input",
      inputId: "hero-image",
    });
    const assetSource = managedMediaSourceV1Schema.parse({
      kind: "asset",
      dependencyId: "image-asset",
    });
    expect(
      resolveMediaSourceV1(
        template,
        validatedContext({
          "hero-image": {
            type: "image",
            media: { mediaId: "upload-1", mediaType: "image" },
          },
        }),
        runtimeSource,
        "image",
      ),
    ).toEqual({
      ok: true,
      value: {
        source: "runtimeMedia",
        media: { mediaId: "upload-1", mediaType: "image" },
      },
    });
    expect(
      resolveMediaSourceV1(template, validatedContext(), assetSource, "image"),
    ).toEqual({
      ok: true,
      value: {
        source: "templateAsset",
        dependencyId: "image-asset",
        resourceId: "hero-resource",
        version: "1.0.0",
        mediaType: "image",
      },
    });
  });

  it("does not mutate template, context, or binding sources", () => {
    const template = runtimeTemplate();
    const runtimeContext = validatedContext({
      headline: { type: "text", value: "Runtime" },
    });
    const source = textValueSourceV1Schema.parse({
      kind: "input",
      inputId: "headline",
    });
    const before = JSON.stringify({ template, runtimeContext, source });

    expect(resolveTextValueSourceV1(template, runtimeContext, source)).toEqual({
      ok: true,
      value: "Runtime",
    });
    expect(JSON.stringify({ template, runtimeContext, source })).toBe(before);
  });
});

import { parseTemplateV1, type TemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { resolveTextLayerFontV1 } from "../src/runtime/fonts.js";
import { validateRuntimeContextV1 } from "../src/runtime/validation.js";
import {
  emptyRuntimeContext,
  runtimeTemplate,
  runtimeTemplateInput,
  runtimeTextLayer,
} from "./runtime-fixtures.js";

function context(fontSelections: Record<string, unknown> = {}) {
  const result = validateRuntimeContextV1(runtimeTemplate(), {
    ...emptyRuntimeContext(),
    fontSelections,
  });
  if (!result.ok) throw new Error("Runtime font fixture failed");
  return result.value;
}

describe("Task 2 font selection validation", () => {
  it.each([
    {
      source: "catalog",
      fontId: "inter",
      version: "1.2.3",
    },
    {
      source: "projectCustom",
      fontId: "brand-font",
      assetId: "asset-1",
    },
  ])("accepts canonical $source font selection", (selection) => {
    const result = validateRuntimeContextV1(runtimeTemplate(), {
      ...emptyRuntimeContext(),
      fontSelections: { "display-font": selection },
    });
    expect(result.ok).toBe(true);
  });

  it.each([
    ["display-font", { source: "catalog", fontId: "inter", version: "1" }],
    ["unknown", { source: "catalog", fontId: "inter", version: "1.0.0" }],
    ["headline", { source: "catalog", fontId: "inter", version: "1.0.0" }],
    [
      "display-font",
      { source: "catalog", fontId: "inter", version: "1.0.0", url: "x" },
    ],
    [
      "display-font",
      { source: "catalog", fontId: "inter", version: "1.0.0", type: "font" },
    ],
  ])("rejects invalid font selection for %s", (inputId, selection) => {
    const result = validateRuntimeContextV1(runtimeTemplate(), {
      ...emptyRuntimeContext(),
      fontSelections: { [inputId]: selection },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]?.code).toBe(
        inputId === "unknown"
          ? "unknown_font_selection"
          : "invalid_font_selection",
      );
      expect(result.errors[0]?.path).toEqual(["fontSelections", inputId]);
    }
  });
});

describe("Task 2 TextLayer font fallback chain", () => {
  it("Case A: runtime selection wins over both template fallbacks", () => {
    const template = runtimeTemplate();
    expect(
      resolveTextLayerFontV1(
        template,
        context({
          "display-font": {
            source: "projectCustom",
            fontId: "brand-font",
            assetId: "asset-1",
          },
        }),
        runtimeTextLayer(template),
      ),
    ).toEqual({
      ok: true,
      value: {
        source: "projectCustom",
        fontId: "brand-font",
        assetId: "asset-1",
      },
    });
  });

  it("Case B: FontInput default wins when runtime selection is absent", () => {
    const template = runtimeTemplate();
    expect(
      resolveTextLayerFontV1(template, context(), runtimeTextLayer(template)),
    ).toEqual({
      ok: true,
      value: {
        source: "templateDependency",
        dependencyId: "font-alt",
        resourceId: "manrope",
        version: "2.0.0",
      },
    });
  });

  it.each([false, true])(
    "Case C/D: stable layer fallback survives required=%s with no input default",
    (required) => {
      const input = runtimeTemplateInput();
      const inputs = input.inputs as Array<Record<string, unknown>>;
      const font = inputs.find((candidate) => candidate.id === "display-font");
      if (font === undefined) throw new Error("Font fixture missing");
      delete font.defaultValue;
      font.required = required;
      const template = parseTemplateV1(input);
      const result = validateRuntimeContextV1(template, emptyRuntimeContext());
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(
        resolveTextLayerFontV1(
          template,
          result.value,
          runtimeTextLayer(template),
        ),
      ).toEqual({
        ok: true,
        value: {
          source: "templateDependency",
          dependencyId: "font-main",
          resourceId: "inter",
          version: "1.0.0",
        },
      });
    },
  );

  it("Case E: unreferenced required FontInput does not fail context validation", () => {
    expect(
      validateRuntimeContextV1(runtimeTemplate(), emptyRuntimeContext()).ok,
    ).toBe(true);
  });

  it("reports an invariant violation if validated dependency assumptions are bypassed", () => {
    const template = runtimeTemplate();
    const layer = { ...runtimeTextLayer(template), fontInputId: undefined };
    const impossible = {
      ...template,
      dependencies: template.dependencies.filter(
        (dependency) => dependency.dependencyId !== "font-main",
      ),
    } as TemplateV1;
    const result = resolveTextLayerFontV1(impossible, context(), layer);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]).toMatchObject({
        code: "engine_invariant_violation",
        path: ["dependencies", "font-main"],
      });
    }
  });
});

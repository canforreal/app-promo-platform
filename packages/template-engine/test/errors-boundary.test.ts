import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  templateEngineErrorCodeSchema,
  templateEngineErrorSchema,
  templateEngineResultSchema,
  type TemplateEngineResult,
} from "../src/index.ts";

const expectedCodes = [
  "missing_required_runtime_input",
  "unknown_runtime_input",
  "invalid_runtime_input_type",
  "invalid_runtime_input_value",
  "unknown_theme_override",
  "invalid_theme_override",
  "unknown_font_selection",
  "invalid_font_selection",
  "unknown_aspect_variant",
  "unknown_duration_variant",
  "invalid_time",
  "unsupported_grapheme_segmenter",
  "engine_invariant_violation",
] as const;

describe("Template Engine public errors and results", () => {
  it("exports exactly the stable error-code union", () => {
    expect(templateEngineErrorCodeSchema.options).toEqual(expectedCodes);
  });

  it("accepts root-to-leaf string and numeric path segments", () => {
    for (const path of [
      ["inputValues", "headline"],
      ["activeScenes", 0, "layers", 2],
    ]) {
      expect(
        templateEngineErrorSchema.safeParse({
          code: "invalid_runtime_input_value",
          path,
          message: "Invalid value",
        }).success,
      ).toBe(true);
    }
  });

  it("accepts null path", () => {
    expect(
      templateEngineErrorSchema.safeParse({
        code: "engine_invariant_violation",
        path: null,
        message: "Invariant failed",
      }).success,
    ).toBe(true);
  });

  it("rejects missing, string, invalid numeric, and unknown path fields", () => {
    const base = {
      code: "invalid_runtime_input_value",
      path: ["inputValues", "headline"],
      message: "Invalid value",
    } as const;
    const missingPath: Record<string, unknown> = { ...base };
    delete missingPath.path;
    for (const candidate of [
      missingPath,
      { ...base, path: "inputValues.headline" },
      { ...base, path: ["activeScenes", -1] },
      { ...base, path: ["activeScenes", 0.5] },
      { ...base, stack: "private" },
      { ...base, cause: "private" },
      { ...base, internalPath: "private" },
      { ...base, privateData: "private" },
    ]) {
      expect(templateEngineErrorSchema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });

  it("accepts strict success and one/multiple-error failure results", () => {
    const error = {
      code: "invalid_time",
      path: ["timeMs"],
      message: "Invalid time",
    } as const;
    expect(
      templateEngineResultSchema.safeParse({ ok: true, value: { version: 1 } })
        .success,
    ).toBe(true);
    expect(
      templateEngineResultSchema.safeParse({ ok: false, errors: [error] })
        .success,
    ).toBe(true);
    expect(
      templateEngineResultSchema.safeParse({
        ok: false,
        errors: [error, { ...error, path: null }],
      }).success,
    ).toBe(true);
  });

  it("rejects empty failures and unknown result fields", () => {
    expect(
      templateEngineResultSchema.safeParse({ ok: false, errors: [] }).success,
    ).toBe(false);
    expect(templateEngineResultSchema.safeParse({ ok: true }).success).toBe(
      false,
    );
    expect(
      templateEngineResultSchema.safeParse({ ok: true, value: 1, debug: true })
        .success,
    ).toBe(false);
  });

  it("supports generic TypeScript result narrowing", () => {
    const result: TemplateEngineResult<number> = { ok: true, value: 42 };
    expect(result.ok ? result.value : result.errors).toBe(42);
  });
});

describe("package dependency boundary", () => {
  it("declares only canonical runtime dependencies", () => {
    const packageJson = JSON.parse(
      readFileSync(join(process.cwd(), "package.json"), "utf8"),
    ) as {
      dependencies?: Record<string, string>;
    };
    expect(packageJson.dependencies).toEqual({
      "@app-promo/template-schema": "workspace:*",
      zod: "4.6.5",
    });
  });

  it("does not import forbidden packages from source", () => {
    const sourceRoot = join(process.cwd(), "src");
    const files: string[] = [];
    const visit = (directory: string): void => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) visit(path);
        else if (entry.name.endsWith(".ts")) files.push(path);
      }
    };
    visit(sourceRoot);
    const source = files.map((file) => readFileSync(file, "utf8")).join("\n");
    for (const forbidden of [
      "@app-promo/scene-renderer",
      "@app-promo/database",
      "@app-promo/storage",
      "@app-promo/queue",
      "@app-promo/billing",
      "react",
      "next",
      "fastify",
      "pg",
      "ffmpeg",
    ]) {
      expect(source).not.toContain(`from "${forbidden}`);
    }
  });
});

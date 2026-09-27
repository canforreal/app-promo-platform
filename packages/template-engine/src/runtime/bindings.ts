import type {
  ColorHexV1,
  ColorValueSourceV1,
  ManagedMediaSourceV1,
  TextValueSourceV1,
  TemplateV1,
} from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import {
  resolvedMediaSourceV1Schema,
  type ResolvedMediaSourceV1,
} from "../references.js";
import type { TemplateRuntimeContextV1 } from "./contracts.js";
import { runtimeError } from "./errors.js";
import { resolveThemeTokenColorV1 } from "./theme.js";

function missingInput<T>(inputId: string): TemplateEngineResult<T> {
  return {
    ok: false,
    errors: [
      runtimeError(
        "missing_required_runtime_input",
        ["inputValues", inputId],
        `Input binding has no runtime value or default: ${inputId}`,
      ),
    ],
  };
}

export function resolveTextValueSourceV1(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
  source: TextValueSourceV1,
): TemplateEngineResult<string> {
  if (source.kind === "static") return { ok: true, value: source.value };
  const input = template.inputs.find(
    (candidate) => candidate.id === source.inputId,
  );
  if (input === undefined || input.type !== "text") {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          ["inputs", source.inputId],
          "Text binding input invariant failed",
        ),
      ],
    };
  }
  const runtimeValue = runtimeContext.inputValues[source.inputId];
  if (runtimeValue?.type === "text")
    return { ok: true, value: runtimeValue.value };
  if (input.defaultValue !== undefined)
    return { ok: true, value: input.defaultValue };
  return missingInput(source.inputId);
}

export function resolveColorValueSourceV1(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
  source: ColorValueSourceV1,
): TemplateEngineResult<ColorHexV1> {
  if (source.kind === "static") return { ok: true, value: source.value };
  if (source.kind === "theme") {
    return resolveThemeTokenColorV1(template, runtimeContext, source.token);
  }
  const input = template.inputs.find(
    (candidate) => candidate.id === source.inputId,
  );
  if (input === undefined || input.type !== "color") {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          ["inputs", source.inputId],
          "Color binding input invariant failed",
        ),
      ],
    };
  }
  const runtimeValue = runtimeContext.inputValues[source.inputId];
  if (runtimeValue?.type === "color")
    return { ok: true, value: runtimeValue.value };
  if (input.defaultValue !== undefined)
    return { ok: true, value: input.defaultValue };
  return missingInput(source.inputId);
}

export function resolveMediaSourceV1(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
  source: ManagedMediaSourceV1,
  expectedMediaType: "image" | "video" | "audio",
): TemplateEngineResult<ResolvedMediaSourceV1> {
  if (source.kind === "input") {
    const input = template.inputs.find(
      (candidate) => candidate.id === source.inputId,
    );
    if (input === undefined || input.type !== expectedMediaType) {
      return {
        ok: false,
        errors: [
          runtimeError(
            "engine_invariant_violation",
            ["inputs", source.inputId],
            "Media binding input invariant failed",
          ),
        ],
      };
    }
    const runtimeValue = runtimeContext.inputValues[source.inputId];
    if (
      runtimeValue !== undefined &&
      runtimeValue.type === expectedMediaType &&
      runtimeValue.media.mediaType === expectedMediaType
    ) {
      return {
        ok: true,
        value: { source: "runtimeMedia", media: runtimeValue.media },
      };
    }
    return missingInput(source.inputId);
  }

  const dependency = template.dependencies.find(
    (candidate) => candidate.dependencyId === source.dependencyId,
  );
  if (
    dependency === undefined ||
    dependency.type !== "asset" ||
    dependency.mediaType !== expectedMediaType
  ) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          ["dependencies", source.dependencyId],
          "Media dependency invariant failed",
        ),
      ],
    };
  }
  return {
    ok: true,
    value: resolvedMediaSourceV1Schema.parse({
      source: "templateAsset",
      dependencyId: dependency.dependencyId,
      resourceId: dependency.resourceId,
      version: dependency.version,
      mediaType: dependency.mediaType,
    }),
  };
}

import type {
  FontDependencyV1,
  FontInputV1,
  TemplateV1,
  TextLayerV1,
} from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import {
  resolvedFontRefV1Schema,
  type ResolvedFontRefV1,
} from "../references.js";
import type { TemplateRuntimeContextV1 } from "./contracts.js";
import { runtimeError } from "./errors.js";

function findFontDependency(
  template: TemplateV1,
  dependencyId: string,
): FontDependencyV1 | undefined {
  const dependency = template.dependencies.find(
    (candidate) => candidate.dependencyId === dependencyId,
  );
  return dependency?.type === "font" ? dependency : undefined;
}

function resolvedTemplateFont(
  template: TemplateV1,
  dependencyId: string,
): TemplateEngineResult<ResolvedFontRefV1> {
  const dependency = findFontDependency(template, dependencyId);
  if (dependency === undefined) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          ["dependencies", dependencyId],
          "Font dependency invariant failed",
        ),
      ],
    };
  }
  return {
    ok: true,
    value: resolvedFontRefV1Schema.parse({
      source: "templateDependency",
      dependencyId: dependency.dependencyId,
      resourceId: dependency.resourceId,
      version: dependency.version,
    }),
  };
}

function findFontInput(
  template: TemplateV1,
  inputId: string,
): FontInputV1 | undefined {
  const input = template.inputs.find((candidate) => candidate.id === inputId);
  return input?.type === "font" ? input : undefined;
}

export function resolveTextLayerFontV1(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
  layer: TextLayerV1,
): TemplateEngineResult<ResolvedFontRefV1> {
  if (layer.fontInputId !== undefined) {
    const input = findFontInput(template, layer.fontInputId);
    if (input === undefined) {
      return {
        ok: false,
        errors: [
          runtimeError(
            "engine_invariant_violation",
            ["inputs", layer.fontInputId],
            "Text layer font input invariant failed",
          ),
        ],
      };
    }
    const runtimeSelection = runtimeContext.fontSelections[layer.fontInputId];
    if (runtimeSelection !== undefined) {
      return { ok: true, value: runtimeSelection };
    }
    if (input.defaultValue !== undefined) {
      return resolvedTemplateFont(template, input.defaultValue);
    }
  }
  return resolvedTemplateFont(template, layer.fontDependencyId);
}

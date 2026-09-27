import {
  colorHexV1Schema,
  type ColorHexV1,
  type TemplateV1,
} from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import type { TemplateRuntimeContextV1 } from "./contracts.js";
import { runtimeError } from "./errors.js";

export function resolveThemeTokenColorV1(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
  token: string,
): TemplateEngineResult<ColorHexV1> {
  if (!Object.hasOwn(template.themeTokens, token)) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          ["themeTokens", token],
          "Theme binding references an undeclared token",
        ),
      ],
    };
  }
  const selected = Object.hasOwn(runtimeContext.themeOverrides, token)
    ? runtimeContext.themeOverrides[token]
    : template.themeTokens[token];
  const color = colorHexV1Schema.safeParse(selected);
  if (!color.success) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          ["themeTokens", token],
          "Resolved theme color is invalid",
        ),
      ],
    };
  }
  return { ok: true, value: color.data };
}

import type { EasingV1 } from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";

export function evaluateEasingV1(
  easing: EasingV1,
  normalizedProgress: number,
): TemplateEngineResult<number> {
  if (
    !Number.isFinite(normalizedProgress) ||
    normalizedProgress < 0 ||
    normalizedProgress > 1
  ) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          null,
          "Easing progress must be finite and within [0,1]",
        ),
      ],
    };
  }

  let value: number;
  switch (easing) {
    case "linear":
      value = normalizedProgress;
      break;
    case "easeIn":
      value = normalizedProgress ** 2;
      break;
    case "easeOut":
      value = 1 - (1 - normalizedProgress) ** 2;
      break;
    case "easeInOut":
      value =
        normalizedProgress < 0.5
          ? 2 * normalizedProgress ** 2
          : 1 - (-2 * normalizedProgress + 2) ** 2 / 2;
      break;
    default:
      return {
        ok: false,
        errors: [
          runtimeError(
            "engine_invariant_violation",
            null,
            "Unknown easing invariant failed",
          ),
        ],
      };
  }

  if (!Number.isFinite(value) || value < 0 || value > 1) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          null,
          "Easing output invariant failed",
        ),
      ],
    };
  }
  return { ok: true, value };
}

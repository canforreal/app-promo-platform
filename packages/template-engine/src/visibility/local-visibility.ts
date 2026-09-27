import type { ActiveRangeV1 } from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";
import type { EvaluatedLocalVisibilityV1 } from "./contracts.js";
import { evaluateActiveRangeAtLocalTimeV1 } from "./active-range.js";

export function evaluateLocalLayerVisibilityV1(
  baseVisible: boolean,
  activeRange: ActiveRangeV1 | undefined,
  localTimeMs: number,
): TemplateEngineResult<EvaluatedLocalVisibilityV1> {
  if (typeof baseVisible !== "boolean") {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          null,
          "Local base visibility invariant failed",
        ),
      ],
    };
  }
  const active = evaluateActiveRangeAtLocalTimeV1(activeRange, localTimeMs);
  if (!active.ok) return active;
  return {
    ok: true,
    value: {
      active: active.value,
      visible: baseVisible,
      renderActive: active.value && baseVisible,
    },
  };
}

import type { ActiveRangeV1 } from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";

function invariant(message: string): TemplateEngineResult<never> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", null, message)],
  };
}

export function evaluateActiveRangeAtLocalTimeV1(
  activeRange: ActiveRangeV1 | undefined,
  localTimeMs: number,
): TemplateEngineResult<boolean> {
  if (!Number.isFinite(localTimeMs) || localTimeMs < 0) {
    return invariant("Active-range local time invariant failed");
  }
  if (activeRange === undefined) return { ok: true, value: true };
  if (
    !Number.isSafeInteger(activeRange.startMs) ||
    !Number.isSafeInteger(activeRange.endMs) ||
    activeRange.startMs < 0 ||
    activeRange.startMs >= activeRange.endMs
  ) {
    return invariant("Active-range structure invariant failed");
  }
  return {
    ok: true,
    value:
      activeRange.startMs <= localTimeMs && localTimeMs <= activeRange.endMs,
  };
}

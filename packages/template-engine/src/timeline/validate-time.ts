import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";

export function validateTimelineTimeMsV1(
  timeMs: number,
  totalDurationMs: number,
): TemplateEngineResult<number> {
  if (!Number.isFinite(timeMs) || timeMs < 0) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "invalid_time",
          ["timeMs"],
          "timeMs must be a finite number greater than or equal to zero",
        ),
      ],
    };
  }
  if (!Number.isSafeInteger(totalDurationMs) || totalDurationMs <= 0) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          null,
          "Compiled total duration invariant failed",
        ),
      ],
    };
  }
  if (timeMs > totalDurationMs) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "invalid_time",
          ["timeMs"],
          "timeMs must not exceed the compiled total duration",
        ),
      ],
    };
  }
  return { ok: true, value: timeMs };
}

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";

export function validateGraphemeCapabilityV1(): TemplateEngineResult<null> {
  return typeof Intl.Segmenter === "function"
    ? { ok: true, value: null }
    : {
        ok: false,
        errors: [
          runtimeError(
            "unsupported_grapheme_segmenter",
            null,
            "Intl.Segmenter grapheme support is required",
          ),
        ],
      };
}

export function segmentGraphemesV1(
  text: string,
): TemplateEngineResult<readonly string[]> {
  if (typeof text !== "string") {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          null,
          "Resolved text invariant failed",
        ),
      ],
    };
  }
  const capability = validateGraphemeCapabilityV1();
  if (!capability.ok) return capability;

  const segmenter = new Intl.Segmenter("und", { granularity: "grapheme" });
  return {
    ok: true,
    value: Array.from(segmenter.segment(text), ({ segment }) => segment),
  };
}

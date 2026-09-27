import type { TypewriterTextRevealV1 } from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";
import type { EvaluatedTypewriterStateV1 } from "./contracts.js";
import { segmentGraphemesV1 } from "./graphemes.js";

function invariant(message: string): TemplateEngineResult<never> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", null, message)],
  };
}

function isValidReveal(reveal: TypewriterTextRevealV1): boolean {
  if (
    reveal.type !== "typewriter" ||
    !Number.isSafeInteger(reveal.startMs) ||
    reveal.startMs < 0 ||
    !Number.isFinite(reveal.charactersPerSecond) ||
    reveal.charactersPerSecond <= 0 ||
    reveal.charactersPerSecond > 1_000 ||
    typeof reveal.cursor?.enabled !== "boolean"
  ) {
    return false;
  }
  if (reveal.cursor.enabled) {
    return (
      Number.isSafeInteger(reveal.cursor.blinkIntervalMs) &&
      reveal.cursor.blinkIntervalMs >= 50 &&
      reveal.cursor.blinkIntervalMs <= 5_000
    );
  }
  return !("blinkIntervalMs" in reveal.cursor);
}

export function evaluateTypewriterAtLocalTimeV1(
  fullText: string,
  reveal: TypewriterTextRevealV1 | undefined,
  localTimeMs: number,
): TemplateEngineResult<EvaluatedTypewriterStateV1> {
  if (!Number.isFinite(localTimeMs) || localTimeMs < 0) {
    return invariant("Typewriter local time invariant failed");
  }
  if (reveal !== undefined && !isValidReveal(reveal)) {
    return invariant("Typewriter configuration invariant failed");
  }

  const segmented = segmentGraphemesV1(fullText);
  if (!segmented.ok) return segmented;
  const graphemes = segmented.value;
  const totalGraphemeCount = graphemes.length;

  if (reveal === undefined) {
    return {
      ok: true,
      value: {
        fullText,
        visibleText: fullText,
        visibleGraphemeCount: totalGraphemeCount,
        totalGraphemeCount,
        cursorVisible: false,
      },
    };
  }

  if (localTimeMs < reveal.startMs) {
    return {
      ok: true,
      value: {
        fullText,
        visibleText: "",
        visibleGraphemeCount: 0,
        totalGraphemeCount,
        cursorVisible: false,
      },
    };
  }

  const elapsedMs = localTimeMs - reveal.startMs;
  const unclampedCount = Math.floor(
    (elapsedMs / 1_000) * reveal.charactersPerSecond,
  );
  if (!Number.isSafeInteger(unclampedCount) || unclampedCount < 0) {
    return invariant("Typewriter reveal arithmetic invariant failed");
  }
  const visibleGraphemeCount = Math.min(totalGraphemeCount, unclampedCount);

  let cursorVisible = false;
  if (reveal.cursor.enabled) {
    const phase = Math.floor(elapsedMs / reveal.cursor.blinkIntervalMs);
    if (!Number.isSafeInteger(phase) || phase < 0) {
      return invariant("Typewriter cursor arithmetic invariant failed");
    }
    cursorVisible = phase % 2 === 0;
  }

  return {
    ok: true,
    value: {
      fullText,
      visibleText: graphemes.slice(0, visibleGraphemeCount).join(""),
      visibleGraphemeCount,
      totalGraphemeCount,
      cursorVisible,
    },
  };
}

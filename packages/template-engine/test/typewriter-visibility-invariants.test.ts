import type {
  ActiveRangeV1,
  TypewriterTextRevealV1,
} from "@app-promo/template-schema";
import { afterEach, describe, expect, it, vi } from "vitest";

import { segmentGraphemesV1 } from "../src/text/graphemes.js";
import { evaluateTypewriterAtLocalTimeV1 } from "../src/text/typewriter.js";
import { evaluateActiveRangeAtLocalTimeV1 } from "../src/visibility/active-range.js";
import { evaluateLocalLayerVisibilityV1 } from "../src/visibility/local-visibility.js";

function expectInvariant(result: {
  ok: boolean;
  errors?: Array<{ code: string }>;
}) {
  expect(result.ok).toBe(false);
  if (!result.ok)
    expect(result.errors?.[0]?.code).toBe("engine_invariant_violation");
}

describe("Task 5 visibility invariants", () => {
  it.each([
    { startMs: -1, endMs: 100 },
    { startMs: 100, endMs: 100 },
    { startMs: 200, endMs: 100 },
    { startMs: 1.5, endMs: 100 },
  ])("rejects malformed activeRange without repair", (activeRange) => {
    expectInvariant(
      evaluateActiveRangeAtLocalTimeV1(activeRange as ActiveRangeV1, 50),
    );
  });

  it("rejects a non-boolean base visibility", () => {
    expectInvariant(
      evaluateLocalLayerVisibilityV1(1 as unknown as boolean, undefined, 0),
    );
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    "rejects invalid local time %s without public invalid_time",
    (localTimeMs) => {
      const result = evaluateActiveRangeAtLocalTimeV1(undefined, localTimeMs);
      expectInvariant(result);
      if (!result.ok) expect(result.errors[0]?.code).not.toBe("invalid_time");
    },
  );
});

describe("Task 5 typewriter invariants", () => {
  const validReveal: TypewriterTextRevealV1 = {
    type: "typewriter",
    startMs: 0,
    charactersPerSecond: 10,
    cursor: { enabled: true, blinkIntervalMs: 100 },
  };

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY, 1_001])(
    "rejects invalid reveal rate %s without clamping",
    (charactersPerSecond) => {
      expectInvariant(
        evaluateTypewriterAtLocalTimeV1(
          "abc",
          { ...validReveal, charactersPerSecond },
          0,
        ),
      );
    },
  );

  it.each([0, -1, 49, 5_001, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects invalid blink interval %s",
    (blinkIntervalMs) => {
      expectInvariant(
        evaluateTypewriterAtLocalTimeV1(
          "abc",
          {
            ...validReveal,
            cursor: { enabled: true, blinkIntervalMs },
          } as TypewriterTextRevealV1,
          0,
        ),
      );
    },
  );

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    "rejects invalid local time %s as an invariant",
    (localTimeMs) => {
      expectInvariant(
        evaluateTypewriterAtLocalTimeV1("abc", validReveal, localTimeMs),
      );
    },
  );
});

describe("Task 5 Segmenter capability", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the canonical unsupported error without a fallback", () => {
    vi.stubGlobal("Intl", { Segmenter: undefined });
    expect(segmentGraphemesV1("🙂")).toEqual({
      ok: false,
      errors: [
        {
          code: "unsupported_grapheme_segmenter",
          path: null,
          message: "Intl.Segmenter grapheme support is required",
        },
      ],
    });
  });
});

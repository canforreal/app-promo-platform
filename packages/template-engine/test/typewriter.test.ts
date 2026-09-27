import type { TypewriterTextRevealV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { segmentGraphemesV1 } from "../src/text/graphemes.js";
import { evaluateTypewriterAtLocalTimeV1 } from "../src/text/typewriter.js";
import { evaluateLocalLayerVisibilityV1 } from "../src/visibility/local-visibility.js";

function reveal(
  overrides: Partial<TypewriterTextRevealV1> = {},
): TypewriterTextRevealV1 {
  return {
    type: "typewriter",
    startMs: 0,
    charactersPerSecond: 2,
    cursor: { enabled: false },
    ...overrides,
  } as TypewriterTextRevealV1;
}

function value(result: ReturnType<typeof evaluateTypewriterAtLocalTimeV1>) {
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "Typewriter failed");
  return result.value;
}

describe("Task 5 grapheme segmentation", () => {
  it.each([
    ["🙂a", ["🙂", "a"]],
    ["e\u0301x", ["e\u0301", "x"]],
    ["👩‍💻!", ["👩‍💻", "!"]],
    ["🇹🇷!", ["🇹🇷", "!"]],
  ])("preserves extended grapheme clusters in %s", (text, expected) => {
    expect(segmentGraphemesV1(text)).toEqual({ ok: true, value: expected });
  });

  it("preserves the original text without Unicode normalization", () => {
    const decomposed = "e\u0301";
    const result = segmentGraphemesV1(decomposed);
    expect(result).toEqual({ ok: true, value: [decomposed] });
    if (result.ok) expect(result.value.join("")).toBe(decomposed);
  });
});

describe("Task 5 typewriter reveal", () => {
  it("returns the full resolved text immediately without textReveal", () => {
    expect(
      value(evaluateTypewriterAtLocalTimeV1("Resolved", undefined, 0)),
    ).toEqual({
      fullText: "Resolved",
      visibleText: "Resolved",
      visibleGraphemeCount: 8,
      totalGraphemeCount: 8,
      cursorVisible: false,
    });
  });

  it("uses empty text and hidden cursor before start", () => {
    expect(
      value(
        evaluateTypewriterAtLocalTimeV1(
          "abcd",
          reveal({ startMs: 100 }),
          99.999,
        ),
      ),
    ).toMatchObject({
      visibleText: "",
      visibleGraphemeCount: 0,
      cursorVisible: false,
    });
  });

  it("reveals ASCII graphemes using floor and clamps at full text", () => {
    const config = reveal();
    expect(
      [0, 499.999, 500, 1_000, 5_000].map(
        (time) =>
          value(evaluateTypewriterAtLocalTimeV1("abcd", config, time))
            .visibleText,
      ),
    ).toEqual(["", "", "a", "ab", "abcd"]);
  });

  it("uses fractional elapsed time without rounding the reveal count", () => {
    const state = value(
      evaluateTypewriterAtLocalTimeV1(
        "abcd",
        reveal({ charactersPerSecond: 10 }),
        250,
      ),
    );
    expect(state).toMatchObject({
      visibleText: "ab",
      visibleGraphemeCount: 2,
      totalGraphemeCount: 4,
    });
  });

  it("reveals whole Unicode graphemes without partial sequences", () => {
    const text = "🙂e\u0301👩‍💻";
    const state = value(
      evaluateTypewriterAtLocalTimeV1(
        text,
        reveal({ charactersPerSecond: 2 }),
        1_000,
      ),
    );
    expect(state.visibleText).toBe("🙂e\u0301");
    expect(state.visibleGraphemeCount).toBe(2);
    expect(state.totalGraphemeCount).toBe(3);
  });

  it("supports empty resolved text without inventing content", () => {
    expect(
      value(
        evaluateTypewriterAtLocalTimeV1(
          "",
          reveal({ cursor: { enabled: true, blinkIntervalMs: 100 } }),
          0,
        ),
      ),
    ).toEqual({
      fullText: "",
      visibleText: "",
      visibleGraphemeCount: 0,
      totalGraphemeCount: 0,
      cursorVisible: true,
    });
  });

  it("uses only supplied scene-local time for a nonzero conceptual scene start", () => {
    const state = value(
      evaluateTypewriterAtLocalTimeV1(
        "local",
        reveal({ startMs: 700, charactersPerSecond: 20 }),
        750,
      ),
    );
    expect(state.visibleText).toBe("l");
  });

  it("does not shift typewriter start relative to activeRange start", () => {
    expect(
      evaluateLocalLayerVisibilityV1(true, { startMs: 500, endMs: 1_000 }, 700),
    ).toMatchObject({ ok: true, value: { renderActive: true } });
    expect(
      value(
        evaluateTypewriterAtLocalTimeV1("abc", reveal({ startMs: 700 }), 700),
      ).visibleText,
    ).toBe("");
  });
});

describe("Task 5 cursor", () => {
  const enabled = reveal({
    charactersPerSecond: 1_000,
    startMs: 100,
    cursor: { enabled: true, blinkIntervalMs: 100 },
  });

  it("is hidden before start and visible at exact start", () => {
    expect(
      value(evaluateTypewriterAtLocalTimeV1("a", enabled, 99.9)).cursorVisible,
    ).toBe(false);
    expect(
      value(evaluateTypewriterAtLocalTimeV1("a", enabled, 100)).cursorVisible,
    ).toBe(true);
  });

  it("uses canonical blink phases and continues after full reveal", () => {
    expect(
      [199.999, 200, 300, 400].map(
        (time) =>
          value(evaluateTypewriterAtLocalTimeV1("a", enabled, time))
            .cursorVisible,
      ),
    ).toEqual([true, false, true, false]);
  });

  it("remains hidden when disabled", () => {
    const disabled = reveal({
      charactersPerSecond: 1_000,
      cursor: { enabled: false },
    });
    expect(
      [0, 1, 10_000].map(
        (time) =>
          value(evaluateTypewriterAtLocalTimeV1("a", disabled, time))
            .cursorVisible,
      ),
    ).toEqual([false, false, false]);
  });

  it("does not append a cursor glyph to visibleText", () => {
    const state = value(evaluateTypewriterAtLocalTimeV1("abc", enabled, 100));
    expect(state.visibleText).toBe("");
  });
});

describe("Task 5 typewriter purity", () => {
  it("does not mutate resolved text/config and is deterministic", () => {
    const text = "A🙂";
    const config = Object.freeze({
      ...reveal(),
      cursor: Object.freeze({ enabled: false as const }),
    });
    const first = evaluateTypewriterAtLocalTimeV1(text, config, 500);
    const second = evaluateTypewriterAtLocalTimeV1(text, config, 500);
    expect(first).toEqual(second);
    expect(text).toBe("A🙂");
    expect(config).toEqual(reveal());
  });
});

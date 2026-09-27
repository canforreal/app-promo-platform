import type { AnimationTrackV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import type { LocalAnimationBaseStateV1 } from "../src/animation/contracts.js";
import { evaluateLayerAnimationsAtLocalTimeV1 } from "../src/animation/evaluate-layer.js";
import { evaluateAnimationTrackAtLocalTimeV1 } from "../src/animation/evaluate-track.js";

const base: LocalAnimationBaseStateV1 = {
  x: 0,
  y: 0,
  scaleX: 1,
  scaleY: 1,
  rotationDeg: 0,
  opacity: 1,
};
const validTrack: AnimationTrackV1 = {
  property: "x",
  keyframes: [
    { timeMs: 0, value: 0, easing: "linear" },
    { timeMs: 100, value: 100, easing: "linear" },
  ],
};

function expectInvariant(
  result:
    | ReturnType<typeof evaluateLayerAnimationsAtLocalTimeV1>
    | ReturnType<typeof evaluateAnimationTrackAtLocalTimeV1>,
) {
  expect(result.ok).toBe(false);
  if (!result.ok)
    expect(result.errors[0]?.code).toBe("engine_invariant_violation");
}

describe("Task 4 invariant failures", () => {
  it("rejects duplicate property tracks without merging", () => {
    expectInvariant(
      evaluateLayerAnimationsAtLocalTimeV1(base, [validTrack, validTrack], 0),
    );
  });

  it("rejects unordered and duplicate keyframe times without repair", () => {
    for (const times of [
      [100, 0],
      [100, 100],
    ]) {
      const invalid = {
        property: "x",
        keyframes: times.map((timeMs) => ({
          timeMs,
          value: timeMs,
          easing: "linear",
        })),
      } as AnimationTrackV1;
      expectInvariant(evaluateAnimationTrackAtLocalTimeV1(invalid, 0, 50));
    }
  });

  it("rejects an empty track instead of using base", () => {
    expectInvariant(
      evaluateAnimationTrackAtLocalTimeV1(
        { property: "x", keyframes: [] } as unknown as AnimationTrackV1,
        0,
        0,
      ),
    );
  });

  it("rejects unknown easing without a linear fallback", () => {
    const invalid = {
      property: "x",
      keyframes: [{ timeMs: 0, value: 0, easing: "spring" }],
    } as unknown as AnimationTrackV1;
    expectInvariant(evaluateAnimationTrackAtLocalTimeV1(invalid, 0, 0));
  });

  it("rejects non-finite and negative local time as internal misuse", () => {
    for (const time of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expectInvariant(
        evaluateLayerAnimationsAtLocalTimeV1(base, [validTrack], time),
      );
    }
  });

  it("fails invalid opacity, blur, scale, and non-finite values without clamping", () => {
    const cases = [
      { property: "opacity", value: 1.1 },
      { property: "blur", value: 501 },
      { property: "scaleX", value: 0 },
      { property: "x", value: Number.NaN },
    ] as const;
    for (const entry of cases) {
      const invalid = {
        property: entry.property,
        keyframes: [{ timeMs: 0, value: entry.value, easing: "linear" }],
      } as AnimationTrackV1;
      expectInvariant(
        evaluateAnimationTrackAtLocalTimeV1(
          invalid,
          entry.property === "scaleX" ? 1 : 0,
          0,
        ),
      );
    }
  });
});

describe("Task 4 purity", () => {
  it("does not mutate inputs and is deterministic", () => {
    const frozenBase = Object.freeze({ ...base });
    const frozenTrack = Object.freeze({
      ...validTrack,
      keyframes: Object.freeze(
        validTrack.keyframes.map((keyframe) => Object.freeze({ ...keyframe })),
      ),
    }) as AnimationTrackV1;
    const first = evaluateLayerAnimationsAtLocalTimeV1(
      frozenBase,
      [frozenTrack],
      25.5,
    );
    const second = evaluateLayerAnimationsAtLocalTimeV1(
      frozenBase,
      [frozenTrack],
      25.5,
    );
    expect(first).toEqual(second);
    expect(first).toMatchObject({ ok: true, value: { x: 25.5 } });
    expect(frozenBase).toEqual(base);
    expect(frozenTrack).toEqual(validTrack);
  });
});

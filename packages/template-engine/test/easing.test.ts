import type { EasingV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { evaluateEasingV1 } from "../src/animation/easing.js";

const points = [0, 0.25, 0.5, 0.75, 1] as const;
const expected: Record<EasingV1, readonly number[]> = {
  linear: [0, 0.25, 0.5, 0.75, 1],
  easeIn: [0, 0.0625, 0.25, 0.5625, 1],
  easeOut: [0, 0.4375, 0.75, 0.9375, 1],
  easeInOut: [0, 0.125, 0.5, 0.875, 1],
};

describe("Task 4 canonical easing", () => {
  for (const easing of Object.keys(expected) as EasingV1[]) {
    it(`evaluates ${easing} at canonical points`, () => {
      const values = points.map((point) => evaluateEasingV1(easing, point));
      expect(values).toEqual(
        expected[easing].map((value) => ({ ok: true, value })),
      );
    });
  }

  it("is bounded and non-decreasing at canonical sample points", () => {
    for (const easing of Object.keys(expected) as EasingV1[]) {
      const values = points.map((point) => {
        const result = evaluateEasingV1(easing, point);
        if (!result.ok) throw new Error("Easing fixture failed");
        return result.value;
      });
      expect(values.every((value) => value >= 0 && value <= 1)).toBe(true);
      expect(
        values.every(
          (value, index) => index === 0 || value >= values[index - 1]!,
        ),
      ).toBe(true);
    }
  });

  it("rejects progress outside the normalized finite domain", () => {
    for (const progress of [-0.1, 1.1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const result = evaluateEasingV1("linear", progress);
      expect(result.ok).toBe(false);
      if (!result.ok)
        expect(result.errors[0]?.code).toBe("engine_invariant_violation");
    }
  });
});

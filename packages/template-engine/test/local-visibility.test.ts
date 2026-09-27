import type { ActiveRangeV1, GroupLayerV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { evaluateActiveRangeAtLocalTimeV1 } from "../src/visibility/active-range.js";
import { evaluateLocalLayerVisibilityV1 } from "../src/visibility/local-visibility.js";

const range: ActiveRangeV1 = { startMs: 100, endMs: 200 };

describe("Task 5 active-range evaluation", () => {
  it("treats an absent activeRange as active", () => {
    expect(evaluateActiveRangeAtLocalTimeV1(undefined, 123.456)).toEqual({
      ok: true,
      value: true,
    });
  });

  it("uses inclusive boundaries without rounding fractional local time", () => {
    const samples = [99.999, 100, 150.5, 200, 200.001];
    expect(
      samples.map((localTimeMs) => {
        const result = evaluateActiveRangeAtLocalTimeV1(range, localTimeMs);
        return result.ok ? result.value : null;
      }),
    ).toEqual([false, true, true, true, false]);
  });
});

describe("Task 5 local visibility gate", () => {
  it.each([
    [true, 150, true, true, true],
    [true, 50, false, true, false],
    [false, 150, true, false, false],
    [false, 50, false, false, false],
  ] as const)(
    "combines visible=%s and localTimeMs=%s",
    (baseVisible, localTimeMs, active, visible, renderActive) => {
      expect(
        evaluateLocalLayerVisibilityV1(baseVisible, range, localTimeMs),
      ).toEqual({
        ok: true,
        value: { active, visible, renderActive },
      });
    },
  );

  it("evaluates a GroupLayer's local gate without traversing children", () => {
    const group = {
      id: "group",
      type: "group",
      transform: { x: 0, y: 0, width: 100, height: 100 },
      visible: true,
      activeRange: { startMs: 100, endMs: 200 },
      childLayerIds: ["child"],
      animations: [],
    } as GroupLayerV1;
    expect(
      evaluateLocalLayerVisibilityV1(group.visible, group.activeRange, 200),
    ).toEqual({
      ok: true,
      value: { active: true, visible: true, renderActive: true },
    });
    expect(
      evaluateLocalLayerVisibilityV1(group.visible, group.activeRange, 200.001),
    ).toEqual({
      ok: true,
      value: { active: false, visible: true, renderActive: false },
    });
    expect(
      evaluateLocalLayerVisibilityV1(false, group.activeRange, 150),
    ).toEqual({
      ok: true,
      value: { active: true, visible: false, renderActive: false },
    });
  });

  it("does not mutate the visibility inputs and is deterministic", () => {
    const frozenRange = Object.freeze({ ...range });
    const first = evaluateLocalLayerVisibilityV1(true, frozenRange, 125.25);
    const second = evaluateLocalLayerVisibilityV1(true, frozenRange, 125.25);
    expect(first).toEqual(second);
    expect(frozenRange).toEqual(range);
  });
});

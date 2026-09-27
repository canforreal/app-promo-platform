import type { EasingV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { resolveTimelineAtTimeV1 } from "../src/timeline/resolve-at-time.js";
import {
  fullOverlapTimeline,
  oneSceneTimeline,
  threeSceneTimeline,
  touchingTransitionTimeline,
  twoSceneTimeline,
} from "./per-time-fixtures.js";

function unwrap(result: ReturnType<typeof resolveTimelineAtTimeV1>) {
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "Resolve failed");
  return result.value;
}

describe("Task 7 logical time validation", () => {
  it.each([
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    -0.001,
    1800.001,
  ])("rejects invalid logical time %s", (timeMs) => {
    const result = resolveTimelineAtTimeV1(twoSceneTimeline(), timeMs);
    expect(result).toEqual({
      ok: false,
      errors: [
        expect.objectContaining({ code: "invalid_time", path: ["timeMs"] }),
      ],
    });
  });

  it("preserves valid fractional global and scene-local time", () => {
    const value = unwrap(
      resolveTimelineAtTimeV1(oneSceneTimeline(), 16.6666667),
    );
    expect(value.timeMs).toBe(16.6666667);
    expect(value.activeScenes[0]?.localTimeMs).toBe(16.6666667);
  });
});

describe("Task 7 one-scene timeline", () => {
  it.each([
    [0, 0],
    [500, 500],
    [500.25, 500.25],
    [1000, 1000],
  ])("resolves time %s with local time %s", (timeMs, localTimeMs) => {
    expect(unwrap(resolveTimelineAtTimeV1(oneSceneTimeline(), timeMs))).toEqual(
      {
        timeMs,
        totalDurationMs: 1000,
        activeScenes: [
          {
            sceneId: "only-scene",
            sceneIndex: 0,
            globalStartMs: 0,
            durationMs: 1000,
            localTimeMs,
          },
        ],
        transition: null,
      },
    );
  });
});

describe("Task 7 two-scene transition boundaries", () => {
  it("has only the from scene before transition", () => {
    expect(
      unwrap(resolveTimelineAtTimeV1(twoSceneTimeline(), 799.5)),
    ).toMatchObject({
      activeScenes: [{ sceneId: "z-from", localTimeMs: 799.5 }],
      transition: null,
    });
  });

  it("activates from then to at exact start with progress zero", () => {
    const value = unwrap(resolveTimelineAtTimeV1(twoSceneTimeline(), 800));
    expect(value.activeScenes.map((scene) => scene.sceneId)).toEqual([
      "z-from",
      "a-to",
    ]);
    expect(value.activeScenes.map((scene) => scene.localTimeMs)).toEqual([
      800, 0,
    ]);
    expect(value.transition).toEqual({
      type: "fade",
      fromSceneId: "z-from",
      toSceneId: "a-to",
      rawProgress: 0,
      easedProgress: 0,
    });
  });

  it.each([
    "linear",
    "easeIn",
    "easeOut",
    "easeInOut",
  ] satisfies readonly EasingV1[])(
    "resolves %s easing to zero at exact transition start",
    (easing) => {
      expect(
        unwrap(resolveTimelineAtTimeV1(twoSceneTimeline(easing), 800))
          .transition,
      ).toMatchObject({ rawProgress: 0, easedProgress: 0 });
    },
  );

  it.each([
    ["linear", 0.5],
    ["easeIn", 0.25],
    ["easeOut", 0.75],
    ["easeInOut", 0.5],
  ] satisfies ReadonlyArray<readonly [EasingV1, number]>)(
    "reuses %s easing for middle progress",
    (easing, expected) => {
      const value = unwrap(
        resolveTimelineAtTimeV1(twoSceneTimeline(easing), 900),
      );
      expect(value.activeScenes.map((scene) => scene.localTimeMs)).toEqual([
        900, 100,
      ]);
      expect(value.transition).toMatchObject({
        rawProgress: 0.5,
        easedProgress: expected,
      });
    },
  );

  it("excludes transition at exact end and keeps destination only", () => {
    expect(
      unwrap(resolveTimelineAtTimeV1(twoSceneTimeline(), 1000)),
    ).toMatchObject({
      activeScenes: [{ sceneId: "a-to", localTimeMs: 200 }],
      transition: null,
    });
  });

  it("resolves just before and at the final endpoint", () => {
    expect(
      unwrap(resolveTimelineAtTimeV1(twoSceneTimeline(), 1799.5)),
    ).toMatchObject({
      activeScenes: [{ sceneId: "a-to", localTimeMs: 999.5 }],
      transition: null,
    });
    expect(
      unwrap(resolveTimelineAtTimeV1(twoSceneTimeline(), 1800)),
    ).toMatchObject({
      activeScenes: [{ sceneId: "a-to", localTimeMs: 1000 }],
      transition: null,
    });
  });

  it("resolves a full-overlap transition at initial time", () => {
    const value = unwrap(resolveTimelineAtTimeV1(fullOverlapTimeline(), 0));
    expect(value.activeScenes.map((scene) => scene.sceneId)).toEqual([
      "first",
      "second",
    ]);
    expect(value.transition?.rawProgress).toBe(0);
  });
});

describe("Task 7 multi-scene timeline", () => {
  it.each([
    [100, ["scene-z"]],
    [800, ["scene-z", "scene-a"]],
    [1000, ["scene-a"]],
    [2500, ["scene-a", "scene-m"]],
    [2800, ["scene-m"]],
    [4000, ["scene-m"]],
  ] as const)("resolves %s to the canonical scene set", (timeMs, ids) => {
    const value = unwrap(resolveTimelineAtTimeV1(threeSceneTimeline(), timeMs));
    expect(value.activeScenes.map((scene) => scene.sceneId)).toEqual(ids);
    expect(value.activeScenes.length).toBeLessThanOrEqual(2);
  });

  it("uses only the outgoing pair at a touching transition boundary", () => {
    const value = unwrap(
      resolveTimelineAtTimeV1(touchingTransitionTimeline(), 1000),
    );
    expect(value.activeScenes.map((scene) => scene.sceneId)).toEqual([
      "middle",
      "next",
    ]);
    expect(value.transition).toMatchObject({
      type: "slide",
      fromSceneId: "middle",
      toSceneId: "next",
      rawProgress: 0,
    });
  });

  it("is deterministic and does not mutate compiled metadata", () => {
    const compiled = threeSceneTimeline();
    const before = JSON.stringify(compiled);
    const first = resolveTimelineAtTimeV1(compiled, 2650.25);
    const second = resolveTimelineAtTimeV1(compiled, 2650.25);
    expect(first).toEqual(second);
    expect(JSON.stringify(compiled)).toBe(before);
  });
});

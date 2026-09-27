import { describe, expect, it } from "vitest";

import {
  TimelineValidationError,
  calculateSceneGlobalStartsMs,
  calculateTemplateTotalDurationMs,
  sceneTransitionV1Schema,
  transitionCollectionV1Schema,
  validateTransitionContextV1,
} from "../src/index.ts";

const scenes = [
  { id: "intro", durationMs: 1_000 },
  { id: "feature", durationMs: 2_000 },
  { id: "outro", durationMs: 1_500 },
] as const;

function transition(
  fromSceneId = "intro",
  toSceneId = "feature",
  durationMs = 250,
) {
  return {
    fromSceneId,
    toSceneId,
    type: "fade" as const,
    durationMs,
    easing: "linear" as const,
  };
}

describe("SceneTransitionV1 structure", () => {
  it.each(["fade", "slide", "wipe", "zoom", "blur", "push"])(
    "accepts transition type %s",
    (type) => {
      expect(
        sceneTransitionV1Schema.safeParse({ ...transition(), type }).success,
      ).toBe(true);
    },
  );

  it.each(["linear", "easeIn", "easeOut", "easeInOut"])(
    "reuses easing %s",
    (easing) => {
      expect(
        sceneTransitionV1Schema.safeParse({ ...transition(), easing }).success,
      ).toBe(true);
    },
  );

  it("rejects custom types/easing and non-positive or fractional durations", () => {
    expect(
      sceneTransitionV1Schema.safeParse({ ...transition(), type: "spin" })
        .success,
    ).toBe(false);
    expect(
      sceneTransitionV1Schema.safeParse({ ...transition(), easing: "spring" })
        .success,
    ).toBe(false);
    for (const durationMs of [0, -1, 1.5, Number.POSITIVE_INFINITY]) {
      expect(
        sceneTransitionV1Schema.safeParse({ ...transition(), durationMs })
          .success,
      ).toBe(false);
    }
  });

  it("is strict, rejects duplicate pairs, and preserves order", () => {
    expect(
      sceneTransitionV1Schema.safeParse({ ...transition(), direction: "left" })
        .success,
    ).toBe(false);
    expect(
      transitionCollectionV1Schema.safeParse([transition(), transition()])
        .success,
    ).toBe(false);
    const ordered = [
      transition("feature", "outro"),
      transition("intro", "feature"),
    ];
    expect(
      transitionCollectionV1Schema
        .parse(ordered)
        .map(({ fromSceneId }) => fromSceneId),
    ).toEqual(["feature", "intro"]);
  });
});

describe("transition context and timeline helpers", () => {
  it("accepts adjacent transitions and rejects self, backward, skipped, and unknown pairs", () => {
    expect(validateTransitionContextV1(scenes, [transition()]).valid).toBe(
      true,
    );
    for (const invalid of [
      transition("intro", "intro"),
      transition("feature", "intro"),
      transition("intro", "outro"),
    ]) {
      expect(validateTransitionContextV1(scenes, [invalid])).toMatchObject({
        valid: false,
        errors: [expect.objectContaining({ code: "transition_not_adjacent" })],
      });
    }
    expect(
      validateTransitionContextV1(scenes, [transition("missing", "intro")]),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "transition_scene_not_found" })],
    });
  });

  it("rejects durations longer than either adjacent scene", () => {
    expect(
      validateTransitionContextV1(scenes, [
        transition("intro", "feature", 1_001),
      ]),
    ).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({ code: "transition_duration_invalid" }),
      ],
    });
    expect(
      validateTransitionContextV1(scenes, [
        transition("feature", "outro", 1_501),
      ]),
    ).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({ code: "transition_duration_invalid" }),
      ],
    });
  });

  it("rejects ambiguous overlap across a middle scene", () => {
    const shortMiddle = [
      { id: "intro", durationMs: 1_000 },
      { id: "feature", durationMs: 500 },
      { id: "outro", durationMs: 1_000 },
    ];
    expect(
      validateTransitionContextV1(shortMiddle, [
        transition("intro", "feature", 300),
        transition("feature", "outro", 300),
      ]),
    ).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({ code: "transition_duration_invalid" }),
      ],
    });
  });

  it("computes exact overlap totals for one, two, and three scenes", () => {
    expect(calculateTemplateTotalDurationMs([scenes[0]], [])).toBe(1_000);
    expect(calculateTemplateTotalDurationMs(scenes.slice(0, 2), [])).toBe(
      3_000,
    );
    expect(
      calculateTemplateTotalDurationMs(scenes.slice(0, 2), [transition()]),
    ).toBe(2_750);
    expect(
      calculateTemplateTotalDurationMs(scenes, [
        transition("intro", "feature", 250),
        transition("feature", "outro", 500),
      ]),
    ).toBe(3_750);
  });

  it("computes global starts without mutation or reordering", () => {
    const transitions = [
      transition("feature", "outro", 500),
      transition("intro", "feature", 250),
    ];
    const before = JSON.stringify({ scenes, transitions });
    expect(calculateSceneGlobalStartsMs(scenes, transitions)).toEqual([
      0, 750, 2_250,
    ]);
    expect(JSON.stringify({ scenes, transitions })).toBe(before);
    expect(transitions.map(({ fromSceneId }) => fromSceneId)).toEqual([
      "feature",
      "intro",
    ]);
  });

  it("does not auto-fix invalid timelines", () => {
    expect(() =>
      calculateTemplateTotalDurationMs(scenes, [transition("intro", "outro")]),
    ).toThrow(TimelineValidationError);
  });
});

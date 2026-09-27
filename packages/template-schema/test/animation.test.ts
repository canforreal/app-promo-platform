import { describe, expect, it } from "vitest";

import {
  TEMPLATE_SCHEMA_LIMITS,
  animatablePropertyV1Schema,
  animationCollectionV1Schema,
  animationTrackV1Schema,
  blurAmountV1Schema,
  easingV1Schema,
  keyframeV1Schema,
  validateAnimationCollectionV1,
} from "../src/index.ts";

function keyframe(timeMs: number, value: number, easing = "linear") {
  return { timeMs, value, easing };
}

function track(property: string, values: readonly number[] = [0, 1]) {
  return {
    property,
    keyframes: values.map((value, index) => keyframe(index * 100, value)),
  };
}

describe("animation primitives", () => {
  it("accepts exactly the four canonical easing values", () => {
    for (const easing of ["linear", "easeIn", "easeOut", "easeInOut"]) {
      expect(easingV1Schema.parse(easing)).toBe(easing);
    }
    for (const easing of [
      "bounce",
      "spring",
      "cubic-bezier(0,0,1,1)",
      { type: "spring" },
    ]) {
      expect(easingV1Schema.safeParse(easing).success).toBe(false);
    }
  });

  it("accepts exactly the seven animatable properties", () => {
    for (const property of [
      "x",
      "y",
      "scaleX",
      "scaleY",
      "rotationDeg",
      "opacity",
      "blur",
    ]) {
      expect(animatablePropertyV1Schema.parse(property)).toBe(property);
    }
    for (const property of ["width", "height", "zIndex", "color", "custom"]) {
      expect(animatablePropertyV1Schema.safeParse(property).success).toBe(
        false,
      );
      expect(animationTrackV1Schema.safeParse(track(property)).success).toBe(
        false,
      );
    }
  });

  it("defines BlurAmountV1 as finite [0,500]", () => {
    for (const value of [0, 250.5, 500]) {
      expect(blurAmountV1Schema.parse(value)).toBe(value);
    }
    for (const value of [-0.01, 500.01, NaN, Infinity, -Infinity, "20px"]) {
      expect(blurAmountV1Schema.safeParse(value).success).toBe(false);
    }
  });

  it("requires exact strict plain keyframe objects", () => {
    expect(keyframeV1Schema.parse(keyframe(0, -10))).toEqual(keyframe(0, -10));
    for (const candidate of [
      { timeMs: -1, value: 0, easing: "linear" },
      { timeMs: 0.5, value: 0, easing: "linear" },
      { timeMs: 0, value: NaN, easing: "linear" },
      { timeMs: 0, value: 0, easing: "linear", frame: 0 },
      new (class Keyframe {
        timeMs = 0;
        value = 0;
        easing = "linear";
      })(),
    ]) {
      expect(keyframeV1Schema.safeParse(candidate).success).toBe(false);
    }
  });
});

describe("property-specific animation tracks", () => {
  it("accepts finite negative and positive x/y coordinates", () => {
    for (const property of ["x", "y"]) {
      expect(
        animationTrackV1Schema.safeParse(track(property, [-1_000.5, 250.25]))
          .success,
      ).toBe(true);
      for (const value of [NaN, Infinity, -Infinity]) {
        expect(
          animationTrackV1Schema.safeParse(track(property, [value])).success,
        ).toBe(false);
      }
    }
  });

  it("enforces scale values in (0,100]", () => {
    for (const property of ["scaleX", "scaleY"]) {
      for (const value of [0.01, 1, 100]) {
        expect(
          animationTrackV1Schema.safeParse(track(property, [value])).success,
        ).toBe(true);
      }
      for (const value of [0, -1, 100.01, NaN, Infinity]) {
        expect(
          animationTrackV1Schema.safeParse(track(property, [value])).success,
        ).toBe(false);
      }
    }
  });

  it("accepts only finite rotation values", () => {
    expect(
      animationTrackV1Schema.safeParse(track("rotationDeg", [-720.5, 360.25]))
        .success,
    ).toBe(true);
    for (const value of [NaN, Infinity, -Infinity, "90deg"]) {
      expect(
        animationTrackV1Schema.safeParse(
          track("rotationDeg", [value as number]),
        ).success,
      ).toBe(false);
    }
    expect(validateAnimationCollectionV1([track("width")])).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({ code: "unsupported_animation_property" }),
      ],
    });
  });

  it("enforces opacity values in [0,1]", () => {
    expect(
      animationTrackV1Schema.safeParse(track("opacity", [0, 1])).success,
    ).toBe(true);
    for (const value of [-0.01, 1.01, 100, NaN, Infinity]) {
      expect(
        animationTrackV1Schema.safeParse(track("opacity", [value])).success,
      ).toBe(false);
    }
  });

  it("enforces blur values in [0,500]", () => {
    expect(
      animationTrackV1Schema.safeParse(track("blur", [0, 500])).success,
    ).toBe(true);
    for (const value of [-0.01, 500.01, NaN, Infinity, -Infinity]) {
      expect(
        animationTrackV1Schema.safeParse(track("blur", [value])).success,
      ).toBe(false);
    }
  });

  it("requires strictly ascending unique keyframe times without sorting", () => {
    const ascending = track("x", [3, 2, 1]);
    expect(animationTrackV1Schema.parse(ascending)).toEqual(ascending);

    expect(
      validateAnimationCollectionV1([
        {
          property: "x",
          keyframes: [keyframe(100, 1), keyframe(0, 2)],
        },
      ]),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "unsorted_keyframes" })],
    });
    expect(
      validateAnimationCollectionV1([
        {
          property: "x",
          keyframes: [keyframe(0, 1), keyframe(0, 2)],
        },
      ]),
    ).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "duplicate_keyframe_time" })],
    });
  });

  it("accepts 1..500 keyframes and rejects over-limit collections", () => {
    expect(animationTrackV1Schema.safeParse(track("x", [1])).success).toBe(
      true,
    );
    const maximum = Array.from(
      { length: TEMPLATE_SCHEMA_LIMITS.keyframesPerTrack },
      (_, index) => keyframe(index, index),
    );
    expect(
      animationTrackV1Schema.safeParse({ property: "x", keyframes: maximum })
        .success,
    ).toBe(true);
    expect(
      animationTrackV1Schema.safeParse({
        property: "x",
        keyframes: [...maximum, keyframe(maximum.length, maximum.length)],
      }).success,
    ).toBe(false);
  });

  it("rejects unknown track and keyframe fields", () => {
    expect(
      animationTrackV1Schema.safeParse({ ...track("x"), priority: 1 }).success,
    ).toBe(false);
    expect(
      animationTrackV1Schema.safeParse({
        property: "x",
        keyframes: [{ ...keyframe(0, 1), frameIndex: 0 }],
      }).success,
    ).toBe(false);
  });
});

describe("animation collection", () => {
  it("accepts an empty collection", () => {
    expect(animationCollectionV1Schema.parse([])).toEqual([]);
  });

  it("preserves all seven unique property tracks in declared order", () => {
    const tracks = [
      track("blur", [0]),
      track("x", [0]),
      track("opacity", [1]),
      track("y", [0]),
      track("scaleX", [1]),
      track("scaleY", [1]),
      track("rotationDeg", [0]),
    ];
    expect(animationCollectionV1Schema.parse(tracks)).toEqual(tracks);
  });

  it.each(["x", "opacity", "blur"])(
    "rejects duplicate %s tracks with a stable code",
    (property) => {
      expect(
        validateAnimationCollectionV1([
          track(property, [0]),
          track(property, [1]),
        ]),
      ).toMatchObject({
        valid: false,
        errors: [
          expect.objectContaining({ code: "duplicate_animation_property" }),
        ],
      });
    },
  );

  it("retains the generic 32-track defensive ceiling", () => {
    const overLimit = Array.from(
      { length: TEMPLATE_SCHEMA_LIMITS.animationTracksPerLayer + 1 },
      () => track("x", [0]),
    );
    expect(validateAnimationCollectionV1(overLimit)).toMatchObject({
      valid: false,
      errors: expect.arrayContaining([
        expect.objectContaining({ code: "animation_limit_exceeded" }),
      ]),
    });
  });
});

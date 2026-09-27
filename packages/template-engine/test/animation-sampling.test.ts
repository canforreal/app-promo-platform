import type {
  AnimationTrackV1,
  GroupLayerV1,
} from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import type { LocalAnimationBaseStateV1 } from "../src/animation/contracts.js";
import { evaluateLayerAnimationsAtLocalTimeV1 } from "../src/animation/evaluate-layer.js";
import { evaluateAnimationTrackAtLocalTimeV1 } from "../src/animation/evaluate-track.js";
import { resolveAspectAdjustedLayerBaseV1 } from "../src/compilation/aspect.js";
import { timelineTemplate } from "./timeline-fixtures.js";

const base: LocalAnimationBaseStateV1 = {
  x: 10,
  y: 20,
  scaleX: 1,
  scaleY: 2,
  rotationDeg: 0,
  opacity: 0.8,
};

function track(
  property: AnimationTrackV1["property"],
  keyframes: Array<{
    timeMs: number;
    value: number;
    easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
  }>,
): AnimationTrackV1 {
  return { property, keyframes } as AnimationTrackV1;
}

function sampledValue(
  result: ReturnType<typeof evaluateAnimationTrackAtLocalTimeV1>,
): number {
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "Sampling failed");
  return result.value;
}

describe("Task 4 track sampling", () => {
  const xTrack = track("x", [
    { timeMs: 100, value: 20, easing: "easeOut" },
    { timeMs: 500, value: 100, easing: "linear" },
    { timeMs: 1000, value: 200, easing: "easeIn" },
  ]);

  it("uses base before first and exact stored values at keyframes", () => {
    expect(
      sampledValue(evaluateAnimationTrackAtLocalTimeV1(xTrack, 10, 99.5)),
    ).toBe(10);
    expect(
      [100, 500, 1000].map((time) =>
        sampledValue(evaluateAnimationTrackAtLocalTimeV1(xTrack, 10, time)),
      ),
    ).toEqual([20, 100, 200]);
  });

  it("uses linear numeric interpolation and holds after the last keyframe", () => {
    const linear = track("x", [
      { timeMs: 0, value: 0, easing: "easeIn" },
      { timeMs: 1000, value: 100, easing: "linear" },
    ]);
    expect(
      sampledValue(evaluateAnimationTrackAtLocalTimeV1(linear, 50, 250)),
    ).toBe(25);
    expect(
      sampledValue(evaluateAnimationTrackAtLocalTimeV1(linear, 50, 2000)),
    ).toBe(100);
  });

  it("uses destination-keyframe easing for every segment", () => {
    const destinationOwned = track("x", [
      { timeMs: 0, value: 0, easing: "easeOut" },
      { timeMs: 100, value: 100, easing: "easeIn" },
    ]);
    expect(
      sampledValue(
        evaluateAnimationTrackAtLocalTimeV1(destinationOwned, 0, 50),
      ),
    ).toBe(25);
  });

  it("evaluates easeOut and both easeInOut branches", () => {
    const easeOut = track("x", [
      { timeMs: 0, value: 0, easing: "linear" },
      { timeMs: 100, value: 100, easing: "easeOut" },
    ]);
    const easeInOut = track("x", [
      { timeMs: 0, value: 0, easing: "linear" },
      { timeMs: 100, value: 100, easing: "easeInOut" },
    ]);
    expect(
      sampledValue(evaluateAnimationTrackAtLocalTimeV1(easeOut, 0, 50)),
    ).toBe(75);
    expect(
      sampledValue(evaluateAnimationTrackAtLocalTimeV1(easeInOut, 0, 25)),
    ).toBe(12.5);
    expect(
      sampledValue(evaluateAnimationTrackAtLocalTimeV1(easeInOut, 0, 75)),
    ).toBe(87.5);
  });

  it("implements one-keyframe base/at/after behavior", () => {
    const single = track("opacity", [
      { timeMs: 300, value: 1, easing: "easeInOut" },
    ]);
    expect(
      [299.9, 300, 301].map((time) =>
        sampledValue(evaluateAnimationTrackAtLocalTimeV1(single, 0.4, time)),
      ),
    ).toEqual([0.4, 1, 1]);
  });

  it("samples fractional local time without rounding", () => {
    const fractional = track("x", [
      { timeMs: 0, value: 0, easing: "linear" },
      { timeMs: 100, value: 100, easing: "linear" },
    ]);
    expect(
      sampledValue(
        evaluateAnimationTrackAtLocalTimeV1(fractional, 0, 16.6666667),
      ),
    ).toBeCloseTo(16.6666667, 9);
  });

  it("interpolates rotation numerically without angular wrapping", () => {
    const rotation = track("rotationDeg", [
      { timeMs: 0, value: 350, easing: "linear" },
      { timeMs: 100, value: 10, easing: "linear" },
    ]);
    expect(
      sampledValue(evaluateAnimationTrackAtLocalTimeV1(rotation, 0, 50)),
    ).toBe(180);
  });

  it("interpolates canonical scale values directly", () => {
    const scale = track("scaleX", [
      { timeMs: 0, value: 1, easing: "linear" },
      { timeMs: 100, value: 3, easing: "linear" },
    ]);
    expect(
      sampledValue(evaluateAnimationTrackAtLocalTimeV1(scale, 1, 50)),
    ).toBe(2);
  });
});

describe("Task 4 whole local animation state", () => {
  it("evaluates all seven properties and preserves an untracked base property", () => {
    const tracks = [
      track("x", [{ timeMs: 0, value: 100, easing: "linear" }]),
      track("scaleX", [{ timeMs: 0, value: 2, easing: "linear" }]),
      track("scaleY", [{ timeMs: 0, value: 3, easing: "linear" }]),
      track("rotationDeg", [{ timeMs: 0, value: 45, easing: "linear" }]),
      track("opacity", [{ timeMs: 0, value: 0, easing: "linear" }]),
      track("blur", [{ timeMs: 0, value: 500, easing: "linear" }]),
    ];
    expect(evaluateLayerAnimationsAtLocalTimeV1(base, tracks, 0)).toEqual({
      ok: true,
      value: {
        x: 100,
        y: 20,
        scaleX: 2,
        scaleY: 3,
        rotationDeg: 45,
        opacity: 0,
        blur: 500,
      },
    });
  });

  it("uses blur base zero with no track and before a blur track", () => {
    expect(evaluateLayerAnimationsAtLocalTimeV1(base, [], 0)).toMatchObject({
      ok: true,
      value: { blur: 0 },
    });
    expect(
      evaluateLayerAnimationsAtLocalTimeV1(
        base,
        [track("blur", [{ timeMs: 10, value: 20, easing: "linear" }])],
        9.5,
      ),
    ).toMatchObject({ ok: true, value: { blur: 0 } });
  });

  it("samples group-local blur without child propagation", () => {
    const group = {
      id: "group",
      type: "group",
      transform: {
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        scaleX: 1,
        scaleY: 1,
        rotationDeg: 0,
        anchorX: 0.5,
        anchorY: 0.5,
      },
      visible: true,
      locked: false,
      zIndex: 0,
      opacity: 1,
      childLayerIds: ["child"],
      animations: [
        track("blur", [
          { timeMs: 0, value: 10, easing: "linear" },
          { timeMs: 100, value: 30, easing: "linear" },
        ]),
      ],
    } as GroupLayerV1;
    const result = evaluateLayerAnimationsAtLocalTimeV1(
      base,
      group.animations,
      50,
    );
    expect(result).toMatchObject({ ok: true, value: { blur: 20 } });
    if (result.ok)
      expect(Object.keys(result.value).sort()).toEqual([
        "blur",
        "opacity",
        "rotationDeg",
        "scaleX",
        "scaleY",
        "x",
        "y",
      ]);
  });

  it("samples animation over the Task 3 aspect-adjusted base", () => {
    const template = timelineTemplate();
    const layer = template.scenes[0]?.layers[0];
    const override =
      template.aspectVariants[0]?.layerOverrides["headline-layer"];
    if (layer === undefined || override === undefined)
      throw new Error("Aspect fixture failed");
    const adjusted = resolveAspectAdjustedLayerBaseV1(layer, override);
    if (!adjusted.ok) throw new Error("Aspect resolution failed");
    const adjustedBase = { ...base, x: adjusted.value.transform.x };
    const animation = track("x", [
      { timeMs: 100, value: 300, easing: "linear" },
      { timeMs: 200, value: 500, easing: "linear" },
    ]);
    expect(
      [50, 100, 150].map((time) => {
        const result = evaluateLayerAnimationsAtLocalTimeV1(
          adjustedBase,
          [animation],
          time,
        );
        return result.ok ? result.value.x : null;
      }),
    ).toEqual([100, 300, 400]);
  });

  it("does not rescale keyframes for a selected scene duration", () => {
    const animation = track("x", [
      { timeMs: 0, value: 0, easing: "linear" },
      { timeMs: 1000, value: 100, easing: "linear" },
    ]);
    expect(
      evaluateLayerAnimationsAtLocalTimeV1(base, [animation], 500),
    ).toMatchObject({ ok: true, value: { x: 50 } });
  });
});

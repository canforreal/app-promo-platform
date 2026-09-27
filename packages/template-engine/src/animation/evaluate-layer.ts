import type {
  AnimatablePropertyV1,
  AnimationTrackV1,
} from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";
import type {
  EvaluatedLocalAnimationStateV1,
  LocalAnimationBaseStateV1,
} from "./contracts.js";
import { evaluateAnimationTrackAtLocalTimeV1 } from "./evaluate-track.js";

const ANIMATABLE_PROPERTIES = new Set<string>([
  "x",
  "y",
  "scaleX",
  "scaleY",
  "rotationDeg",
  "opacity",
  "blur",
]);

function isValidBaseState(base: LocalAnimationBaseStateV1): boolean {
  return (
    Number.isFinite(base.x) &&
    Number.isFinite(base.y) &&
    Number.isFinite(base.scaleX) &&
    base.scaleX > 0 &&
    base.scaleX <= 100 &&
    Number.isFinite(base.scaleY) &&
    base.scaleY > 0 &&
    base.scaleY <= 100 &&
    Number.isFinite(base.rotationDeg) &&
    Number.isFinite(base.opacity) &&
    base.opacity >= 0 &&
    base.opacity <= 1
  );
}

export function evaluateLayerAnimationsAtLocalTimeV1(
  base: LocalAnimationBaseStateV1,
  tracks: readonly AnimationTrackV1[],
  localTimeMs: number,
): TemplateEngineResult<EvaluatedLocalAnimationStateV1> {
  if (!isValidBaseState(base)) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          null,
          "Local animation base state invariant failed",
        ),
      ],
    };
  }
  if (!Number.isFinite(localTimeMs) || localTimeMs < 0) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          null,
          "Animation local time invariant failed",
        ),
      ],
    };
  }

  const seen = new Set<AnimatablePropertyV1>();
  for (const [index, track] of tracks.entries()) {
    if (!ANIMATABLE_PROPERTIES.has(track.property)) {
      return {
        ok: false,
        errors: [
          runtimeError(
            "engine_invariant_violation",
            ["animations", index, "property"],
            "Unknown animation property invariant failed",
          ),
        ],
      };
    }
    if (seen.has(track.property)) {
      return {
        ok: false,
        errors: [
          runtimeError(
            "engine_invariant_violation",
            ["animations", index, "property"],
            "Duplicate animation property invariant failed",
          ),
        ],
      };
    }
    seen.add(track.property);
  }

  const state: EvaluatedLocalAnimationStateV1 = { ...base, blur: 0 };
  for (const [index, track] of tracks.entries()) {
    const baseValue = track.property === "blur" ? 0 : state[track.property];
    const evaluated = evaluateAnimationTrackAtLocalTimeV1(
      track,
      baseValue,
      localTimeMs,
      ["animations", index],
    );
    if (!evaluated.ok) return evaluated;
    (state as Record<AnimatablePropertyV1, number>)[track.property] =
      evaluated.value;
  }
  return { ok: true, value: state };
}

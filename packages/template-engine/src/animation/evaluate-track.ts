import type {
  AnimatablePropertyV1,
  AnimationTrackV1,
  EasingV1,
} from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";
import { evaluateEasingV1 } from "./easing.js";

type ErrorPath = Array<string | number>;

const EASINGS = new Set<string>(["linear", "easeIn", "easeOut", "easeInOut"]);
const ANIMATABLE_PROPERTIES = new Set<string>([
  "x",
  "y",
  "scaleX",
  "scaleY",
  "rotationDeg",
  "opacity",
  "blur",
]);

function invariant(
  path: ErrorPath,
  message: string,
): TemplateEngineResult<never> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", path, message)],
  };
}

function isCanonicalValue(
  property: AnimatablePropertyV1,
  value: number,
): boolean {
  if (!Number.isFinite(value)) return false;
  if (property === "scaleX" || property === "scaleY") {
    return value > 0 && value <= 100;
  }
  if (property === "opacity") return value >= 0 && value <= 1;
  if (property === "blur") return value >= 0 && value <= 500;
  return true;
}

export function evaluateAnimationTrackAtLocalTimeV1(
  track: AnimationTrackV1,
  baseValue: number,
  localTimeMs: number,
  path: ErrorPath = ["animations"],
): TemplateEngineResult<number> {
  if (!ANIMATABLE_PROPERTIES.has(track.property)) {
    return invariant(
      [...path, "property"],
      "Unknown animation property invariant failed",
    );
  }
  if (!Number.isFinite(localTimeMs) || localTimeMs < 0) {
    return invariant(path, "Animation local time invariant failed");
  }
  if (!isCanonicalValue(track.property, baseValue)) {
    return invariant(path, "Animation base value invariant failed");
  }
  if (track.keyframes.length === 0) {
    return invariant(
      [...path, "keyframes"],
      "Animation track must not be empty",
    );
  }

  for (const [index, keyframe] of track.keyframes.entries()) {
    if (
      !Number.isSafeInteger(keyframe.timeMs) ||
      keyframe.timeMs < 0 ||
      !isCanonicalValue(track.property, keyframe.value) ||
      !EASINGS.has(keyframe.easing)
    ) {
      return invariant(
        [...path, "keyframes", index],
        "Animation keyframe invariant failed",
      );
    }
    const previous = track.keyframes[index - 1];
    if (previous !== undefined && keyframe.timeMs <= previous.timeMs) {
      return invariant(
        [...path, "keyframes", index, "timeMs"],
        "Animation keyframes must remain strictly ascending",
      );
    }
  }

  const first = track.keyframes[0];
  const last = track.keyframes.at(-1);
  if (first === undefined || last === undefined) {
    return invariant(
      [...path, "keyframes"],
      "Animation track invariant failed",
    );
  }
  if (localTimeMs < first.timeMs) return { ok: true, value: baseValue };

  for (const [index, keyframe] of track.keyframes.entries()) {
    if (localTimeMs === keyframe.timeMs) {
      return { ok: true, value: keyframe.value };
    }
    const destination = track.keyframes[index + 1];
    if (
      destination !== undefined &&
      localTimeMs > keyframe.timeMs &&
      localTimeMs < destination.timeMs
    ) {
      const rawProgress =
        (localTimeMs - keyframe.timeMs) /
        (destination.timeMs - keyframe.timeMs);
      const eased = evaluateEasingV1(
        destination.easing as EasingV1,
        rawProgress,
      );
      if (!eased.ok) {
        return invariant(
          [...path, "keyframes", index + 1, "easing"],
          eased.errors[0]?.message ?? "Animation easing invariant failed",
        );
      }
      const value =
        keyframe.value + (destination.value - keyframe.value) * eased.value;
      if (!isCanonicalValue(track.property, value)) {
        return invariant(path, "Evaluated animation value invariant failed");
      }
      return { ok: true, value };
    }
  }

  return { ok: true, value: last.value };
}

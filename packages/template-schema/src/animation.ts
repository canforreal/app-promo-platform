import { z } from "zod";

import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { isPlainJsonRecord } from "./json.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationCode,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

const finiteNumberSchema = z.number().finite();

export const blurAmountV1Schema = finiteNumberSchema.min(0).max(500);
export const easingV1Schema = z.enum([
  "linear",
  "easeIn",
  "easeOut",
  "easeInOut",
]);
export const animatablePropertyV1Schema = z.enum([
  "x",
  "y",
  "scaleX",
  "scaleY",
  "rotationDeg",
  "opacity",
  "blur",
]);

const keyframeV1ObjectSchema = z.strictObject({
  timeMs: z.int().min(0),
  value: finiteNumberSchema,
  easing: easingV1Schema,
});

export const keyframeV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Keyframe must be a plain JSON object",
  })
  .pipe(keyframeV1ObjectSchema);

function createPropertyKeyframesV1Schema(valueSchema: z.ZodType<number>) {
  const propertyKeyframeSchema = z
    .custom<Record<string, unknown>>(isPlainJsonRecord, {
      message: "Keyframe must be a plain JSON object",
    })
    .pipe(
      z.strictObject({
        timeMs: z.int().min(0),
        value: valueSchema,
        easing: easingV1Schema,
      }),
    );

  return z
    .array(propertyKeyframeSchema)
    .min(1)
    .max(TEMPLATE_SCHEMA_LIMITS.keyframesPerTrack)
    .superRefine((keyframes, context) => {
      for (let index = 1; index < keyframes.length; index += 1) {
        const previous = keyframes[index - 1];
        const current = keyframes[index];
        if (previous === undefined || current === undefined) {
          continue;
        }
        if (current.timeMs === previous.timeMs) {
          context.addIssue({
            code: "custom",
            path: [index, "timeMs"],
            message: `Duplicate keyframe time; first adjacent occurrence at index ${index - 1}`,
          });
        } else if (current.timeMs < previous.timeMs) {
          context.addIssue({
            code: "custom",
            path: [index, "timeMs"],
            message:
              "Keyframes must be stored in strictly ascending timeMs order",
          });
        }
      }
    });
}

const coordinateKeyframesV1Schema =
  createPropertyKeyframesV1Schema(finiteNumberSchema);
const scaleKeyframesV1Schema = createPropertyKeyframesV1Schema(
  finiteNumberSchema.positive().max(100),
);
const opacityKeyframesV1Schema = createPropertyKeyframesV1Schema(
  finiteNumberSchema.min(0).max(1),
);
const blurKeyframesV1Schema =
  createPropertyKeyframesV1Schema(blurAmountV1Schema);

const xAnimationTrackV1ObjectSchema = z.strictObject({
  property: z.literal("x"),
  keyframes: coordinateKeyframesV1Schema,
});
const yAnimationTrackV1ObjectSchema = z.strictObject({
  property: z.literal("y"),
  keyframes: coordinateKeyframesV1Schema,
});
const scaleXAnimationTrackV1ObjectSchema = z.strictObject({
  property: z.literal("scaleX"),
  keyframes: scaleKeyframesV1Schema,
});
const scaleYAnimationTrackV1ObjectSchema = z.strictObject({
  property: z.literal("scaleY"),
  keyframes: scaleKeyframesV1Schema,
});
const rotationAnimationTrackV1ObjectSchema = z.strictObject({
  property: z.literal("rotationDeg"),
  keyframes: coordinateKeyframesV1Schema,
});
const opacityAnimationTrackV1ObjectSchema = z.strictObject({
  property: z.literal("opacity"),
  keyframes: opacityKeyframesV1Schema,
});
const blurAnimationTrackV1ObjectSchema = z.strictObject({
  property: z.literal("blur"),
  keyframes: blurKeyframesV1Schema,
});

export const animationTrackV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Animation track must be a plain JSON object",
  })
  .pipe(
    z.discriminatedUnion("property", [
      xAnimationTrackV1ObjectSchema,
      yAnimationTrackV1ObjectSchema,
      scaleXAnimationTrackV1ObjectSchema,
      scaleYAnimationTrackV1ObjectSchema,
      rotationAnimationTrackV1ObjectSchema,
      opacityAnimationTrackV1ObjectSchema,
      blurAnimationTrackV1ObjectSchema,
    ]),
  );

export const animationCollectionV1Schema = z
  .array(animationTrackV1Schema)
  .max(TEMPLATE_SCHEMA_LIMITS.animationTracksPerLayer)
  .superRefine((tracks, context) => {
    const firstIndexByProperty = new Map<string, number>();
    tracks.forEach((track, index) => {
      const firstIndex = firstIndexByProperty.get(track.property);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index, "property"],
          message: `Duplicate animation property; first declared at index ${firstIndex}`,
        });
      } else {
        firstIndexByProperty.set(track.property, index);
      }
    });
  });

export type BlurAmountV1 = z.output<typeof blurAmountV1Schema>;
export type EasingV1 = z.output<typeof easingV1Schema>;
export type AnimatablePropertyV1 = z.output<typeof animatablePropertyV1Schema>;
export type KeyframeV1 = z.output<typeof keyframeV1Schema>;
export type AnimationTrackV1 = z.output<typeof animationTrackV1Schema>;

function issuePath(path: readonly PropertyKey[]): (string | number)[] {
  return path.map((part) =>
    typeof part === "symbol" ? part.toString() : part,
  );
}

function animationIssueCode(issue: z.core.$ZodIssue): TemplateValidationCode {
  if (issue.code === "unrecognized_keys") {
    return TEMPLATE_VALIDATION_CODES.unknownField;
  }
  if (issue.message.startsWith("Duplicate animation property")) {
    return TEMPLATE_VALIDATION_CODES.duplicateAnimationProperty;
  }
  if (issue.message.startsWith("Duplicate keyframe time")) {
    return TEMPLATE_VALIDATION_CODES.duplicateKeyframeTime;
  }
  if (issue.message.startsWith("Keyframes must be stored")) {
    return TEMPLATE_VALIDATION_CODES.unsortedKeyframes;
  }

  const path = issuePath(issue.path);
  if (path.at(-1) === "property") {
    return TEMPLATE_VALIDATION_CODES.unsupportedAnimationProperty;
  }
  if (path.includes("keyframes")) {
    return TEMPLATE_VALIDATION_CODES.invalidKeyframe;
  }
  if (issue.code === "too_big") {
    return TEMPLATE_VALIDATION_CODES.animationLimitExceeded;
  }
  return TEMPLATE_VALIDATION_CODES.invalidAnimationTrack;
}

export function validateAnimationCollectionV1(
  input: unknown,
): TemplateValidationResult<readonly AnimationTrackV1[]> {
  const result = animationCollectionV1Schema.safeParse(input);
  if (result.success) {
    return { valid: true, data: result.data, errors: [], warnings: [] };
  }

  const errors: TemplateValidationIssue[] = result.error.issues.map(
    (issue) => ({
      code: animationIssueCode(issue),
      path: issuePath(issue.path),
      message: issue.message,
      severity: "error",
    }),
  );
  return { valid: false, errors, warnings: [] };
}

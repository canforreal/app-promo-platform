import { z } from "zod";

import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { isPlainJsonRecord } from "./json.js";
import { canonicalIdentifierSchema } from "./primitives.js";
import { sceneDurationMsSchema, sceneIdSchema } from "./scenes.js";
import {
  validateTransitionContextV1,
  type SceneTransitionV1,
  type TimelineSceneV1,
} from "./transitions.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

export const durationVariantIdV1Schema =
  canonicalIdentifierSchema.brand("DurationVariantId");

export const sceneDurationMapV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Scene duration map must be a plain JSON object",
  })
  .pipe(z.record(sceneIdSchema, sceneDurationMsSchema));

export const durationVariantV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Duration variant must be a plain JSON object",
  })
  .pipe(
    z.strictObject({
      id: durationVariantIdV1Schema,
      sceneDurationsMs: sceneDurationMapV1Schema,
    }),
  );

export const durationVariantCollectionV1Schema = z
  .array(durationVariantV1Schema)
  .max(TEMPLATE_SCHEMA_LIMITS.durationVariants)
  .superRefine((variants, context) => {
    const firstIndexById = new Map<string, number>();
    variants.forEach((variant, index) => {
      const firstIndex = firstIndexById.get(variant.id);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Duplicate duration variant id; first declared at index ${firstIndex}`,
        });
      } else {
        firstIndexById.set(variant.id, index);
      }
    });
  });

export type DurationVariantIdV1 = z.output<typeof durationVariantIdV1Schema>;
export type DurationVariantV1 = z.output<typeof durationVariantV1Schema>;

function structuralDurationVariantIssues(
  issues: readonly z.core.$ZodIssue[],
): TemplateValidationIssue[] {
  return issues.map((issue) => ({
    code: issue.message.startsWith("Duplicate duration variant id")
      ? TEMPLATE_VALIDATION_CODES.duplicateDurationVariant
      : TEMPLATE_VALIDATION_CODES.invalidDurationVariant,
    path: issue.path.map((part) =>
      typeof part === "symbol" ? part.toString() : part,
    ),
    message: issue.message,
    severity: "error",
  }));
}

export function validateDurationVariantCollectionV1(
  input: unknown,
): TemplateValidationResult<readonly DurationVariantV1[]> {
  const result = durationVariantCollectionV1Schema.safeParse(input);
  return result.success
    ? { valid: true, data: result.data, errors: [], warnings: [] }
    : {
        valid: false,
        errors: structuralDurationVariantIssues(result.error.issues),
        warnings: [],
      };
}

export function validateDurationVariantContextV1(
  variantInput: unknown,
  scenes: readonly TimelineSceneV1[],
  transitions: readonly SceneTransitionV1[],
): TemplateValidationResult<DurationVariantV1> {
  const parsed = durationVariantV1Schema.safeParse(variantInput);
  if (!parsed.success) {
    return {
      valid: false,
      errors: structuralDurationVariantIssues(parsed.error.issues),
      warnings: [],
    };
  }

  const errors: TemplateValidationIssue[] = [];
  const expectedIds = new Set(scenes.map((scene) => scene.id));
  for (const scene of scenes) {
    if (!(scene.id in parsed.data.sceneDurationsMs)) {
      errors.push({
        code: TEMPLATE_VALIDATION_CODES.incompleteDurationMap,
        path: ["sceneDurationsMs", scene.id],
        message: `Duration map is missing scene ${scene.id}`,
        severity: "error",
      });
    }
  }
  for (const sceneId of Object.keys(parsed.data.sceneDurationsMs)) {
    if (!expectedIds.has(sceneId)) {
      errors.push({
        code: TEMPLATE_VALIDATION_CODES.unknownDurationScene,
        path: ["sceneDurationsMs", sceneId],
        message: `Duration map contains unknown scene ${sceneId}`,
        severity: "error",
      });
    }
  }

  if (errors.length === 0) {
    const sceneDurationsMs = parsed.data.sceneDurationsMs as Record<
      string,
      number
    >;
    const variantScenes = scenes.map((scene) => ({
      id: scene.id,
      durationMs: sceneDurationsMs[scene.id] as number,
    }));
    const transitionResult = validateTransitionContextV1(
      variantScenes,
      transitions,
    );
    if (!transitionResult.valid) {
      errors.push(...transitionResult.errors);
    }
  }

  return errors.length === 0
    ? { valid: true, data: parsed.data, errors: [], warnings: [] }
    : { valid: false, errors, warnings: [] };
}

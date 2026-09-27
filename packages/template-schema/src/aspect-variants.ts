import { z } from "zod";

import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { isPlainJsonRecord } from "./json.js";
import { layerIdSchema } from "./layer-common.js";
import { canvasV1Schema } from "./models.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

const finiteNumberSchema = z.number().finite();

export const aspectVariantIdV1Schema = z.enum([
  "portrait",
  "square",
  "landscape",
]);

export const transformAspectOverrideV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Transform override must be a plain JSON object",
  })
  .pipe(
    z
      .strictObject({
        x: finiteNumberSchema.optional(),
        y: finiteNumberSchema.optional(),
        width: finiteNumberSchema.positive().optional(),
        height: finiteNumberSchema.positive().optional(),
        scaleX: finiteNumberSchema.positive().max(100).optional(),
        scaleY: finiteNumberSchema.positive().max(100).optional(),
        rotationDeg: finiteNumberSchema.optional(),
        anchorX: finiteNumberSchema.min(0).max(1).optional(),
        anchorY: finiteNumberSchema.min(0).max(1).optional(),
      })
      .refine((value) => Object.keys(value).length > 0, {
        message: "Transform override must contain at least one field",
      }),
  );

export const layerAspectOverrideV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Layer override must be a plain JSON object",
  })
  .pipe(
    z.strictObject({
      transform: transformAspectOverrideV1Schema.optional(),
      visible: z.boolean().optional(),
      fontSize: finiteNumberSchema.positive().optional(),
      maxLines: z.int().min(1).max(50).optional(),
      minFontSize: finiteNumberSchema.positive().optional(),
    }),
  );

export const layerAspectOverrideMapV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Layer overrides must be a plain JSON object",
  })
  .pipe(z.record(layerIdSchema, layerAspectOverrideV1Schema));

export const aspectVariantV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Aspect variant must be a plain JSON object",
  })
  .pipe(
    z.strictObject({
      id: aspectVariantIdV1Schema,
      canvas: canvasV1Schema,
      layerOverrides: layerAspectOverrideMapV1Schema,
    }),
  );

export const aspectVariantCollectionV1Schema = z
  .array(aspectVariantV1Schema)
  .max(TEMPLATE_SCHEMA_LIMITS.aspectVariants)
  .superRefine((variants, context) => {
    const firstIndexById = new Map<string, number>();
    variants.forEach((variant, index) => {
      const firstIndex = firstIndexById.get(variant.id);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Duplicate aspect variant id; first declared at index ${firstIndex}`,
        });
      } else {
        firstIndexById.set(variant.id, index);
      }
    });
  });

export type AspectVariantIdV1 = z.output<typeof aspectVariantIdV1Schema>;
export type TransformAspectOverrideV1 = z.output<
  typeof transformAspectOverrideV1Schema
>;
export type LayerAspectOverrideV1 = z.output<
  typeof layerAspectOverrideV1Schema
>;
export type AspectVariantV1 = z.output<typeof aspectVariantV1Schema>;

export function validateAspectVariantCollectionV1(
  input: unknown,
): TemplateValidationResult<readonly AspectVariantV1[]> {
  const result = aspectVariantCollectionV1Schema.safeParse(input);
  if (result.success) {
    return { valid: true, data: result.data, errors: [], warnings: [] };
  }
  const errors: TemplateValidationIssue[] = result.error.issues.map(
    (issue) => ({
      code:
        issue.code === "unrecognized_keys"
          ? TEMPLATE_VALIDATION_CODES.invalidAspectOverride
          : issue.message.startsWith("Duplicate aspect variant id")
            ? TEMPLATE_VALIDATION_CODES.duplicateAspectVariant
            : issue.path.includes("layerOverrides")
              ? TEMPLATE_VALIDATION_CODES.invalidAspectOverride
              : TEMPLATE_VALIDATION_CODES.invalidAspectVariant,
      path: issue.path.map((part) =>
        typeof part === "symbol" ? part.toString() : part,
      ),
      message: issue.message,
      severity: "error",
    }),
  );
  return { valid: false, errors, warnings: [] };
}

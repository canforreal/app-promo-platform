import { z } from "zod";

import { activeRangeV1Schema } from "./active-range.js";
import { isPlainJsonRecord } from "./json.js";
import { canonicalIdentifierSchema, templateNameSchema } from "./primitives.js";
import { transformV1Schema } from "./transform.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

export const layerIdSchema = canonicalIdentifierSchema.brand("LayerId");

const commonLayerFoundationShape = {
  id: layerIdSchema,
  transform: transformV1Schema,
  name: templateNameSchema.optional(),
  visible: z.boolean().default(true),
  locked: z.boolean().default(false),
  zIndex: z.int().default(0),
  opacity: z.number().finite().min(0).max(1).default(1),
  activeRange: activeRangeV1Schema.optional(),
} as const;

const reservedCommonFields = new Set([
  "id",
  "type",
  "transform",
  "name",
  "visible",
  "locked",
  "zIndex",
  "opacity",
  "activeRange",
  "animations",
]);

export function createLayerFoundationV1Schema<
  const TType extends string,
  const TShape extends z.core.$ZodShape,
>(type: TType, additionalShape: TShape) {
  for (const field of Object.keys(additionalShape)) {
    if (reservedCommonFields.has(field)) {
      throw new Error(
        `Concrete layer shape cannot redefine common field: ${field}`,
      );
    }
  }

  return z
    .custom<Record<string, unknown>>(isPlainJsonRecord, {
      message: "Layer foundation must be a plain JSON object",
    })
    .pipe(
      z.strictObject({
        ...commonLayerFoundationShape,
        type: z.literal(type),
        ...additionalShape,
      }),
    );
}

export type LayerId = z.output<typeof layerIdSchema>;

export function validateGlobalLayerIdsV1(
  layerIdCollections: unknown,
): TemplateValidationResult<readonly LayerId[]> {
  const parsed = z.array(z.array(layerIdSchema)).safeParse(layerIdCollections);
  if (!parsed.success) {
    const errors: TemplateValidationIssue[] = parsed.error.issues.map(
      (issue) => ({
        code: TEMPLATE_VALIDATION_CODES.invalidIdentifier,
        path: issue.path.map((part) =>
          typeof part === "symbol" ? part.toString() : part,
        ),
        message: issue.message,
        severity: "error",
      }),
    );
    return { valid: false, errors, warnings: [] };
  }

  const flattened: LayerId[] = [];
  const firstPathById = new Map<string, readonly [number, number]>();
  const errors: TemplateValidationIssue[] = [];

  parsed.data.forEach((collection, collectionIndex) => {
    collection.forEach((layerId, layerIndex) => {
      const firstPath = firstPathById.get(layerId);
      if (firstPath !== undefined) {
        errors.push({
          code: TEMPLATE_VALIDATION_CODES.duplicateLayerId,
          path: [collectionIndex, layerIndex],
          message: `Duplicate layer id; first declared at ${firstPath[0]}.${firstPath[1]}`,
          severity: "error",
        });
      } else {
        firstPathById.set(layerId, [collectionIndex, layerIndex]);
      }
      flattened.push(layerId);
    });
  });

  if (errors.length > 0) {
    return { valid: false, errors, warnings: [] };
  }

  return { valid: true, data: flattened, errors: [], warnings: [] };
}

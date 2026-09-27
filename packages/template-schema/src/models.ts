import { z } from "zod";

import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { isPlainJsonRecord } from "./json.js";
import {
  canonicalIdentifierSchema,
  localeSchema,
  templateDescriptionSchema,
  templateNameSchema,
} from "./primitives.js";

function strictPlainObject<T extends z.core.$ZodShape>(shape: T) {
  return z
    .custom<Record<string, unknown>>(isPlainJsonRecord, {
      message: "Must be a plain JSON object",
    })
    .pipe(z.strictObject(shape));
}

export const templateMetadataV1Schema = strictPlainObject({
  name: templateNameSchema,
  locale: localeSchema,
  description: templateDescriptionSchema.optional(),
});

export const templateCategoryRefV1Schema = strictPlainObject({
  categoryId: canonicalIdentifierSchema,
  subcategoryId: canonicalIdentifierSchema.optional(),
});

export const canvasV1Schema = strictPlainObject({
  width: z.int().min(1).max(TEMPLATE_SCHEMA_LIMITS.canvasDimension),
  height: z.int().min(1).max(TEMPLATE_SCHEMA_LIMITS.canvasDimension),
});

export type TemplateMetadataV1 = z.output<typeof templateMetadataV1Schema>;
export type TemplateCategoryRefV1 = z.output<
  typeof templateCategoryRefV1Schema
>;
export type CanvasV1 = z.output<typeof canvasV1Schema>;

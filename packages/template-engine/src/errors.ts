import { z } from "zod";

import { strictJsonObject } from "./schema-utils.js";

export const templateEngineErrorCodeSchema = z.enum([
  "missing_required_runtime_input",
  "unknown_runtime_input",
  "invalid_runtime_input_type",
  "invalid_runtime_input_value",
  "unknown_theme_override",
  "invalid_theme_override",
  "unknown_font_selection",
  "invalid_font_selection",
  "unknown_aspect_variant",
  "unknown_duration_variant",
  "invalid_time",
  "unsupported_grapheme_segmenter",
  "engine_invariant_violation",
]);

const templateEngineErrorPathSegmentSchema = z.union([
  z.string(),
  z.int().min(0),
]);

export const templateEngineErrorSchema = strictJsonObject({
  code: templateEngineErrorCodeSchema,
  path: z.array(templateEngineErrorPathSegmentSchema).nullable(),
  message: z.string(),
});

const templateEngineSuccessResultSchema = strictJsonObject({
  ok: z.literal(true),
  value: z.unknown(),
}).superRefine((result, context) => {
  if (!Object.prototype.hasOwnProperty.call(result, "value")) {
    context.addIssue({
      code: "custom",
      path: ["value"],
      message: "value is required",
    });
  }
});
const templateEngineFailureResultSchema = strictJsonObject({
  ok: z.literal(false),
  errors: z.array(templateEngineErrorSchema).min(1),
});

export const templateEngineResultSchema = z.union([
  templateEngineSuccessResultSchema,
  templateEngineFailureResultSchema,
]);

export type TemplateEngineErrorCode = z.output<
  typeof templateEngineErrorCodeSchema
>;
export type TemplateEngineError = z.output<typeof templateEngineErrorSchema>;
export type TemplateEngineResult<T> =
  { ok: true; value: T } | { ok: false; errors: TemplateEngineError[] };

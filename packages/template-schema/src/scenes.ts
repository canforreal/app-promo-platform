import { z } from "zod";

import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { isPlainJsonRecord } from "./json.js";
import { canonicalIdentifierSchema, templateNameSchema } from "./primitives.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationCode,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

export const sceneIdSchema = canonicalIdentifierSchema.brand("SceneId");

export const sceneDurationMsSchema = z
  .int()
  .min(1)
  .max(TEMPLATE_SCHEMA_LIMITS.totalComputedDurationMs);

export const sceneFoundationV1Shape = {
  id: sceneIdSchema,
  durationMs: sceneDurationMsSchema,
  name: templateNameSchema.optional(),
} as const;

export const sceneFoundationV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Scene foundation must be a plain JSON object",
  })
  .pipe(z.strictObject(sceneFoundationV1Shape));

export const sceneFoundationCollectionV1Schema = z
  .array(sceneFoundationV1Schema)
  .min(1)
  .max(TEMPLATE_SCHEMA_LIMITS.scenes)
  .superRefine((scenes, context) => {
    const firstIndexById = new Map<string, number>();
    scenes.forEach((scene, index) => {
      const firstIndex = firstIndexById.get(scene.id);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Duplicate scene id; first declared at index ${firstIndex}`,
        });
        return;
      }
      firstIndexById.set(scene.id, index);
    });
  });

export type SceneId = z.output<typeof sceneIdSchema>;
export type SceneFoundationV1 = z.output<typeof sceneFoundationV1Schema>;

function issuePath(path: readonly PropertyKey[]): (string | number)[] {
  return path.map((part) =>
    typeof part === "symbol" ? part.toString() : part,
  );
}

function sceneIssueCode(issue: z.core.$ZodIssue): TemplateValidationCode {
  if (issue.code === "unrecognized_keys") {
    return TEMPLATE_VALIDATION_CODES.unknownField;
  }
  if (issue.message.startsWith("Duplicate scene id")) {
    return TEMPLATE_VALIDATION_CODES.duplicateSceneId;
  }
  const field = issuePath(issue.path).at(-1);
  if (field === "durationMs") {
    return TEMPLATE_VALIDATION_CODES.invalidSceneDuration;
  }
  if (field === "id") {
    return TEMPLATE_VALIDATION_CODES.invalidIdentifier;
  }
  return TEMPLATE_VALIDATION_CODES.invalidScene;
}

export function validateSceneFoundationCollectionV1(
  input: unknown,
): TemplateValidationResult<readonly SceneFoundationV1[]> {
  const result = sceneFoundationCollectionV1Schema.safeParse(input);
  if (result.success) {
    return { valid: true, data: result.data, errors: [], warnings: [] };
  }

  const errors: TemplateValidationIssue[] = result.error.issues.map(
    (issue) => ({
      code: sceneIssueCode(issue),
      path: issuePath(issue.path),
      message: issue.message,
      severity: "error",
    }),
  );
  return { valid: false, errors, warnings: [] };
}

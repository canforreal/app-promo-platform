import { z } from "zod";

import { isPlainJsonRecord } from "./json.js";
import { sceneDurationMsSchema } from "./scenes.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

export const activeRangeV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Active range must be a plain JSON object",
  })
  .pipe(
    z
      .strictObject({
        startMs: z.int().min(0),
        endMs: z.int().min(1),
      })
      .superRefine((range, context) => {
        if (range.startMs >= range.endMs) {
          context.addIssue({
            code: "custom",
            path: ["endMs"],
            message: "endMs must be greater than startMs",
          });
        }
      }),
  );

export type ActiveRangeV1 = z.output<typeof activeRangeV1Schema>;

function invalidResult(
  code: TemplateValidationIssue["code"],
  path: readonly (string | number)[],
  message: string,
): TemplateValidationResult<ActiveRangeV1> {
  return {
    valid: false,
    errors: [{ code, path, message, severity: "error" }],
    warnings: [],
  };
}

export function validateActiveRangeWithinSceneV1(
  activeRange: unknown,
  sceneDurationMs: unknown,
): TemplateValidationResult<ActiveRangeV1> {
  const parsedDuration = sceneDurationMsSchema.safeParse(sceneDurationMs);
  if (!parsedDuration.success) {
    return invalidResult(
      TEMPLATE_VALIDATION_CODES.invalidSceneDuration,
      ["durationMs"],
      "Scene duration must be an integer from 1 through 120000 milliseconds",
    );
  }

  const parsedRange = activeRangeV1Schema.safeParse(activeRange);
  if (!parsedRange.success) {
    return {
      valid: false,
      errors: parsedRange.error.issues.map((issue) => ({
        code: TEMPLATE_VALIDATION_CODES.invalidActiveRange,
        path: issue.path.map((part) =>
          typeof part === "symbol" ? part.toString() : part,
        ),
        message: issue.message,
        severity: "error",
      })),
      warnings: [],
    };
  }

  if (parsedRange.data.endMs > parsedDuration.data) {
    return invalidResult(
      TEMPLATE_VALIDATION_CODES.activeRangeOutOfScene,
      ["endMs"],
      "Active range endMs must not exceed the scene duration",
    );
  }

  return {
    valid: true,
    data: parsedRange.data,
    errors: [],
    warnings: [],
  };
}

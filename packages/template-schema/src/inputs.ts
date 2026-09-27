import { z } from "zod";

import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { dependencyIdSchema } from "./dependencies.js";
import { isPlainJsonRecord } from "./json.js";
import {
  canonicalIdentifierSchema,
  inputLabelSchema,
  inputTextValueSchema,
  templateDescriptionSchema,
} from "./primitives.js";
import { colorHexV1Schema } from "./colors.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationCode,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

const plainJsonObjectSchema = z.custom<Record<string, unknown>>(
  isPlainJsonRecord,
  { message: "Input definition must be a plain JSON object" },
);

function strictPlainObject<T extends z.core.$ZodShape>(shape: T) {
  return z
    .custom<Record<string, unknown>>(isPlainJsonRecord, {
      message: "Must be a plain JSON object",
    })
    .pipe(z.strictObject(shape));
}

export const inputIdSchema = canonicalIdentifierSchema.brand("InputId");

export const preferredAspectRatioV1Schema = strictPlainObject({
  width: z.int().min(1).max(TEMPLATE_SCHEMA_LIMITS.canvasDimension),
  height: z.int().min(1).max(TEMPLATE_SCHEMA_LIMITS.canvasDimension),
});

export const textInputConstraintsV1Schema = strictPlainObject({
  minLength: z.int().min(0).optional(),
  maxLength: z
    .int()
    .min(0)
    .max(TEMPLATE_SCHEMA_LIMITS.textInputLength)
    .optional(),
  maxLines: z
    .int()
    .min(1)
    .max(TEMPLATE_SCHEMA_LIMITS.textInputLines)
    .optional(),
}).superRefine((constraints, context) => {
  if (
    constraints.minLength !== undefined &&
    constraints.maxLength !== undefined &&
    constraints.maxLength < constraints.minLength
  ) {
    context.addIssue({
      code: "custom",
      path: ["maxLength"],
      message: "maxLength must be greater than or equal to minLength",
    });
  }
});

export const imageInputConstraintsV1Schema = strictPlainObject({
  preferredAspectRatio: preferredAspectRatioV1Schema.optional(),
  minWidth: z
    .int()
    .min(1)
    .max(TEMPLATE_SCHEMA_LIMITS.canvasDimension)
    .optional(),
  minHeight: z
    .int()
    .min(1)
    .max(TEMPLATE_SCHEMA_LIMITS.canvasDimension)
    .optional(),
});

export const videoInputConstraintsV1Schema = strictPlainObject({
  maxDurationMs: z
    .int()
    .min(1)
    .max(TEMPLATE_SCHEMA_LIMITS.totalComputedDurationMs)
    .optional(),
  preferredAspectRatio: preferredAspectRatioV1Schema.optional(),
});

export const audioInputConstraintsV1Schema = strictPlainObject({
  maxDurationMs: z
    .int()
    .min(1)
    .max(TEMPLATE_SCHEMA_LIMITS.totalComputedDurationMs)
    .optional(),
});

const inputCommonShape = {
  id: inputIdSchema,
  label: inputLabelSchema,
  required: z.boolean(),
  description: templateDescriptionSchema.optional(),
} as const;

const textInputV1ObjectSchema = z.strictObject({
  ...inputCommonShape,
  type: z.literal("text"),
  defaultValue: inputTextValueSchema.optional(),
  constraints: textInputConstraintsV1Schema.optional(),
});

const imageInputV1ObjectSchema = z.strictObject({
  ...inputCommonShape,
  type: z.literal("image"),
  constraints: imageInputConstraintsV1Schema.optional(),
});

const videoInputV1ObjectSchema = z.strictObject({
  ...inputCommonShape,
  type: z.literal("video"),
  constraints: videoInputConstraintsV1Schema.optional(),
});

const audioInputV1ObjectSchema = z.strictObject({
  ...inputCommonShape,
  type: z.literal("audio"),
  constraints: audioInputConstraintsV1Schema.optional(),
});

const colorInputV1ObjectSchema = z.strictObject({
  ...inputCommonShape,
  type: z.literal("color"),
  defaultValue: colorHexV1Schema.optional(),
});

const fontInputV1ObjectSchema = z.strictObject({
  ...inputCommonShape,
  type: z.literal("font"),
  defaultValue: dependencyIdSchema.optional(),
});

function unicodeLength(value: string): number {
  return Array.from(value).length;
}

function logicalLineCount(value: string): number {
  return value.replace(/\r\n/gu, "\n").replace(/\r/gu, "\n").split("\n").length;
}

function validateTextDefault(
  input: z.output<typeof textInputV1ObjectSchema>,
  context: z.RefinementCtx,
): void {
  if (input.defaultValue === undefined || input.constraints === undefined) {
    return;
  }

  const length = unicodeLength(input.defaultValue);
  if (
    input.constraints.minLength !== undefined &&
    length < input.constraints.minLength
  ) {
    context.addIssue({
      code: "custom",
      path: ["defaultValue"],
      message: "defaultValue is shorter than minLength",
    });
  }
  if (
    input.constraints.maxLength !== undefined &&
    length > input.constraints.maxLength
  ) {
    context.addIssue({
      code: "custom",
      path: ["defaultValue"],
      message: "defaultValue is longer than maxLength",
    });
  }
  if (
    input.constraints.maxLines !== undefined &&
    logicalLineCount(input.defaultValue) > input.constraints.maxLines
  ) {
    context.addIssue({
      code: "custom",
      path: ["defaultValue"],
      message: "defaultValue contains more logical lines than maxLines",
    });
  }
}

const inputDefinitionV1ObjectSchema = z
  .discriminatedUnion("type", [
    textInputV1ObjectSchema,
    imageInputV1ObjectSchema,
    videoInputV1ObjectSchema,
    audioInputV1ObjectSchema,
    colorInputV1ObjectSchema,
    fontInputV1ObjectSchema,
  ])
  .superRefine((input, context) => {
    if (input.type === "text") {
      validateTextDefault(input, context);
    }
  });

export const textInputV1Schema = plainJsonObjectSchema.pipe(
  textInputV1ObjectSchema.superRefine(validateTextDefault),
);
export const imageInputV1Schema = plainJsonObjectSchema.pipe(
  imageInputV1ObjectSchema,
);
export const videoInputV1Schema = plainJsonObjectSchema.pipe(
  videoInputV1ObjectSchema,
);
export const audioInputV1Schema = plainJsonObjectSchema.pipe(
  audioInputV1ObjectSchema,
);
export const colorInputV1Schema = plainJsonObjectSchema.pipe(
  colorInputV1ObjectSchema,
);
export const fontInputV1Schema = plainJsonObjectSchema.pipe(
  fontInputV1ObjectSchema,
);
export const inputDefinitionV1Schema = plainJsonObjectSchema.pipe(
  inputDefinitionV1ObjectSchema,
);

export const inputCollectionV1Schema = z
  .array(inputDefinitionV1Schema)
  .max(TEMPLATE_SCHEMA_LIMITS.inputs)
  .superRefine((inputs, context) => {
    const firstIndexById = new Map<string, number>();

    inputs.forEach((input, index) => {
      const firstIndex = firstIndexById.get(input.id);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Duplicate input id; first declared at index ${firstIndex}`,
        });
        return;
      }
      firstIndexById.set(input.id, index);
    });
  });

export type InputId = z.output<typeof inputIdSchema>;
export type PreferredAspectRatioV1 = z.output<
  typeof preferredAspectRatioV1Schema
>;
export type TextInputConstraintsV1 = z.output<
  typeof textInputConstraintsV1Schema
>;
export type ImageInputConstraintsV1 = z.output<
  typeof imageInputConstraintsV1Schema
>;
export type VideoInputConstraintsV1 = z.output<
  typeof videoInputConstraintsV1Schema
>;
export type AudioInputConstraintsV1 = z.output<
  typeof audioInputConstraintsV1Schema
>;
export type TextInputV1 = z.output<typeof textInputV1Schema>;
export type ImageInputV1 = z.output<typeof imageInputV1Schema>;
export type VideoInputV1 = z.output<typeof videoInputV1Schema>;
export type AudioInputV1 = z.output<typeof audioInputV1Schema>;
export type ColorInputV1 = z.output<typeof colorInputV1Schema>;
export type FontInputV1 = z.output<typeof fontInputV1Schema>;
export type InputDefinitionV1 = z.output<typeof inputDefinitionV1Schema>;

function issuePath(path: readonly PropertyKey[]): (string | number)[] {
  return path.map((part) =>
    typeof part === "symbol" ? part.toString() : part,
  );
}

function inputIssueCode(issue: z.core.$ZodIssue): TemplateValidationCode {
  if (issue.code === "unrecognized_keys") {
    return TEMPLATE_VALIDATION_CODES.unknownField;
  }
  if (issue.message.startsWith("Duplicate input id")) {
    return TEMPLATE_VALIDATION_CODES.duplicateInputId;
  }

  const path = issuePath(issue.path);
  const field = path.at(-1);
  if (field === "type") {
    return TEMPLATE_VALIDATION_CODES.unsupportedInputType;
  }
  if (path.includes("constraints")) {
    return TEMPLATE_VALIDATION_CODES.invalidInputConstraint;
  }
  if (field === "defaultValue") {
    return issue.message.includes("color")
      ? TEMPLATE_VALIDATION_CODES.invalidColor
      : TEMPLATE_VALIDATION_CODES.invalidDefaultValue;
  }
  return TEMPLATE_VALIDATION_CODES.invalidInput;
}

export function validateInputCollectionV1(
  input: unknown,
): TemplateValidationResult<readonly InputDefinitionV1[]> {
  const result = inputCollectionV1Schema.safeParse(input);
  if (result.success) {
    return { valid: true, data: result.data, errors: [], warnings: [] };
  }

  const errors: TemplateValidationIssue[] = result.error.issues.map(
    (issue) => ({
      code: inputIssueCode(issue),
      path: issuePath(issue.path),
      message: issue.message,
      severity: "error",
    }),
  );
  return { valid: false, errors, warnings: [] };
}

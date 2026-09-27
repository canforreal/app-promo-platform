import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { validateGroupSemanticsV1 } from "./group-validation.js";
import { utf8ByteLength } from "./json.js";
import {
  buildSemanticIndexesV1,
  validateTemplateReferencesV1,
} from "./reference-validation.js";
import {
  templateRootFoundationV1Schema,
  validateTemplateRootFoundationV1,
  type TemplateRootFoundationV1,
} from "./root-foundation.js";
import { validateTimelineAndVariantsV1 } from "./timeline-validation.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
} from "./validation.js";

/** Structural parsing alone does not establish canonical TemplateV1 validity. */
export const templateStructureV1Schema = templateRootFoundationV1Schema;
export type TemplateStructureV1 = TemplateRootFoundationV1;

declare const validatedTemplateV1Brand: unique symbol;

export type TemplateV1 = TemplateStructureV1 & {
  readonly [validatedTemplateV1Brand]: true;
};

export type TemplateV1ValidationResult =
  | {
      readonly valid: true;
      readonly template: TemplateV1;
      readonly errors: readonly [];
      readonly warnings: readonly TemplateValidationIssue[];
    }
  | {
      readonly valid: false;
      readonly errors: readonly TemplateValidationIssue[];
      readonly warnings: readonly TemplateValidationIssue[];
    };

function serializedSizeIssue(
  serialized: string,
): TemplateValidationIssue | undefined {
  if (
    utf8ByteLength(serialized) > TEMPLATE_SCHEMA_LIMITS.serializedTemplateBytes
  ) {
    return {
      code: TEMPLATE_VALIDATION_CODES.templateTooLarge,
      path: [],
      message: `Serialized template must not exceed ${TEMPLATE_SCHEMA_LIMITS.serializedTemplateBytes} UTF-8 bytes`,
      severity: "error",
    };
  }
  return undefined;
}

export function validateTemplateV1(input: unknown): TemplateV1ValidationResult {
  if (typeof input === "string") {
    const rawStringSizeIssue = serializedSizeIssue(input);
    if (rawStringSizeIssue !== undefined) {
      return { valid: false, errors: [rawStringSizeIssue], warnings: [] };
    }
  }

  const structuralResult = validateTemplateRootFoundationV1(input);
  if (!structuralResult.valid) {
    return {
      valid: false,
      errors: structuralResult.errors,
      warnings: structuralResult.warnings,
    };
  }

  const template = structuralResult.data;
  const normalizedSizeIssue = serializedSizeIssue(JSON.stringify(template));
  if (normalizedSizeIssue !== undefined) {
    return { valid: false, errors: [normalizedSizeIssue], warnings: [] };
  }
  const { indexes, errors: indexErrors } = buildSemanticIndexesV1(template);
  const errors = [
    ...indexErrors,
    ...validateTemplateReferencesV1(template, indexes),
    ...validateGroupSemanticsV1(template, indexes),
    ...validateTimelineAndVariantsV1(template, indexes),
  ];

  if (errors.length > 0) {
    return { valid: false, errors, warnings: [] };
  }

  return {
    valid: true,
    template: template as TemplateV1,
    errors: [],
    warnings: [],
  };
}

export class TemplateV1ValidationError extends Error {
  readonly issues: readonly TemplateValidationIssue[];

  constructor(issues: readonly TemplateValidationIssue[]) {
    super("Template Schema V1 validation failed.");
    this.name = "TemplateV1ValidationError";
    this.issues = issues;
  }
}

export function parseTemplateV1(input: unknown): TemplateV1 {
  const result = validateTemplateV1(input);
  if (!result.valid) {
    throw new TemplateV1ValidationError(result.errors);
  }
  return result.template;
}

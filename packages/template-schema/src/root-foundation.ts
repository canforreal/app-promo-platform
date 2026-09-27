import { z } from "zod";

import { aspectVariantCollectionV1Schema } from "./aspect-variants.js";
import { audioTrackCollectionV1Schema } from "./audio-track.js";
import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { dependencyCollectionV1Schema } from "./dependencies.js";
import { durationVariantCollectionV1Schema } from "./duration-variants.js";
import { inputCollectionV1Schema } from "./inputs.js";
import { isPlainJsonRecord } from "./json.js";
import {
  canvasV1Schema,
  templateCategoryRefV1Schema,
  templateMetadataV1Schema,
} from "./models.js";
import {
  tagIdSchema,
  templateAccessTierV1Schema,
  templateIdSchema,
  templateSchemaVersionV1Schema,
  templateVersionSchema,
} from "./primitives.js";
import { sceneCollectionV1Schema } from "./scene.js";
import { themeTokenMapV1Schema } from "./theme.js";
import { transitionCollectionV1Schema } from "./transitions.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationCode,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

const tagsSchema = z
  .array(tagIdSchema)
  .max(TEMPLATE_SCHEMA_LIMITS.tags)
  .superRefine((tags, context) => {
    const firstIndexByTag = new Map<string, number>();

    tags.forEach((tag, index) => {
      const firstIndex = firstIndexByTag.get(tag);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index],
          message: `Duplicate tag; first declared at index ${firstIndex}`,
        });
        return;
      }

      firstIndexByTag.set(tag, index);
    });
  })
  .default([]);

export const templateRootFoundationShape = {
  schemaVersion: templateSchemaVersionV1Schema,
  templateId: templateIdSchema,
  templateVersion: templateVersionSchema,
  metadata: templateMetadataV1Schema,
  category: templateCategoryRefV1Schema,
  tags: tagsSchema,
  accessTier: templateAccessTierV1Schema,
  canvas: canvasV1Schema,
  themeTokens: themeTokenMapV1Schema,
  inputs: inputCollectionV1Schema.default([]),
  dependencies: dependencyCollectionV1Schema.default([]),
  scenes: sceneCollectionV1Schema,
  transitions: transitionCollectionV1Schema.default([]),
  aspectVariants: aspectVariantCollectionV1Schema.default([]),
  durationVariants: durationVariantCollectionV1Schema.default([]),
  audioTracks: audioTrackCollectionV1Schema.default([]),
} as const;

export const templateRootFoundationV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Must be a plain JSON object",
  })
  .pipe(z.strictObject(templateRootFoundationShape));

export type TemplateRootFoundationV1 = z.output<
  typeof templateRootFoundationV1Schema
>;

function issuePath(path: readonly PropertyKey[]): (string | number)[] {
  return path.map((part) =>
    typeof part === "symbol" ? part.toString() : part,
  );
}

function issueCode(issue: z.core.$ZodIssue): TemplateValidationCode {
  if (issue.code === "unrecognized_keys") {
    return TEMPLATE_VALIDATION_CODES.unknownField;
  }

  const path = issuePath(issue.path);
  const rootField = path[0];

  if (rootField === "schemaVersion") {
    return TEMPLATE_VALIDATION_CODES.unsupportedSchemaVersion;
  }
  if (rootField === "templateVersion") {
    return TEMPLATE_VALIDATION_CODES.invalidTemplateVersion;
  }
  if (rootField === "templateId") {
    return TEMPLATE_VALIDATION_CODES.invalidIdentifier;
  }
  if (rootField === "metadata") {
    return TEMPLATE_VALIDATION_CODES.invalidMetadata;
  }
  if (rootField === "category") {
    return TEMPLATE_VALIDATION_CODES.invalidCategory;
  }
  if (rootField === "tags") {
    return issue.message.startsWith("Duplicate tag")
      ? TEMPLATE_VALIDATION_CODES.duplicateTag
      : TEMPLATE_VALIDATION_CODES.invalidTags;
  }
  if (rootField === "accessTier") {
    return TEMPLATE_VALIDATION_CODES.invalidAccessTier;
  }
  if (rootField === "canvas") {
    return TEMPLATE_VALIDATION_CODES.invalidCanvas;
  }
  if (rootField === "inputs") {
    const field = path.at(-1);
    if (issue.message.startsWith("Duplicate input id")) {
      return TEMPLATE_VALIDATION_CODES.duplicateInputId;
    }
    if (field === "type") {
      return TEMPLATE_VALIDATION_CODES.unsupportedInputType;
    }
    if (path.includes("constraints")) {
      return TEMPLATE_VALIDATION_CODES.invalidInputConstraint;
    }
    if (field === "defaultValue") {
      return TEMPLATE_VALIDATION_CODES.invalidDefaultValue;
    }
    return TEMPLATE_VALIDATION_CODES.invalidInput;
  }
  if (rootField === "themeTokens") {
    if (issue.message.startsWith("Missing required core theme token")) {
      return TEMPLATE_VALIDATION_CODES.missingCoreThemeToken;
    }
    if (issue.message.includes("custom theme tokens")) {
      return TEMPLATE_VALIDATION_CODES.invalidThemeToken;
    }
    if (issue.message.includes("canonical identifier")) {
      return TEMPLATE_VALIDATION_CODES.invalidThemeToken;
    }
    return issue.path.length > 1
      ? TEMPLATE_VALIDATION_CODES.invalidColor
      : TEMPLATE_VALIDATION_CODES.invalidThemeToken;
  }
  if (rootField === "dependencies") {
    const field = path.at(-1);
    if (issue.message.startsWith("Duplicate dependencyId")) {
      return TEMPLATE_VALIDATION_CODES.duplicateDependencyId;
    }
    if (field === "type") {
      return TEMPLATE_VALIDATION_CODES.unsupportedDependencyType;
    }
    if (field === "version") {
      return TEMPLATE_VALIDATION_CODES.invalidDependencyVersion;
    }
    if (field === "mediaType") {
      return TEMPLATE_VALIDATION_CODES.invalidAssetMediaType;
    }
    return TEMPLATE_VALIDATION_CODES.invalidDependency;
  }
  if (rootField === "scenes") {
    return TEMPLATE_VALIDATION_CODES.invalidScene;
  }
  if (rootField === "transitions") {
    if (issue.message.startsWith("Duplicate transition pair")) {
      return TEMPLATE_VALIDATION_CODES.duplicateTransitionPair;
    }
    if (path.at(-1) === "type") {
      return TEMPLATE_VALIDATION_CODES.unsupportedTransitionType;
    }
    if (path.at(-1) === "durationMs") {
      return TEMPLATE_VALIDATION_CODES.transitionDurationInvalid;
    }
    return TEMPLATE_VALIDATION_CODES.invalidTransition;
  }
  if (rootField === "aspectVariants") {
    if (issue.message.startsWith("Duplicate aspect variant id")) {
      return TEMPLATE_VALIDATION_CODES.duplicateAspectVariant;
    }
    return path.includes("layerOverrides")
      ? TEMPLATE_VALIDATION_CODES.invalidAspectOverride
      : TEMPLATE_VALIDATION_CODES.invalidAspectVariant;
  }
  if (rootField === "durationVariants") {
    return issue.message.startsWith("Duplicate duration variant id")
      ? TEMPLATE_VALIDATION_CODES.duplicateDurationVariant
      : TEMPLATE_VALIDATION_CODES.invalidDurationVariant;
  }
  if (rootField === "audioTracks") {
    if (issue.message.startsWith("Duplicate audio track id")) {
      return TEMPLATE_VALIDATION_CODES.duplicateAudioTrack;
    }
    if (issue.message.startsWith("Audio endMs")) {
      return TEMPLATE_VALIDATION_CODES.audioTimeOutOfRange;
    }
    return TEMPLATE_VALIDATION_CODES.invalidAudioTrack;
  }

  return TEMPLATE_VALIDATION_CODES.invalidRootFoundation;
}

function toValidationIssue(issue: z.core.$ZodIssue): TemplateValidationIssue {
  return {
    code: issueCode(issue),
    path: issuePath(issue.path),
    message: issue.message,
    severity: "error",
  };
}

export function validateTemplateRootFoundationV1(
  input: unknown,
): TemplateValidationResult<TemplateRootFoundationV1> {
  const result = templateRootFoundationV1Schema.safeParse(input);

  if (result.success) {
    return {
      valid: true,
      data: result.data,
      errors: [],
      warnings: [],
    };
  }

  return {
    valid: false,
    errors: result.error.issues.map(toValidationIssue),
    warnings: [],
  };
}

export class TemplateRootFoundationValidationError extends Error {
  readonly issues: readonly TemplateValidationIssue[];

  constructor(issues: readonly TemplateValidationIssue[]) {
    super("Template root foundation validation failed.");
    this.name = "TemplateRootFoundationValidationError";
    this.issues = issues;
  }
}

export function parseTemplateRootFoundationV1(
  input: unknown,
): TemplateRootFoundationV1 {
  const result = validateTemplateRootFoundationV1(input);
  if (!result.valid) {
    throw new TemplateRootFoundationValidationError(result.errors);
  }

  return result.data;
}

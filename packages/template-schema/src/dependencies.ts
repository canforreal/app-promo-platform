import { z } from "zod";

import { isPlainJsonRecord } from "./json.js";
import { canonicalIdentifierSchema, exactSemVerSchema } from "./primitives.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationCode,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

export const dependencyIdSchema =
  canonicalIdentifierSchema.brand("DependencyId");
export const resourceIdSchema = canonicalIdentifierSchema.brand("ResourceId");
export const dependencyVersionSchema = exactSemVerSchema;
export const assetMediaTypeV1Schema = z.enum(["image", "video", "audio"]);

const dependencyBaseShape = {
  dependencyId: dependencyIdSchema,
  resourceId: resourceIdSchema,
  version: dependencyVersionSchema,
} as const;

const fontDependencyV1ObjectSchema = z.strictObject({
  ...dependencyBaseShape,
  type: z.literal("font"),
});

const deviceDependencyV1ObjectSchema = z.strictObject({
  ...dependencyBaseShape,
  type: z.literal("device"),
});

const assetDependencyV1ObjectSchema = z.strictObject({
  ...dependencyBaseShape,
  type: z.literal("asset"),
  mediaType: assetMediaTypeV1Schema,
});

const plainJsonDependencySchema = z.custom<Record<string, unknown>>(
  isPlainJsonRecord,
  { message: "Dependency must be a plain JSON object" },
);

export const fontDependencyV1Schema = plainJsonDependencySchema.pipe(
  fontDependencyV1ObjectSchema,
);
export const deviceDependencyV1Schema = plainJsonDependencySchema.pipe(
  deviceDependencyV1ObjectSchema,
);
export const assetDependencyV1Schema = plainJsonDependencySchema.pipe(
  assetDependencyV1ObjectSchema,
);

const dependencyV1DiscriminatedUnionSchema = z.discriminatedUnion("type", [
  fontDependencyV1ObjectSchema,
  deviceDependencyV1ObjectSchema,
  assetDependencyV1ObjectSchema,
]);

export const dependencyV1Schema = plainJsonDependencySchema.pipe(
  dependencyV1DiscriminatedUnionSchema,
);

export const dependencyCollectionV1Schema = z
  .array(dependencyV1Schema)
  .superRefine((dependencies, context) => {
    const firstIndexById = new Map<string, number>();

    dependencies.forEach((dependency, index) => {
      const firstIndex = firstIndexById.get(dependency.dependencyId);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index, "dependencyId"],
          message: `Duplicate dependencyId; first declared at index ${firstIndex}`,
        });
        return;
      }

      firstIndexById.set(dependency.dependencyId, index);
    });
  });

export type DependencyId = z.output<typeof dependencyIdSchema>;
export type ResourceId = z.output<typeof resourceIdSchema>;
export type AssetMediaTypeV1 = z.output<typeof assetMediaTypeV1Schema>;
export type FontDependencyV1 = z.output<typeof fontDependencyV1Schema>;
export type DeviceDependencyV1 = z.output<typeof deviceDependencyV1Schema>;
export type AssetDependencyV1 = z.output<typeof assetDependencyV1Schema>;
export type DependencyV1 = z.output<typeof dependencyV1Schema>;

function issuePath(path: readonly PropertyKey[]): (string | number)[] {
  return path.map((part) =>
    typeof part === "symbol" ? part.toString() : part,
  );
}

function dependencyIssueCode(issue: z.core.$ZodIssue): TemplateValidationCode {
  if (issue.code === "unrecognized_keys") {
    return TEMPLATE_VALIDATION_CODES.unknownField;
  }

  if (issue.message.startsWith("Duplicate dependencyId")) {
    return TEMPLATE_VALIDATION_CODES.duplicateDependencyId;
  }

  const path = issuePath(issue.path);
  const field = path.at(-1);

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

function toValidationIssue(issue: z.core.$ZodIssue): TemplateValidationIssue {
  return {
    code: dependencyIssueCode(issue),
    path: issuePath(issue.path),
    message: issue.message,
    severity: "error",
  };
}

export function validateDependencyCollectionV1(
  input: unknown,
): TemplateValidationResult<readonly DependencyV1[]> {
  const result = dependencyCollectionV1Schema.safeParse(input);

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

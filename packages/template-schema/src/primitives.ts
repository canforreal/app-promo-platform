import { z } from "zod";

import {
  SUPPORTED_TEMPLATE_SCHEMA_VERSIONS,
  TEMPLATE_SCHEMA_LIMITS,
  TEMPLATE_SCHEMA_VERSION,
} from "./constants.js";

const IDENTIFIER_PATTERN = /^[A-Za-z0-9_-]+$/u;
const BCP_47_STYLE_PATTERN = /^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/u;
const EXACT_SEMVER_PATTERN =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/u;
const HTML_TAG_PATTERN = /<\/?[A-Za-z][^>]*>/u;

function unicodeLength(value: string): number {
  return Array.from(value).length;
}

function hasSafePlainText(value: string): boolean {
  return !value.includes("\0") && !HTML_TAG_PATTERN.test(value);
}

function boundedPlainTextSchema(minimum: number, maximum: number) {
  return z
    .string()
    .refine((value) => unicodeLength(value) >= minimum, {
      message: `Must contain at least ${minimum} Unicode characters`,
    })
    .refine((value) => unicodeLength(value) <= maximum, {
      message: `Must contain at most ${maximum} Unicode characters`,
    })
    .refine(hasSafePlainText, {
      message: "Must be plain text without HTML tags or null bytes",
    });
}

export const templateSchemaVersionV1Schema = z.literal(TEMPLATE_SCHEMA_VERSION);

export const supportedTemplateSchemaVersionSchema = z.enum(
  SUPPORTED_TEMPLATE_SCHEMA_VERSIONS,
);

export const exactSemVerSchema = z
  .string()
  .regex(EXACT_SEMVER_PATTERN, "Must be an exact SemVer 2.0.0 value");

export const templateVersionSchema = exactSemVerSchema;

export const canonicalIdentifierSchema = z
  .string()
  .min(1)
  .max(TEMPLATE_SCHEMA_LIMITS.identifierLength)
  .regex(IDENTIFIER_PATTERN, "Must be a canonical identifier");

export const templateIdSchema = canonicalIdentifierSchema.brand("TemplateId");

export const tagIdSchema = z
  .string()
  .min(1)
  .max(TEMPLATE_SCHEMA_LIMITS.tagIdentifierLength)
  .regex(IDENTIFIER_PATTERN, "Must be a canonical tag identifier")
  .brand("TagId");

export const templateAccessTierV1Schema = z.enum(["free", "creator", "pro"]);

export const templateNameSchema = boundedPlainTextSchema(
  1,
  TEMPLATE_SCHEMA_LIMITS.nameLength,
);

export const templateDescriptionSchema = boundedPlainTextSchema(
  0,
  TEMPLATE_SCHEMA_LIMITS.descriptionLength,
);

export const inputLabelSchema = boundedPlainTextSchema(
  1,
  TEMPLATE_SCHEMA_LIMITS.labelLength,
);

export const inputTextValueSchema = boundedPlainTextSchema(
  0,
  TEMPLATE_SCHEMA_LIMITS.textInputLength,
);

export const localeSchema = z
  .string()
  .min(2)
  .max(TEMPLATE_SCHEMA_LIMITS.localeLength)
  .regex(BCP_47_STYLE_PATTERN, "Must be a BCP-47-style locale tag");

export type TemplateSchemaVersionV1 = z.infer<
  typeof templateSchemaVersionV1Schema
>;
export type TemplateId = z.infer<typeof templateIdSchema>;
export type TagId = z.infer<typeof tagIdSchema>;
export type TemplateAccessTierV1 = z.infer<typeof templateAccessTierV1Schema>;

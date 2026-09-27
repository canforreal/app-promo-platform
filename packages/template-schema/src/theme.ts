import { z } from "zod";

import { colorHexV1Schema, type ColorHexV1 } from "./colors.js";
import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { isPlainJsonRecord } from "./json.js";
import { canonicalIdentifierSchema } from "./primitives.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

export const CORE_THEME_TOKEN_NAMES = [
  "primary",
  "secondary",
  "accent",
  "background",
  "text",
] as const;

const coreThemeTokenNames = new Set<string>(CORE_THEME_TOKEN_NAMES);

export const themeTokenIdSchema =
  canonicalIdentifierSchema.brand("ThemeTokenId");

const themeTokenRecordSchema = z.record(z.string(), colorHexV1Schema);

export interface ThemeTokenMapV1 extends Record<string, ColorHexV1> {
  readonly primary: ColorHexV1;
  readonly secondary: ColorHexV1;
  readonly accent: ColorHexV1;
  readonly background: ColorHexV1;
  readonly text: ColorHexV1;
}

export const themeTokenMapV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Theme tokens must be a plain JSON object",
  })
  .pipe(themeTokenRecordSchema)
  .superRefine((tokens, context) => {
    for (const coreToken of CORE_THEME_TOKEN_NAMES) {
      if (!Object.hasOwn(tokens, coreToken)) {
        context.addIssue({
          code: "custom",
          path: [coreToken],
          message: `Missing required core theme token: ${coreToken}`,
        });
      }
    }

    const customTokens = Object.keys(tokens).filter(
      (token) => !coreThemeTokenNames.has(token),
    );
    if (customTokens.length > TEMPLATE_SCHEMA_LIMITS.customThemeTokens) {
      context.addIssue({
        code: "custom",
        message: `Must contain at most ${TEMPLATE_SCHEMA_LIMITS.customThemeTokens} custom theme tokens`,
      });
    }

    for (const token of customTokens) {
      if (!themeTokenIdSchema.safeParse(token).success) {
        context.addIssue({
          code: "custom",
          path: [token],
          message: "Custom theme token must be a canonical identifier",
        });
      }
    }
  })
  .transform((tokens) => tokens as ThemeTokenMapV1);

export type ThemeTokenId = z.output<typeof themeTokenIdSchema>;

function invalidResult(
  code: TemplateValidationIssue["code"],
  path: readonly (string | number)[],
  message: string,
): TemplateValidationResult<ThemeTokenId> {
  return {
    valid: false,
    errors: [{ code, path, message, severity: "error" }],
    warnings: [],
  };
}

export function validateThemeTokenReference(
  token: unknown,
  themeTokens: unknown,
): TemplateValidationResult<ThemeTokenId> {
  const parsedToken = themeTokenIdSchema.safeParse(token);
  if (!parsedToken.success) {
    return invalidResult(
      TEMPLATE_VALIDATION_CODES.invalidThemeToken,
      ["token"],
      "Theme token reference must be a canonical identifier",
    );
  }

  const parsedTokens = themeTokenMapV1Schema.safeParse(themeTokens);
  if (!parsedTokens.success) {
    return invalidResult(
      TEMPLATE_VALIDATION_CODES.invalidThemeToken,
      ["themeTokens"],
      "Theme token map is invalid",
    );
  }

  if (!Object.hasOwn(parsedTokens.data, parsedToken.data)) {
    return invalidResult(
      TEMPLATE_VALIDATION_CODES.unknownThemeToken,
      ["token"],
      `Unknown theme token: ${parsedToken.data}`,
    );
  }

  return {
    valid: true,
    data: parsedToken.data,
    errors: [],
    warnings: [],
  };
}

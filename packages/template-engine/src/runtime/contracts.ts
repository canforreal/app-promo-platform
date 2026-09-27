import {
  aspectVariantIdV1Schema,
  colorHexV1Schema,
  durationVariantIdV1Schema,
  type AspectVariantIdV1,
  type ColorHexV1,
  type DurationVariantIdV1,
} from "@app-promo/template-schema";
import { z } from "zod";

import {
  declaredThemeTokenNameV1Schema,
  engineExactSemVerV1Schema,
  engineIdentifierV1Schema,
} from "../identifiers.js";
import { strictJsonObject } from "../schema-utils.js";

export const runtimeTextValueV1Schema = strictJsonObject({
  type: z.literal("text"),
  value: z.string(),
});

function runtimeMediaValueSchema<T extends "image" | "video" | "audio">(
  type: T,
) {
  return strictJsonObject({
    type: z.literal(type),
    media: strictJsonObject({
      mediaId: engineIdentifierV1Schema,
      mediaType: z.literal(type),
    }),
  });
}

export const runtimeImageValueV1Schema = runtimeMediaValueSchema("image");
export const runtimeVideoValueV1Schema = runtimeMediaValueSchema("video");
export const runtimeAudioValueV1Schema = runtimeMediaValueSchema("audio");
export const runtimeColorValueV1Schema = strictJsonObject({
  type: z.literal("color"),
  value: colorHexV1Schema,
});

export const runtimeInputValueV1Schema = z.union([
  runtimeTextValueV1Schema,
  runtimeImageValueV1Schema,
  runtimeVideoValueV1Schema,
  runtimeAudioValueV1Schema,
  runtimeColorValueV1Schema,
]);

const catalogRuntimeFontSelectionV1Schema = strictJsonObject({
  source: z.literal("catalog"),
  fontId: engineIdentifierV1Schema,
  version: engineExactSemVerV1Schema,
});
const projectCustomRuntimeFontSelectionV1Schema = strictJsonObject({
  source: z.literal("projectCustom"),
  fontId: engineIdentifierV1Schema,
  assetId: engineIdentifierV1Schema,
});

export const runtimeFontSelectionV1Schema = z.union([
  catalogRuntimeFontSelectionV1Schema,
  projectCustomRuntimeFontSelectionV1Schema,
]);

export const templateRuntimeContextV1Schema = strictJsonObject({
  inputValues: z.record(engineIdentifierV1Schema, runtimeInputValueV1Schema),
  themeOverrides: z.record(declaredThemeTokenNameV1Schema, colorHexV1Schema),
  fontSelections: z.record(
    engineIdentifierV1Schema,
    runtimeFontSelectionV1Schema,
  ),
  aspectVariantId: aspectVariantIdV1Schema.optional(),
  durationVariantId: durationVariantIdV1Schema.optional(),
});

export type RuntimeTextValueV1 = z.output<typeof runtimeTextValueV1Schema>;
export type RuntimeImageValueV1 = z.output<typeof runtimeImageValueV1Schema>;
export type RuntimeVideoValueV1 = z.output<typeof runtimeVideoValueV1Schema>;
export type RuntimeAudioValueV1 = z.output<typeof runtimeAudioValueV1Schema>;
export type RuntimeColorValueV1 = z.output<typeof runtimeColorValueV1Schema>;
export type RuntimeInputValueV1 = z.output<typeof runtimeInputValueV1Schema>;
export type RuntimeFontSelectionV1 = z.output<
  typeof runtimeFontSelectionV1Schema
>;

export interface TemplateRuntimeContextV1 {
  readonly inputValues: Record<string, RuntimeInputValueV1>;
  readonly themeOverrides: Record<string, ColorHexV1>;
  readonly fontSelections: Record<string, RuntimeFontSelectionV1>;
  readonly aspectVariantId?: AspectVariantIdV1;
  readonly durationVariantId?: DurationVariantIdV1;
}

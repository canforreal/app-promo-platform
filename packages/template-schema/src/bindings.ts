import { z } from "zod";

import { colorHexV1Schema } from "./colors.js";
import { isPlainJsonRecord } from "./json.js";
import { inputIdSchema } from "./inputs.js";
import { inputTextValueSchema } from "./primitives.js";
import { themeTokenIdSchema } from "./theme.js";

const plainJsonValueSourceSchema = z.custom<Record<string, unknown>>(
  isPlainJsonRecord,
  { message: "Value source must be a plain JSON object" },
);

const staticTextValueSourceV1ObjectSchema = z.strictObject({
  kind: z.literal("static"),
  value: inputTextValueSchema,
});

const staticColorValueSourceV1ObjectSchema = z.strictObject({
  kind: z.literal("static"),
  value: colorHexV1Schema,
});

const inputValueSourceV1ObjectSchema = z.strictObject({
  kind: z.literal("input"),
  inputId: inputIdSchema,
});

const themeValueSourceV1ObjectSchema = z.strictObject({
  kind: z.literal("theme"),
  token: themeTokenIdSchema,
});

export const staticTextValueSourceV1Schema = plainJsonValueSourceSchema.pipe(
  staticTextValueSourceV1ObjectSchema,
);
export const staticColorValueSourceV1Schema = plainJsonValueSourceSchema.pipe(
  staticColorValueSourceV1ObjectSchema,
);
export const inputValueSourceV1Schema = plainJsonValueSourceSchema.pipe(
  inputValueSourceV1ObjectSchema,
);
export const themeValueSourceV1Schema = plainJsonValueSourceSchema.pipe(
  themeValueSourceV1ObjectSchema,
);

export const textValueSourceV1Schema = plainJsonValueSourceSchema.pipe(
  z.discriminatedUnion("kind", [
    staticTextValueSourceV1ObjectSchema,
    inputValueSourceV1ObjectSchema,
  ]),
);

export const colorValueSourceV1Schema = plainJsonValueSourceSchema.pipe(
  z.discriminatedUnion("kind", [
    staticColorValueSourceV1ObjectSchema,
    inputValueSourceV1ObjectSchema,
    themeValueSourceV1ObjectSchema,
  ]),
);

export type StaticTextValueSourceV1 = z.output<
  typeof staticTextValueSourceV1Schema
>;
export type StaticColorValueSourceV1 = z.output<
  typeof staticColorValueSourceV1Schema
>;
export type InputValueSourceV1 = z.output<typeof inputValueSourceV1Schema>;
export type ThemeValueSourceV1 = z.output<typeof themeValueSourceV1Schema>;
export type TextValueSourceV1 = z.output<typeof textValueSourceV1Schema>;
export type ColorValueSourceV1 = z.output<typeof colorValueSourceV1Schema>;

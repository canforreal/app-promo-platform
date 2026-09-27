import { z } from "zod";

import {
  colorValueSourceV1Schema,
  textValueSourceV1Schema,
} from "./bindings.js";
import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { dependencyIdSchema } from "./dependencies.js";
import { inputIdSchema } from "./inputs.js";
import { isPlainJsonRecord } from "./json.js";
import { createLayerFoundationV1Schema } from "./layer-common.js";

const finiteNumberSchema = z.number().finite();

export const fontWeightV1Schema = z.union([
  z.literal(100),
  z.literal(200),
  z.literal(300),
  z.literal(400),
  z.literal(500),
  z.literal(600),
  z.literal(700),
  z.literal(800),
  z.literal(900),
]);
export const textAlignV1Schema = z.enum(["left", "center", "right"]);
export const verticalAlignV1Schema = z.enum(["top", "middle", "bottom"]);
export const textOverflowV1Schema = z.enum(["shrink", "clip", "ellipsis"]);

const enabledTypewriterCursorV1ObjectSchema = z.strictObject({
  enabled: z.literal(true),
  blinkIntervalMs: z.int().min(50).max(5_000),
});

const disabledTypewriterCursorV1ObjectSchema = z.strictObject({
  enabled: z.literal(false),
});

export const typewriterCursorV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Typewriter cursor must be a plain JSON object",
  })
  .pipe(
    z.discriminatedUnion("enabled", [
      enabledTypewriterCursorV1ObjectSchema,
      disabledTypewriterCursorV1ObjectSchema,
    ]),
  );

export const typewriterTextRevealV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Text reveal must be a plain JSON object",
  })
  .pipe(
    z.strictObject({
      type: z.literal("typewriter"),
      startMs: z.int().min(0),
      charactersPerSecond: finiteNumberSchema.positive().max(1_000),
      cursor: typewriterCursorV1Schema,
    }),
  );

export const textLayerFoundationV1Schema = createLayerFoundationV1Schema(
  "text",
  {
    content: textValueSourceV1Schema,
    fontDependencyId: dependencyIdSchema,
    fontInputId: inputIdSchema.optional(),
    fontSize: finiteNumberSchema.positive(),
    fontWeight: fontWeightV1Schema,
    lineHeight: finiteNumberSchema.positive(),
    letterSpacing: finiteNumberSchema,
    textAlign: textAlignV1Schema,
    verticalAlign: verticalAlignV1Schema,
    color: colorValueSourceV1Schema,
    overflow: textOverflowV1Schema,
    maxLines: z
      .int()
      .min(1)
      .max(TEMPLATE_SCHEMA_LIMITS.textInputLines)
      .optional(),
    minFontSize: finiteNumberSchema.positive().optional(),
    textReveal: typewriterTextRevealV1Schema.optional(),
  },
).superRefine((layer, context) => {
  if (layer.overflow === "shrink" && layer.minFontSize === undefined) {
    context.addIssue({
      code: "custom",
      path: ["minFontSize"],
      message: "minFontSize is required when overflow is shrink",
    });
  }
  if (layer.overflow !== "shrink" && layer.minFontSize !== undefined) {
    context.addIssue({
      code: "custom",
      path: ["minFontSize"],
      message: "minFontSize must be absent unless overflow is shrink",
    });
  }
  if (layer.minFontSize !== undefined && layer.minFontSize > layer.fontSize) {
    context.addIssue({
      code: "custom",
      path: ["minFontSize"],
      message: "minFontSize must not exceed fontSize",
    });
  }
  if (
    layer.textReveal !== undefined &&
    layer.activeRange !== undefined &&
    (layer.textReveal.startMs < layer.activeRange.startMs ||
      layer.textReveal.startMs > layer.activeRange.endMs)
  ) {
    context.addIssue({
      code: "custom",
      path: ["textReveal", "startMs"],
      message: "textReveal startMs must lie inside the layer activeRange",
    });
  }
});

export type FontWeightV1 = z.output<typeof fontWeightV1Schema>;
export type TextAlignV1 = z.output<typeof textAlignV1Schema>;
export type VerticalAlignV1 = z.output<typeof verticalAlignV1Schema>;
export type TextOverflowV1 = z.output<typeof textOverflowV1Schema>;
export type TypewriterCursorV1 = z.output<typeof typewriterCursorV1Schema>;
export type TypewriterTextRevealV1 = z.output<
  typeof typewriterTextRevealV1Schema
>;
export type TextLayerFoundationV1 = z.output<
  typeof textLayerFoundationV1Schema
>;

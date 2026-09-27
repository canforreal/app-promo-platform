import { z } from "zod";

import { blurAmountV1Schema } from "./animation.js";
import { colorValueSourceV1Schema } from "./bindings.js";
import { isPlainJsonRecord } from "./json.js";
import { createLayerFoundationV1Schema } from "./layer-common.js";

const finiteNumberSchema = z.number().finite();

const glowEffectV1ObjectSchema = z.strictObject({
  type: z.literal("glow"),
  color: colorValueSourceV1Schema,
  intensity: finiteNumberSchema.min(0).max(1),
  blur: blurAmountV1Schema,
});

const grainEffectV1ObjectSchema = z.strictObject({
  type: z.literal("grain"),
  amount: finiteNumberSchema.min(0).max(1),
  seed: z.int().min(0).max(2_147_483_647),
});

const dotPatternEffectV1ObjectSchema = z.strictObject({
  type: z.literal("dotPattern"),
  color: colorValueSourceV1Schema,
  spacing: finiteNumberSchema.positive().max(1_000),
  radius: finiteNumberSchema.positive().max(500),
  opacity: finiteNumberSchema.min(0).max(1),
});

const gridPatternEffectV1ObjectSchema = z.strictObject({
  type: z.literal("gridPattern"),
  color: colorValueSourceV1Schema,
  spacing: finiteNumberSchema.positive().max(1_000),
  lineWidth: finiteNumberSchema.positive().max(100),
  opacity: finiteNumberSchema.min(0).max(1),
});

export const effectV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Effect must be a plain JSON object",
  })
  .pipe(
    z.discriminatedUnion("type", [
      glowEffectV1ObjectSchema,
      grainEffectV1ObjectSchema,
      dotPatternEffectV1ObjectSchema,
      gridPatternEffectV1ObjectSchema,
    ]),
  );

export const effectLayerFoundationV1Schema = createLayerFoundationV1Schema(
  "effect",
  { effect: effectV1Schema },
);

export type GlowEffectV1 = z.output<typeof glowEffectV1ObjectSchema>;
export type GrainEffectV1 = z.output<typeof grainEffectV1ObjectSchema>;
export type DotPatternEffectV1 = z.output<
  typeof dotPatternEffectV1ObjectSchema
>;
export type GridPatternEffectV1 = z.output<
  typeof gridPatternEffectV1ObjectSchema
>;
export type EffectV1 = z.output<typeof effectV1Schema>;
export type EffectLayerFoundationV1 = z.output<
  typeof effectLayerFoundationV1Schema
>;

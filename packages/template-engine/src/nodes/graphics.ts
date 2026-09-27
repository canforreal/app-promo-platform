import {
  cardShadowPresetV1Schema,
  colorHexV1Schema,
  shapeTypeV1Schema,
} from "@app-promo/template-schema";
import { z } from "zod";

import {
  finiteNumberSchema,
  strictJsonObject,
  unitIntervalSchema,
} from "../schema-utils.js";
import { resolvedVisualNodeCommonShape } from "./common.js";

const glowEffectV1Schema = strictJsonObject({
  type: z.literal("glow"),
  color: colorHexV1Schema,
  intensity: unitIntervalSchema,
  blur: finiteNumberSchema.min(0).max(500),
});
const grainEffectV1Schema = strictJsonObject({
  type: z.literal("grain"),
  amount: unitIntervalSchema,
  seed: z.int().min(0).max(2_147_483_647),
});
const dotPatternEffectV1Schema = strictJsonObject({
  type: z.literal("dotPattern"),
  color: colorHexV1Schema,
  spacing: finiteNumberSchema.positive().max(1_000),
  radius: finiteNumberSchema.positive().max(500),
  opacity: unitIntervalSchema,
});
const gridPatternEffectV1Schema = strictJsonObject({
  type: z.literal("gridPattern"),
  color: colorHexV1Schema,
  spacing: finiteNumberSchema.positive().max(1_000),
  lineWidth: finiteNumberSchema.positive().max(100),
  opacity: unitIntervalSchema,
});

export const resolvedEffectV1Schema = z.union([
  glowEffectV1Schema,
  grainEffectV1Schema,
  dotPatternEffectV1Schema,
  gridPatternEffectV1Schema,
]);

export const resolvedShapeNodeV1Schema = strictJsonObject({
  ...resolvedVisualNodeCommonShape,
  type: z.literal("shape"),
  shape: shapeTypeV1Schema,
  fill: colorHexV1Schema,
  stroke: colorHexV1Schema.nullable(),
  strokeWidth: finiteNumberSchema.min(0).nullable(),
  cornerRadius: finiteNumberSchema.min(0).nullable(),
});

export const resolvedCardNodeV1Schema = strictJsonObject({
  ...resolvedVisualNodeCommonShape,
  type: z.literal("card"),
  background: colorHexV1Schema,
  borderRadius: finiteNumberSchema.min(0),
  borderColor: colorHexV1Schema.nullable(),
  borderWidth: finiteNumberSchema.min(0).nullable(),
  shadowPreset: cardShadowPresetV1Schema.nullable(),
});

export const resolvedEffectNodeV1Schema = strictJsonObject({
  ...resolvedVisualNodeCommonShape,
  type: z.literal("effect"),
  effect: resolvedEffectV1Schema,
});

export type ResolvedEffectV1 = z.output<typeof resolvedEffectV1Schema>;
export type ResolvedShapeNodeV1 = z.output<typeof resolvedShapeNodeV1Schema>;
export type ResolvedCardNodeV1 = z.output<typeof resolvedCardNodeV1Schema>;
export type ResolvedEffectNodeV1 = z.output<typeof resolvedEffectNodeV1Schema>;

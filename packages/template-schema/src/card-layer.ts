import { z } from "zod";

import { colorValueSourceV1Schema } from "./bindings.js";
import { createLayerFoundationV1Schema } from "./layer-common.js";

export const cardShadowPresetV1Schema = z.enum([
  "none",
  "sm",
  "md",
  "lg",
  "glow",
]);

export const cardLayerFoundationV1Schema = createLayerFoundationV1Schema(
  "card",
  {
    background: colorValueSourceV1Schema,
    borderRadius: z.number().finite().min(0),
    borderColor: colorValueSourceV1Schema.optional(),
    borderWidth: z.number().finite().min(0).optional(),
    shadowPreset: cardShadowPresetV1Schema.optional(),
  },
);

export type CardShadowPresetV1 = z.output<typeof cardShadowPresetV1Schema>;
export type CardLayerFoundationV1 = z.output<
  typeof cardLayerFoundationV1Schema
>;

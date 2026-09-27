import { z } from "zod";

import { createLayerFoundationV1Schema } from "./layer-common.js";
import { imageSourceV1Schema, layerMediaFitV1Schema } from "./media-source.js";

export const imageMaskV1Schema = z.enum(["roundedRect", "circle"]);

export const imageLayerFoundationV1Schema = createLayerFoundationV1Schema(
  "image",
  {
    source: imageSourceV1Schema,
    fit: layerMediaFitV1Schema,
    borderRadius: z.number().finite().min(0).max(8_192).optional(),
    mask: imageMaskV1Schema.optional(),
  },
);

export type ImageMaskV1 = z.output<typeof imageMaskV1Schema>;
export type ImageLayerFoundationV1 = z.output<
  typeof imageLayerFoundationV1Schema
>;

import { z } from "zod";

import { createLayerFoundationV1Schema } from "./layer-common.js";
import { layerMediaFitV1Schema, videoSourceV1Schema } from "./media-source.js";

export const videoLayerFoundationV1Schema = createLayerFoundationV1Schema(
  "video",
  {
    source: videoSourceV1Schema,
    fit: layerMediaFitV1Schema,
    startOffsetMs: z.int().min(0).default(0),
    loop: z.boolean().default(false),
    muted: z.boolean().default(true),
  },
);

export type VideoLayerFoundationV1 = z.output<
  typeof videoLayerFoundationV1Schema
>;

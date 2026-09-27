import { z } from "zod";

import { cardLayerFoundationV1Schema } from "./card-layer.js";
import { deviceLayerFoundationV1Schema } from "./device-layer.js";
import { effectLayerFoundationV1Schema } from "./effect-layer.js";
import { groupLayerFoundationV1Schema } from "./group-layer.js";
import { imageLayerFoundationV1Schema } from "./image-layer.js";
import { shapeLayerFoundationV1Schema } from "./shape-layer.js";
import { textLayerFoundationV1Schema } from "./text-layer.js";
import { videoLayerFoundationV1Schema } from "./video-layer.js";

export const preAnimationLayerFoundationV1Schema = z.union([
  textLayerFoundationV1Schema,
  imageLayerFoundationV1Schema,
  videoLayerFoundationV1Schema,
  shapeLayerFoundationV1Schema,
  deviceLayerFoundationV1Schema,
  cardLayerFoundationV1Schema,
  effectLayerFoundationV1Schema,
  groupLayerFoundationV1Schema,
]);

export type PreAnimationLayerFoundationV1 = z.output<
  typeof preAnimationLayerFoundationV1Schema
>;

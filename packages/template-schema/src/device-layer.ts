import { z } from "zod";

import { dependencyIdSchema } from "./dependencies.js";
import { createLayerFoundationV1Schema } from "./layer-common.js";
import {
  deviceScreenSourceV1Schema,
  layerMediaFitV1Schema,
} from "./media-source.js";

export const deviceLayerFoundationV1Schema = createLayerFoundationV1Schema(
  "device",
  {
    deviceDependencyId: dependencyIdSchema,
    screenSource: deviceScreenSourceV1Schema,
    screenFit: layerMediaFitV1Schema,
  },
);

export type DeviceLayerFoundationV1 = z.output<
  typeof deviceLayerFoundationV1Schema
>;

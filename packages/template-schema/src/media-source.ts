import { z } from "zod";

import { dependencyIdSchema } from "./dependencies.js";
import { inputValueSourceV1Schema } from "./bindings.js";
import { isPlainJsonRecord } from "./json.js";

const assetMediaSourceV1ObjectSchema = z.strictObject({
  kind: z.literal("asset"),
  dependencyId: dependencyIdSchema,
});

export const assetMediaSourceV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Asset source must be a plain JSON object",
  })
  .pipe(assetMediaSourceV1ObjectSchema);

export const managedMediaSourceV1Schema = z.union([
  inputValueSourceV1Schema,
  assetMediaSourceV1Schema,
]);

export const imageSourceV1Schema = managedMediaSourceV1Schema;
export const videoSourceV1Schema = managedMediaSourceV1Schema;
export const deviceScreenSourceV1Schema = managedMediaSourceV1Schema;
export const layerMediaFitV1Schema = z.enum(["cover", "contain", "fill"]);

export type AssetMediaSourceV1 = z.output<typeof assetMediaSourceV1Schema>;
export type ManagedMediaSourceV1 = z.output<typeof managedMediaSourceV1Schema>;
export type ImageSourceV1 = z.output<typeof imageSourceV1Schema>;
export type VideoSourceV1 = z.output<typeof videoSourceV1Schema>;
export type DeviceScreenSourceV1 = z.output<typeof deviceScreenSourceV1Schema>;
export type LayerMediaFitV1 = z.output<typeof layerMediaFitV1Schema>;

import { z } from "zod";

import {
  engineExactSemVerV1Schema,
  engineIdentifierV1Schema,
} from "./identifiers.js";
import { strictJsonObject } from "./schema-utils.js";

const mediaTypeV1Schema = z.enum(["image", "video", "audio"]);

const templateDependencyFontRefV1Schema = strictJsonObject({
  source: z.literal("templateDependency"),
  dependencyId: engineIdentifierV1Schema,
  resourceId: engineIdentifierV1Schema,
  version: engineExactSemVerV1Schema,
});
const catalogFontRefV1Schema = strictJsonObject({
  source: z.literal("catalog"),
  fontId: engineIdentifierV1Schema,
  version: engineExactSemVerV1Schema,
});
const projectCustomFontRefV1Schema = strictJsonObject({
  source: z.literal("projectCustom"),
  fontId: engineIdentifierV1Schema,
  assetId: engineIdentifierV1Schema,
});

export const resolvedFontRefV1Schema = z.union([
  templateDependencyFontRefV1Schema,
  catalogFontRefV1Schema,
  projectCustomFontRefV1Schema,
]);

export const runtimeMediaRefV1Schema = strictJsonObject({
  mediaId: engineIdentifierV1Schema,
  mediaType: mediaTypeV1Schema,
});

const templateAssetMediaSourceV1Schema = strictJsonObject({
  source: z.literal("templateAsset"),
  dependencyId: engineIdentifierV1Schema,
  resourceId: engineIdentifierV1Schema,
  version: engineExactSemVerV1Schema,
  mediaType: mediaTypeV1Schema,
});
const runtimeMediaSourceV1Schema = strictJsonObject({
  source: z.literal("runtimeMedia"),
  media: runtimeMediaRefV1Schema,
});

export const resolvedMediaSourceV1Schema = z.union([
  templateAssetMediaSourceV1Schema,
  runtimeMediaSourceV1Schema,
]);

export const resolvedDeviceRefV1Schema = strictJsonObject({
  dependencyId: engineIdentifierV1Schema,
  resourceId: engineIdentifierV1Schema,
  version: engineExactSemVerV1Schema,
});

export type ResolvedFontRefV1 = z.output<typeof resolvedFontRefV1Schema>;
export type RuntimeMediaRefV1 = z.output<typeof runtimeMediaRefV1Schema>;
export type ResolvedMediaSourceV1 = z.output<
  typeof resolvedMediaSourceV1Schema
>;
export type ResolvedDeviceRefV1 = z.output<typeof resolvedDeviceRefV1Schema>;

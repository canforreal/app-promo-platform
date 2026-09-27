import {
  imageMaskV1Schema,
  layerMediaFitV1Schema,
} from "@app-promo/template-schema";
import { z } from "zod";

import {
  resolvedDeviceRefV1Schema,
  resolvedMediaSourceV1Schema,
} from "../references.js";
import { finiteNumberSchema, strictJsonObject } from "../schema-utils.js";
import { resolvedVisualNodeCommonShape } from "./common.js";

export const resolvedImageMaskV1Schema = imageMaskV1Schema;

export const resolvedImageNodeV1Schema = strictJsonObject({
  ...resolvedVisualNodeCommonShape,
  type: z.literal("image"),
  source: resolvedMediaSourceV1Schema,
  fit: layerMediaFitV1Schema,
  borderRadius: finiteNumberSchema.min(0).max(8_192).nullable(),
  mask: resolvedImageMaskV1Schema.nullable(),
});

export const resolvedVideoNodeV1Schema = strictJsonObject({
  ...resolvedVisualNodeCommonShape,
  type: z.literal("video"),
  source: resolvedMediaSourceV1Schema,
  fit: layerMediaFitV1Schema,
  requestedPlaybackMs: finiteNumberSchema.min(0),
  loop: z.boolean(),
  muted: z.boolean(),
});

export const resolvedDeviceScreenPlaybackV1Schema = strictJsonObject({
  requestedPlaybackMs: finiteNumberSchema.min(0),
  loop: z.boolean(),
  muted: z.boolean(),
});

function resolvedMediaType(
  source: z.output<typeof resolvedMediaSourceV1Schema>,
): "image" | "video" | "audio" {
  return source.source === "templateAsset"
    ? source.mediaType
    : source.media.mediaType;
}

export const resolvedDeviceNodeV1Schema = strictJsonObject({
  ...resolvedVisualNodeCommonShape,
  type: z.literal("device"),
  device: resolvedDeviceRefV1Schema,
  screenSource: resolvedMediaSourceV1Schema,
  screenFit: layerMediaFitV1Schema,
  screenPlayback: resolvedDeviceScreenPlaybackV1Schema.nullable(),
}).superRefine((node, context) => {
  const mediaType = resolvedMediaType(node.screenSource);
  if (mediaType === "audio") {
    context.addIssue({
      code: "custom",
      path: ["screenSource"],
      message: "Device screen source must be image or video media",
    });
    return;
  }
  if (mediaType === "image" && node.screenPlayback !== null) {
    context.addIssue({
      code: "custom",
      path: ["screenPlayback"],
      message: "Image device screen must have null playback state",
    });
  }
  if (mediaType === "video" && node.screenPlayback === null) {
    context.addIssue({
      code: "custom",
      path: ["screenPlayback"],
      message: "Video device screen requires playback state",
    });
  }
});

export type ResolvedImageMaskV1 = z.output<typeof resolvedImageMaskV1Schema>;
export type ResolvedImageNodeV1 = z.output<typeof resolvedImageNodeV1Schema>;
export type ResolvedVideoNodeV1 = z.output<typeof resolvedVideoNodeV1Schema>;
export type ResolvedDeviceScreenPlaybackV1 = z.output<
  typeof resolvedDeviceScreenPlaybackV1Schema
>;
export type ResolvedDeviceNodeV1 = z.output<typeof resolvedDeviceNodeV1Schema>;

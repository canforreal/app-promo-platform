import { transitionTypeV1Schema } from "@app-promo/template-schema";
import { z } from "zod";

import { SCENE_GRAPH_VERSION } from "./constants.js";
import {
  engineExactSemVerV1Schema,
  engineIdentifierV1Schema,
} from "./identifiers.js";
import { resolvedVisualNodeV1Schema } from "./nodes/index.js";
import { resolvedMediaSourceV1Schema } from "./references.js";
import {
  finiteNumberSchema,
  positiveFiniteNumberSchema,
  strictJsonObject,
  unitIntervalSchema,
} from "./schema-utils.js";

export const resolvedCanvasV1Schema = strictJsonObject({
  width: z.int().positive(),
  height: z.int().positive(),
});

/** layers contains only active, visible, non-group visual nodes in draw order. */
export const resolvedActiveSceneV1Schema = strictJsonObject({
  sceneId: engineIdentifierV1Schema,
  localTimeMs: finiteNumberSchema,
  globalStartMs: finiteNumberSchema.min(0),
  durationMs: positiveFiniteNumberSchema,
  layers: z.array(resolvedVisualNodeV1Schema),
});

export const resolvedTransitionV1Schema = strictJsonObject({
  type: transitionTypeV1Schema,
  fromSceneId: engineIdentifierV1Schema,
  toSceneId: engineIdentifierV1Schema,
  rawProgress: unitIntervalSchema,
  easedProgress: unitIntervalSchema,
});

export const resolvedAudioTrackV1Schema = strictJsonObject({
  audioTrackId: engineIdentifierV1Schema,
  source: resolvedMediaSourceV1Schema,
  requestedPlaybackMs: finiteNumberSchema.min(0),
  gain: unitIntervalSchema,
  loop: z.boolean(),
});

export const resolvedSceneGraphV1Schema = strictJsonObject({
  sceneGraphVersion: z.literal(SCENE_GRAPH_VERSION),
  templateId: engineIdentifierV1Schema,
  templateVersion: engineExactSemVerV1Schema,
  timeMs: finiteNumberSchema.min(0),
  totalDurationMs: positiveFiniteNumberSchema,
  canvas: resolvedCanvasV1Schema,
  activeScenes: z.array(resolvedActiveSceneV1Schema),
  transition: resolvedTransitionV1Schema.nullable(),
  audio: z.array(resolvedAudioTrackV1Schema),
}).superRefine((graph, context) => {
  if (graph.timeMs > graph.totalDurationMs) {
    context.addIssue({
      code: "custom",
      path: ["timeMs"],
      message: "timeMs must not exceed totalDurationMs",
    });
  }
});

export type ResolvedCanvasV1 = z.output<typeof resolvedCanvasV1Schema>;
export type ResolvedActiveSceneV1 = z.output<
  typeof resolvedActiveSceneV1Schema
>;
export type ResolvedTransitionV1 = z.output<typeof resolvedTransitionV1Schema>;
export type ResolvedAudioTrackV1 = z.output<typeof resolvedAudioTrackV1Schema>;
export type ResolvedSceneGraphV1 = z.output<typeof resolvedSceneGraphV1Schema>;

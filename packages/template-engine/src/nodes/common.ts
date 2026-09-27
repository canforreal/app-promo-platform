import { z } from "zod";

import {
  engineIdentifierV1Schema,
  resolvedVisualNodeTypeV1Schema,
} from "../identifiers.js";
import { matrix2DV1Schema } from "../matrix.js";
import {
  finiteNumberSchema,
  positiveFiniteNumberSchema,
  strictJsonObject,
  unitIntervalSchema,
} from "../schema-utils.js";

export const resolvedVisualNodeCommonShape = {
  sceneId: engineIdentifierV1Schema,
  layerId: engineIdentifierV1Schema,
  width: positiveFiniteNumberSchema,
  height: positiveFiniteNumberSchema,
  worldTransform: matrix2DV1Schema,
  opacity: unitIntervalSchema,
  blur: finiteNumberSchema.min(0).max(500),
} as const;

export const resolvedVisualNodeBaseV1Schema = strictJsonObject({
  ...resolvedVisualNodeCommonShape,
  type: resolvedVisualNodeTypeV1Schema,
});

/** Each node's local renderer bounds are [0,width] x [0,height]. */
export type ResolvedVisualNodeBaseV1 = z.output<
  typeof resolvedVisualNodeBaseV1Schema
>;

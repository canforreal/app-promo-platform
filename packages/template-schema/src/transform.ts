import { z } from "zod";

import { isPlainJsonRecord } from "./json.js";

const finiteNumberSchema = z.number().finite();

export const transformV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Transform must be a plain JSON object",
  })
  .pipe(
    z.strictObject({
      x: finiteNumberSchema,
      y: finiteNumberSchema,
      width: finiteNumberSchema.positive(),
      height: finiteNumberSchema.positive(),
      scaleX: finiteNumberSchema.positive().max(100).default(1),
      scaleY: finiteNumberSchema.positive().max(100).default(1),
      rotationDeg: finiteNumberSchema.default(0),
      anchorX: finiteNumberSchema.min(0).max(1).default(0.5),
      anchorY: finiteNumberSchema.min(0).max(1).default(0.5),
    }),
  );

export type TransformV1 = z.output<typeof transformV1Schema>;

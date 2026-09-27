import { z } from "zod";

import { finiteNumberSchema, strictJsonObject } from "./schema-utils.js";

/**
 * Column-vector affine matrix:
 * | a c tx |   x' = a*x + c*y + tx
 * | b d ty |   y' = b*x + d*y + ty
 * | 0 0  1 |
 */
export const matrix2DV1Schema = strictJsonObject({
  a: finiteNumberSchema,
  b: finiteNumberSchema,
  c: finiteNumberSchema,
  d: finiteNumberSchema,
  tx: finiteNumberSchema,
  ty: finiteNumberSchema,
});

export type Matrix2DV1 = z.output<typeof matrix2DV1Schema>;

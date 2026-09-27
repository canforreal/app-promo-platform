import { z } from "zod";

import { colorValueSourceV1Schema } from "./bindings.js";
import { createLayerFoundationV1Schema } from "./layer-common.js";

export const shapeTypeV1Schema = z.enum(["rectangle", "ellipse", "line"]);

export const shapeLayerFoundationV1Schema = createLayerFoundationV1Schema(
  "shape",
  {
    shape: shapeTypeV1Schema,
    fill: colorValueSourceV1Schema,
    stroke: colorValueSourceV1Schema.optional(),
    strokeWidth: z.number().finite().min(0).optional(),
    cornerRadius: z.number().finite().min(0).optional(),
  },
).superRefine((layer, context) => {
  if (layer.shape !== "rectangle" && layer.cornerRadius !== undefined) {
    context.addIssue({
      code: "custom",
      path: ["cornerRadius"],
      message: "cornerRadius is allowed only for rectangle shapes",
    });
  }
});

export type ShapeTypeV1 = z.output<typeof shapeTypeV1Schema>;
export type ShapeLayerFoundationV1 = z.output<
  typeof shapeLayerFoundationV1Schema
>;

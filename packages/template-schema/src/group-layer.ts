import { z } from "zod";

import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import {
  createLayerFoundationV1Schema,
  layerIdSchema,
} from "./layer-common.js";

export const groupLayerFoundationV1Schema = createLayerFoundationV1Schema(
  "group",
  {
    childLayerIds: z
      .array(layerIdSchema)
      .min(1)
      .max(TEMPLATE_SCHEMA_LIMITS.groupChildLayers),
  },
).superRefine((layer, context) => {
  const firstIndexById = new Map<string, number>();

  layer.childLayerIds.forEach((childLayerId, index) => {
    const firstIndex = firstIndexById.get(childLayerId);
    if (firstIndex !== undefined) {
      context.addIssue({
        code: "custom",
        path: ["childLayerIds", index],
        message: `Duplicate child layer id; first declared at index ${firstIndex}`,
      });
    } else {
      firstIndexById.set(childLayerId, index);
    }

    if (childLayerId === layer.id) {
      context.addIssue({
        code: "custom",
        path: ["childLayerIds", index],
        message: "Group must not reference itself",
      });
    }
  });
});

export type GroupLayerFoundationV1 = z.output<
  typeof groupLayerFoundationV1Schema
>;

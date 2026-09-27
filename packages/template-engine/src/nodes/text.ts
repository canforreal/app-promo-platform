import {
  colorHexV1Schema,
  fontWeightV1Schema,
  textAlignV1Schema,
  textOverflowV1Schema,
  verticalAlignV1Schema,
} from "@app-promo/template-schema";
import { z } from "zod";

import { resolvedFontRefV1Schema } from "../references.js";
import {
  finiteNumberSchema,
  positiveFiniteNumberSchema,
  strictJsonObject,
} from "../schema-utils.js";
import { resolvedVisualNodeCommonShape } from "./common.js";

export const resolvedTextNodeV1Schema = strictJsonObject({
  ...resolvedVisualNodeCommonShape,
  type: z.literal("text"),
  fullText: z.string(),
  visibleText: z.string(),
  cursorVisible: z.boolean(),
  font: resolvedFontRefV1Schema,
  fontSize: positiveFiniteNumberSchema,
  fontWeight: fontWeightV1Schema,
  lineHeight: positiveFiniteNumberSchema,
  letterSpacing: finiteNumberSchema,
  textAlign: textAlignV1Schema,
  verticalAlign: verticalAlignV1Schema,
  color: colorHexV1Schema,
  overflow: textOverflowV1Schema,
  maxLines: z.int().min(1).max(50).nullable(),
  minFontSize: positiveFiniteNumberSchema.nullable(),
});

export type ResolvedTextNodeV1 = z.output<typeof resolvedTextNodeV1Schema>;

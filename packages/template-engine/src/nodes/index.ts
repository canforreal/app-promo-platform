import { z } from "zod";

import {
  resolvedCardNodeV1Schema,
  resolvedEffectNodeV1Schema,
  resolvedShapeNodeV1Schema,
} from "./graphics.js";
import {
  resolvedDeviceNodeV1Schema,
  resolvedImageNodeV1Schema,
  resolvedVideoNodeV1Schema,
} from "./media.js";
import { resolvedTextNodeV1Schema } from "./text.js";

export {
  resolvedVisualNodeBaseV1Schema,
  type ResolvedVisualNodeBaseV1,
} from "./common.js";
export {
  resolvedCardNodeV1Schema,
  resolvedEffectNodeV1Schema,
  resolvedEffectV1Schema,
  resolvedShapeNodeV1Schema,
  type ResolvedCardNodeV1,
  type ResolvedEffectNodeV1,
  type ResolvedEffectV1,
  type ResolvedShapeNodeV1,
} from "./graphics.js";
export {
  resolvedDeviceNodeV1Schema,
  resolvedDeviceScreenPlaybackV1Schema,
  resolvedImageMaskV1Schema,
  resolvedImageNodeV1Schema,
  resolvedVideoNodeV1Schema,
  type ResolvedDeviceNodeV1,
  type ResolvedDeviceScreenPlaybackV1,
  type ResolvedImageMaskV1,
  type ResolvedImageNodeV1,
  type ResolvedVideoNodeV1,
} from "./media.js";
export { resolvedTextNodeV1Schema, type ResolvedTextNodeV1 } from "./text.js";

export const resolvedVisualNodeV1Schema = z.union([
  resolvedTextNodeV1Schema,
  resolvedImageNodeV1Schema,
  resolvedVideoNodeV1Schema,
  resolvedShapeNodeV1Schema,
  resolvedDeviceNodeV1Schema,
  resolvedCardNodeV1Schema,
  resolvedEffectNodeV1Schema,
]);

export type ResolvedVisualNodeV1 = z.output<typeof resolvedVisualNodeV1Schema>;

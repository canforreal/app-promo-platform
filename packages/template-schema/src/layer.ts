import { z } from "zod";

import {
  animationCollectionV1Schema,
  type AnimationTrackV1,
} from "./animation.js";
import { cardLayerFoundationV1Schema } from "./card-layer.js";
import { deviceLayerFoundationV1Schema } from "./device-layer.js";
import { effectLayerFoundationV1Schema } from "./effect-layer.js";
import { groupLayerFoundationV1Schema } from "./group-layer.js";
import { imageLayerFoundationV1Schema } from "./image-layer.js";
import { isPlainJsonRecord } from "./json.js";
import { shapeLayerFoundationV1Schema } from "./shape-layer.js";
import { textLayerFoundationV1Schema } from "./text-layer.js";
import { videoLayerFoundationV1Schema } from "./video-layer.js";

function createAnimationAwareLayerV1Schema<
  TFoundation extends z.ZodType<Record<string, unknown>>,
>(foundationSchema: TFoundation) {
  return z
    .custom<Record<string, unknown>>(isPlainJsonRecord, {
      message: "Layer must be a plain JSON object",
    })
    .transform(
      (
        input,
        context,
      ):
        | (z.output<TFoundation> & {
            animations: readonly AnimationTrackV1[];
          })
        | typeof z.NEVER => {
        const { animations, ...foundation } = input;
        const foundationResult = foundationSchema.safeParse(foundation);
        const animationResult = animationCollectionV1Schema.safeParse(
          animations ?? [],
        );

        if (!foundationResult.success) {
          for (const issue of foundationResult.error.issues) {
            context.addIssue({
              code: "custom",
              path: issue.path,
              message: issue.message,
            });
          }
        }
        if (!animationResult.success) {
          for (const issue of animationResult.error.issues) {
            context.addIssue({
              code: "custom",
              path: ["animations", ...issue.path],
              message: issue.message,
            });
          }
        }
        if (!foundationResult.success || !animationResult.success) {
          return z.NEVER;
        }

        return {
          ...foundationResult.data,
          animations: animationResult.data,
        };
      },
    );
}

export const textLayerV1Schema = createAnimationAwareLayerV1Schema(
  textLayerFoundationV1Schema,
);
export const imageLayerV1Schema = createAnimationAwareLayerV1Schema(
  imageLayerFoundationV1Schema,
);
export const videoLayerV1Schema = createAnimationAwareLayerV1Schema(
  videoLayerFoundationV1Schema,
);
export const shapeLayerV1Schema = createAnimationAwareLayerV1Schema(
  shapeLayerFoundationV1Schema,
);
export const deviceLayerV1Schema = createAnimationAwareLayerV1Schema(
  deviceLayerFoundationV1Schema,
);
export const cardLayerV1Schema = createAnimationAwareLayerV1Schema(
  cardLayerFoundationV1Schema,
);
export const effectLayerV1Schema = createAnimationAwareLayerV1Schema(
  effectLayerFoundationV1Schema,
);
export const groupLayerV1Schema = createAnimationAwareLayerV1Schema(
  groupLayerFoundationV1Schema,
);

export const layerV1Schema = z.union([
  textLayerV1Schema,
  imageLayerV1Schema,
  videoLayerV1Schema,
  shapeLayerV1Schema,
  deviceLayerV1Schema,
  cardLayerV1Schema,
  effectLayerV1Schema,
  groupLayerV1Schema,
]);

export type TextLayerV1 = z.output<typeof textLayerV1Schema>;
export type ImageLayerV1 = z.output<typeof imageLayerV1Schema>;
export type VideoLayerV1 = z.output<typeof videoLayerV1Schema>;
export type ShapeLayerV1 = z.output<typeof shapeLayerV1Schema>;
export type DeviceLayerV1 = z.output<typeof deviceLayerV1Schema>;
export type CardLayerV1 = z.output<typeof cardLayerV1Schema>;
export type EffectLayerV1 = z.output<typeof effectLayerV1Schema>;
export type GroupLayerV1 = z.output<typeof groupLayerV1Schema>;
export type LayerV1 = z.output<typeof layerV1Schema>;

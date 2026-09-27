import type { LayerV1 } from "@app-promo/template-schema";

import type { Matrix2DV1 } from "../matrix.js";

export interface FlattenedVisualLayerStateV1 {
  readonly sceneId: string;
  readonly layerId: string;
  readonly layerType: Exclude<LayerV1["type"], "group">;
  readonly originalSceneIndex: number;
  readonly zIndex: number;
  readonly width: number;
  readonly height: number;
  readonly worldTransform: Matrix2DV1;
  readonly opacity: number;
  readonly blur: number;
}

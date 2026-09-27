import type {
  LayerAspectOverrideV1,
  LayerV1,
  TransformV1,
} from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";
import type { AspectAdjustedLayerBaseV1 } from "./contracts.js";

function mergeTransform(
  base: TransformV1,
  override: LayerAspectOverrideV1["transform"],
): TransformV1 {
  return {
    x: override?.x ?? base.x,
    y: override?.y ?? base.y,
    width: override?.width ?? base.width,
    height: override?.height ?? base.height,
    scaleX: override?.scaleX ?? base.scaleX,
    scaleY: override?.scaleY ?? base.scaleY,
    rotationDeg: override?.rotationDeg ?? base.rotationDeg,
    anchorX: override?.anchorX ?? base.anchorX,
    anchorY: override?.anchorY ?? base.anchorY,
  };
}

export function resolveAspectAdjustedLayerBaseV1(
  layer: LayerV1,
  override?: LayerAspectOverrideV1,
): TemplateEngineResult<AspectAdjustedLayerBaseV1> {
  if (
    layer.type !== "text" &&
    override !== undefined &&
    (override.fontSize !== undefined ||
      override.maxLines !== undefined ||
      override.minFontSize !== undefined)
  ) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          ["layerOverrides", layer.id],
          "Text-only aspect fields cannot apply to a non-text layer",
        ),
      ],
    };
  }

  const common = {
    layerId: layer.id,
    layerType: layer.type,
    transform: mergeTransform(layer.transform, override?.transform),
    visible: override?.visible ?? layer.visible,
  };

  if (layer.type !== "text") return { ok: true, value: common };

  const maxLines = override?.maxLines ?? layer.maxLines;
  const minFontSize = override?.minFontSize ?? layer.minFontSize;

  return {
    ok: true,
    value: {
      ...common,
      fontSize: override?.fontSize ?? layer.fontSize,
      ...(maxLines === undefined ? {} : { maxLines }),
      ...(minFontSize === undefined ? {} : { minFontSize }),
    },
  };
}

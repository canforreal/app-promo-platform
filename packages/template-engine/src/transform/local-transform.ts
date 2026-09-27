import type { TransformV1 } from "@app-promo/template-schema";

import type { EvaluatedLocalAnimationStateV1 } from "../animation/contracts.js";
import type { TemplateEngineResult } from "../errors.js";
import type { Matrix2DV1 } from "../matrix.js";
import { runtimeError } from "../runtime/errors.js";
import {
  clockwiseRotationMatrix2DV1,
  isFiniteMatrix2DV1,
  multiplyMatrix2DV1,
  scaleMatrix2DV1,
  translationMatrix2DV1,
} from "./matrix.js";

export function buildLocalTransformMatrixV1(
  transform: TransformV1,
  evaluated: EvaluatedLocalAnimationStateV1,
): TemplateEngineResult<Matrix2DV1> {
  const { width, height, anchorX, anchorY } = transform;
  if (
    !Number.isFinite(width) ||
    width <= 0 ||
    !Number.isFinite(height) ||
    height <= 0 ||
    !Number.isFinite(anchorX) ||
    anchorX < 0 ||
    anchorX > 1 ||
    !Number.isFinite(anchorY) ||
    anchorY < 0 ||
    anchorY > 1
  ) {
    return {
      ok: false,
      errors: [
        runtimeError(
          "engine_invariant_violation",
          ["transform"],
          "Local geometry invariant failed",
        ),
      ],
    };
  }

  const local = multiplyMatrix2DV1(
    multiplyMatrix2DV1(
      multiplyMatrix2DV1(
        translationMatrix2DV1(evaluated.x, evaluated.y),
        clockwiseRotationMatrix2DV1(evaluated.rotationDeg),
      ),
      scaleMatrix2DV1(evaluated.scaleX, evaluated.scaleY),
    ),
    translationMatrix2DV1(-width * anchorX, -height * anchorY),
  );

  return isFiniteMatrix2DV1(local)
    ? { ok: true, value: local }
    : {
        ok: false,
        errors: [
          runtimeError(
            "engine_invariant_violation",
            ["transform"],
            "Local transform produced a non-finite matrix",
          ),
        ],
      };
}

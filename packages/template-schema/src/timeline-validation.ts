import {
  calculateTemplateTotalDurationMs,
  validateTransitionContextV1,
} from "./transitions.js";
import { validateAudioTrackTimingV1 } from "./audio-track.js";
import { validateDurationVariantContextV1 } from "./duration-variants.js";
import type { SemanticIndexesV1 } from "./reference-validation.js";
import type { TemplateStructureV1 } from "./template.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
} from "./validation.js";

function issue(
  code: TemplateValidationIssue["code"],
  path: readonly (string | number)[],
  message: string,
): TemplateValidationIssue {
  return { code, path, message, severity: "error" };
}

function transitionPath(
  path: readonly (string | number)[],
): readonly (string | number)[] {
  return path[0] === "scenes" ? path : ["transitions", ...path];
}

function validateAspectOverrides(
  template: TemplateStructureV1,
  indexes: SemanticIndexesV1,
): TemplateValidationIssue[] {
  const errors: TemplateValidationIssue[] = [];
  template.aspectVariants.forEach((variant, variantIndex) => {
    Object.entries(variant.layerOverrides).forEach(([layerId, override]) => {
      const basePath = [
        "aspectVariants",
        variantIndex,
        "layerOverrides",
        layerId,
      ] as const;
      const target = indexes.layers.get(layerId)?.layer;
      if (target === undefined) {
        errors.push(
          issue(
            TEMPLATE_VALIDATION_CODES.aspectLayerNotFound,
            basePath,
            `Aspect override target ${layerId} does not exist`,
          ),
        );
        return;
      }

      const hasTextOnlyField =
        override.fontSize !== undefined ||
        override.maxLines !== undefined ||
        override.minFontSize !== undefined;
      if (hasTextOnlyField && target.type !== "text") {
        errors.push(
          issue(
            TEMPLATE_VALIDATION_CODES.aspectOverrideIncompatibleLayer,
            basePath,
            "Text-only aspect fields require a text layer target",
          ),
        );
        return;
      }
      if (target.type === "text") {
        const effectiveFontSize = override.fontSize ?? target.fontSize;
        const effectiveMinFontSize = override.minFontSize ?? target.minFontSize;
        if (
          override.minFontSize !== undefined &&
          target.overflow !== "shrink"
        ) {
          errors.push(
            issue(
              TEMPLATE_VALIDATION_CODES.aspectOverrideIncompatibleLayer,
              [...basePath, "minFontSize"],
              "minFontSize override requires shrink overflow on the target text layer",
            ),
          );
        } else if (
          effectiveMinFontSize !== undefined &&
          effectiveMinFontSize > effectiveFontSize
        ) {
          errors.push(
            issue(
              TEMPLATE_VALIDATION_CODES.aspectOverrideIncompatibleLayer,
              [...basePath, "minFontSize"],
              "Effective minFontSize must not exceed effective fontSize",
            ),
          );
        }
      }
    });
  });
  return errors;
}

function validateVariantLayerTiming(
  template: TemplateStructureV1,
  variantIndex: number,
): TemplateValidationIssue[] {
  const errors: TemplateValidationIssue[] = [];
  const variant = template.durationVariants[variantIndex];
  if (variant === undefined) {
    return errors;
  }
  const durations = variant.sceneDurationsMs as Record<string, number>;
  template.scenes.forEach((scene, sceneIndex) => {
    const durationMs = durations[scene.id];
    if (durationMs === undefined) {
      return;
    }
    scene.layers.forEach((layer, layerIndex) => {
      const layerPath = ["scenes", sceneIndex, "layers", layerIndex] as const;
      if (
        layer.activeRange !== undefined &&
        layer.activeRange.endMs > durationMs
      ) {
        errors.push(
          issue(
            TEMPLATE_VALIDATION_CODES.durationVariantTimingInvalid,
            ["durationVariants", variantIndex, "sceneDurationsMs", scene.id],
            `Variant ${variant.id} makes ${layerPath.join(".")}.activeRange exceed the scene duration`,
          ),
        );
      }
      const minimumTime = layer.activeRange?.startMs ?? 0;
      const maximumTime = Math.min(
        layer.activeRange?.endMs ?? durationMs,
        durationMs,
      );
      layer.animations.forEach((track) => {
        if (
          track.keyframes.some(
            (keyframe) =>
              keyframe.timeMs < minimumTime || keyframe.timeMs > maximumTime,
          )
        ) {
          errors.push(
            issue(
              TEMPLATE_VALIDATION_CODES.durationVariantTimingInvalid,
              ["durationVariants", variantIndex, "sceneDurationsMs", scene.id],
              `Variant ${variant.id} makes an animation keyframe on layer ${layer.id} invalid`,
            ),
          );
        }
      });
      if (
        layer.type === "text" &&
        layer.textReveal !== undefined &&
        (layer.textReveal.startMs < minimumTime ||
          layer.textReveal.startMs > maximumTime)
      ) {
        errors.push(
          issue(
            TEMPLATE_VALIDATION_CODES.durationVariantTimingInvalid,
            ["durationVariants", variantIndex, "sceneDurationsMs", scene.id],
            `Variant ${variant.id} makes textReveal on layer ${layer.id} invalid`,
          ),
        );
      }
    });
  });
  return errors;
}

export function validateTimelineAndVariantsV1(
  template: TemplateStructureV1,
  indexes: SemanticIndexesV1,
): readonly TemplateValidationIssue[] {
  const errors: TemplateValidationIssue[] = [];
  const baseTimeline = validateTransitionContextV1(
    template.scenes,
    template.transitions,
  );
  let baseTotalDurationMs: number | undefined;
  if (!baseTimeline.valid) {
    errors.push(
      ...baseTimeline.errors.map((timelineIssue) => ({
        ...timelineIssue,
        path: transitionPath(timelineIssue.path),
      })),
    );
  } else {
    baseTotalDurationMs = calculateTemplateTotalDurationMs(
      template.scenes,
      template.transitions,
    );
  }

  errors.push(...validateAspectOverrides(template, indexes));

  const variantTotals = new Map<number, number>();
  template.durationVariants.forEach((variant, variantIndex) => {
    const result = validateDurationVariantContextV1(
      variant,
      template.scenes,
      template.transitions,
    );
    if (!result.valid) {
      errors.push(
        ...result.errors.map((variantIssue) => ({
          ...variantIssue,
          code:
            variantIssue.code ===
            TEMPLATE_VALIDATION_CODES.incompleteDurationMap
              ? TEMPLATE_VALIDATION_CODES.durationVariantMissingScene
              : variantIssue.code ===
                  TEMPLATE_VALIDATION_CODES.unknownDurationScene
                ? TEMPLATE_VALIDATION_CODES.durationVariantUnknownScene
                : TEMPLATE_VALIDATION_CODES.durationVariantTimingInvalid,
          path: ["durationVariants", variantIndex, ...variantIssue.path],
        })),
      );
    } else {
      const durations = variant.sceneDurationsMs as Record<string, number>;
      const variantScenes = template.scenes.map((scene) => ({
        id: scene.id,
        durationMs: durations[scene.id] as number,
      }));
      variantTotals.set(
        variantIndex,
        calculateTemplateTotalDurationMs(variantScenes, template.transitions),
      );
      errors.push(...validateVariantLayerTiming(template, variantIndex));
    }
  });

  if (baseTotalDurationMs !== undefined) {
    template.audioTracks.forEach((track, trackIndex) => {
      const result = validateAudioTrackTimingV1(track, baseTotalDurationMs);
      if (!result.valid) {
        errors.push(
          ...result.errors.map((audioIssue) => ({
            ...audioIssue,
            code: TEMPLATE_VALIDATION_CODES.audioTimingInvalid,
            path: ["audioTracks", trackIndex, ...audioIssue.path],
          })),
        );
      }
    });
  }

  for (const [variantIndex, totalDurationMs] of variantTotals) {
    const variant = template.durationVariants[variantIndex];
    template.audioTracks.forEach((track, trackIndex) => {
      const result = validateAudioTrackTimingV1(track, totalDurationMs);
      if (!result.valid) {
        errors.push(
          ...result.errors.map((audioIssue) => ({
            ...audioIssue,
            code: TEMPLATE_VALIDATION_CODES.audioTimingInvalid,
            path: ["audioTracks", trackIndex, ...audioIssue.path],
            message: `${audioIssue.message} for duration variant ${variant?.id ?? variantIndex}`,
          })),
        );
      }
    });
  }

  return errors;
}

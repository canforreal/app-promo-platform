import { z } from "zod";

import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { isPlainJsonRecord } from "./json.js";
import { layerV1Schema, type LayerV1 } from "./layer.js";
import { validateGlobalLayerIdsV1 } from "./layer-common.js";
import { sceneFoundationV1Shape } from "./scenes.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationCode,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

function addSceneTimingIssues(
  scene: { durationMs: number; layers: readonly LayerV1[] },
  context: z.core.$RefinementCtx,
): void {
  scene.layers.forEach((layer, layerIndex) => {
    if (
      layer.activeRange !== undefined &&
      layer.activeRange.endMs > scene.durationMs
    ) {
      context.addIssue({
        code: "custom",
        path: ["layers", layerIndex, "activeRange", "endMs"],
        message: "Active range endMs must not exceed the scene duration",
      });
    }

    const minimumTime = layer.activeRange?.startMs ?? 0;
    const maximumTime = layer.activeRange?.endMs ?? scene.durationMs;
    layer.animations.forEach((track, trackIndex) => {
      track.keyframes.forEach((keyframe, keyframeIndex) => {
        if (keyframe.timeMs < minimumTime || keyframe.timeMs > maximumTime) {
          context.addIssue({
            code: "custom",
            path: [
              "layers",
              layerIndex,
              "animations",
              trackIndex,
              "keyframes",
              keyframeIndex,
              "timeMs",
            ],
            message:
              layer.activeRange === undefined
                ? "Keyframe timeMs must lie inside the scene duration"
                : "Keyframe timeMs must lie inside the layer activeRange",
          });
        }
      });
    });

    if (
      layer.type === "text" &&
      layer.textReveal !== undefined &&
      (layer.textReveal.startMs < minimumTime ||
        layer.textReveal.startMs > maximumTime)
    ) {
      context.addIssue({
        code: "custom",
        path: ["layers", layerIndex, "textReveal", "startMs"],
        message:
          layer.activeRange === undefined
            ? "textReveal startMs must lie inside the scene duration"
            : "textReveal startMs must lie inside the layer activeRange",
      });
    }
  });
}

export const sceneV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Scene must be a plain JSON object",
  })
  .pipe(
    z
      .strictObject({
        ...sceneFoundationV1Shape,
        layers: z.array(layerV1Schema),
      })
      .superRefine((scene, context) => {
        const duplicateCheck = validateGlobalLayerIdsV1([
          scene.layers.map((layer) => layer.id),
        ]);
        if (!duplicateCheck.valid) {
          for (const issue of duplicateCheck.errors) {
            context.addIssue({
              code: "custom",
              path: ["layers", issue.path[1] ?? 0, "id"],
              message: issue.message,
            });
          }
        }
        addSceneTimingIssues(scene, context);
      }),
  );

export const sceneCollectionV1Schema = z
  .array(sceneV1Schema)
  .min(1)
  .max(TEMPLATE_SCHEMA_LIMITS.scenes)
  .superRefine((scenes, context) => {
    const firstIndexById = new Map<string, number>();
    scenes.forEach((scene, index) => {
      const firstIndex = firstIndexById.get(scene.id);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Duplicate scene id; first declared at index ${firstIndex}`,
        });
      } else {
        firstIndexById.set(scene.id, index);
      }
    });
  });

export type SceneV1 = z.output<typeof sceneV1Schema>;

function issuePath(path: readonly PropertyKey[]): (string | number)[] {
  return path.map((part) =>
    typeof part === "symbol" ? part.toString() : part,
  );
}

function sceneIssueCode(issue: z.core.$ZodIssue): TemplateValidationCode {
  if (issue.code === "unrecognized_keys") {
    return TEMPLATE_VALIDATION_CODES.unknownField;
  }
  if (issue.message.startsWith("Duplicate scene id")) {
    return TEMPLATE_VALIDATION_CODES.duplicateSceneId;
  }
  if (issue.message.startsWith("Duplicate layer id")) {
    return TEMPLATE_VALIDATION_CODES.duplicateLayerId;
  }
  if (issue.message.startsWith("Active range endMs")) {
    return TEMPLATE_VALIDATION_CODES.activeRangeOutOfScene;
  }
  if (issue.message.startsWith("Keyframe timeMs")) {
    return issue.message.includes("activeRange")
      ? TEMPLATE_VALIDATION_CODES.keyframeOutOfActiveRange
      : TEMPLATE_VALIDATION_CODES.keyframeOutOfScene;
  }
  if (issue.message.startsWith("textReveal startMs")) {
    return issue.message.includes("activeRange")
      ? TEMPLATE_VALIDATION_CODES.invalidTextReveal
      : TEMPLATE_VALIDATION_CODES.textRevealOutOfScene;
  }
  const path = issuePath(issue.path);
  if (path.at(-1) === "durationMs") {
    return TEMPLATE_VALIDATION_CODES.invalidSceneDuration;
  }
  return TEMPLATE_VALIDATION_CODES.invalidScene;
}

function toSceneValidationIssue(
  issue: z.core.$ZodIssue,
): TemplateValidationIssue {
  return {
    code: sceneIssueCode(issue),
    path: issuePath(issue.path),
    message: issue.message,
    severity: "error",
  };
}

export function validateSceneV1(
  input: unknown,
): TemplateValidationResult<SceneV1> {
  const result = sceneV1Schema.safeParse(input);
  return result.success
    ? { valid: true, data: result.data, errors: [], warnings: [] }
    : {
        valid: false,
        errors: result.error.issues.map(toSceneValidationIssue),
        warnings: [],
      };
}

export function validateSceneCollectionV1(
  input: unknown,
): TemplateValidationResult<readonly SceneV1[]> {
  const result = sceneCollectionV1Schema.safeParse(input);
  return result.success
    ? { valid: true, data: result.data, errors: [], warnings: [] }
    : {
        valid: false,
        errors: result.error.issues.map(toSceneValidationIssue),
        warnings: [],
      };
}

import { z } from "zod";

import { easingV1Schema } from "./animation.js";
import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { isPlainJsonRecord } from "./json.js";
import { sceneIdSchema } from "./scenes.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

export const transitionTypeV1Schema = z.enum([
  "fade",
  "slide",
  "wipe",
  "zoom",
  "blur",
  "push",
]);

export const sceneTransitionV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Transition must be a plain JSON object",
  })
  .pipe(
    z.strictObject({
      fromSceneId: sceneIdSchema,
      toSceneId: sceneIdSchema,
      type: transitionTypeV1Schema,
      durationMs: z.int().positive(),
      easing: easingV1Schema,
    }),
  );

export const transitionCollectionV1Schema = z
  .array(sceneTransitionV1Schema)
  .max(TEMPLATE_SCHEMA_LIMITS.transitions)
  .superRefine((transitions, context) => {
    const firstIndexByPair = new Map<string, number>();
    transitions.forEach((transition, index) => {
      const pair = `${transition.fromSceneId}\u0000${transition.toSceneId}`;
      const firstIndex = firstIndexByPair.get(pair);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index],
          message: `Duplicate transition pair; first declared at index ${firstIndex}`,
        });
      } else {
        firstIndexByPair.set(pair, index);
      }
    });
  });

export type TransitionTypeV1 = z.output<typeof transitionTypeV1Schema>;
export type SceneTransitionV1 = z.output<typeof sceneTransitionV1Schema>;

export interface TimelineSceneV1 {
  readonly id: string;
  readonly durationMs: number;
}

function transitionIssue(
  code: TemplateValidationIssue["code"],
  path: readonly (string | number)[],
  message: string,
): TemplateValidationIssue {
  return { code, path, message, severity: "error" };
}

function structuralTransitionIssues(
  issues: readonly z.core.$ZodIssue[],
): TemplateValidationIssue[] {
  return issues.map((issue) => ({
    code:
      issue.code === "unrecognized_keys"
        ? TEMPLATE_VALIDATION_CODES.unknownField
        : issue.message.startsWith("Duplicate transition pair")
          ? TEMPLATE_VALIDATION_CODES.duplicateTransitionPair
          : issue.path.at(-1) === "type"
            ? TEMPLATE_VALIDATION_CODES.unsupportedTransitionType
            : issue.path.at(-1) === "durationMs"
              ? TEMPLATE_VALIDATION_CODES.transitionDurationInvalid
              : TEMPLATE_VALIDATION_CODES.invalidTransition,
    path: issue.path.map((part) =>
      typeof part === "symbol" ? part.toString() : part,
    ),
    message: issue.message,
    severity: "error",
  }));
}

function rawTotalDurationMs(
  scenes: readonly TimelineSceneV1[],
  transitions: readonly SceneTransitionV1[],
): number {
  return (
    scenes.reduce((total, scene) => total + scene.durationMs, 0) -
    transitions.reduce((total, transition) => total + transition.durationMs, 0)
  );
}

export function validateTransitionContextV1(
  scenes: readonly TimelineSceneV1[],
  transitionsInput: unknown,
): TemplateValidationResult<readonly SceneTransitionV1[]> {
  const parsed = transitionCollectionV1Schema.safeParse(transitionsInput);
  if (!parsed.success) {
    return {
      valid: false,
      errors: structuralTransitionIssues(parsed.error.issues),
      warnings: [],
    };
  }

  const errors: TemplateValidationIssue[] = [];
  const sceneIndexById = new Map(
    scenes.map((scene, index) => [scene.id, index]),
  );
  const transitionByFromIndex = new Map<number, SceneTransitionV1>();

  parsed.data.forEach((transition, transitionIndex) => {
    const fromIndex = sceneIndexById.get(transition.fromSceneId);
    const toIndex = sceneIndexById.get(transition.toSceneId);
    if (fromIndex === undefined || toIndex === undefined) {
      errors.push(
        transitionIssue(
          TEMPLATE_VALIDATION_CODES.transitionSceneNotFound,
          [transitionIndex],
          "Transition must reference existing scenes",
        ),
      );
      return;
    }
    if (toIndex !== fromIndex + 1) {
      errors.push(
        transitionIssue(
          TEMPLATE_VALIDATION_CODES.transitionNotAdjacent,
          [transitionIndex],
          "Transition must reference one forward adjacent scene pair",
        ),
      );
      return;
    }

    const fromScene = scenes[fromIndex];
    const toScene = scenes[toIndex];
    if (
      fromScene === undefined ||
      toScene === undefined ||
      transition.durationMs > fromScene.durationMs ||
      transition.durationMs > toScene.durationMs
    ) {
      errors.push(
        transitionIssue(
          TEMPLATE_VALIDATION_CODES.transitionDurationInvalid,
          [transitionIndex, "durationMs"],
          "Transition duration must not exceed either adjacent scene duration",
        ),
      );
      return;
    }
    transitionByFromIndex.set(fromIndex, transition);
  });

  for (let sceneIndex = 1; sceneIndex < scenes.length - 1; sceneIndex += 1) {
    const incoming = transitionByFromIndex.get(sceneIndex - 1)?.durationMs ?? 0;
    const outgoing = transitionByFromIndex.get(sceneIndex)?.durationMs ?? 0;
    const scene = scenes[sceneIndex];
    if (scene !== undefined && incoming + outgoing > scene.durationMs) {
      errors.push(
        transitionIssue(
          TEMPLATE_VALIDATION_CODES.transitionDurationInvalid,
          ["scenes", sceneIndex, "durationMs"],
          "Incoming and outgoing transitions must fit within the middle scene duration",
        ),
      );
    }
  }

  const totalDurationMs = rawTotalDurationMs(scenes, parsed.data);
  if (
    totalDurationMs <= 0 ||
    totalDurationMs > TEMPLATE_SCHEMA_LIMITS.totalComputedDurationMs
  ) {
    errors.push(
      transitionIssue(
        totalDurationMs > TEMPLATE_SCHEMA_LIMITS.totalComputedDurationMs
          ? TEMPLATE_VALIDATION_CODES.templateDurationExceeded
          : TEMPLATE_VALIDATION_CODES.totalDurationInvalid,
        [],
        `Computed total duration must be between 1 and ${TEMPLATE_SCHEMA_LIMITS.totalComputedDurationMs} ms`,
      ),
    );
  }

  return errors.length === 0
    ? { valid: true, data: parsed.data, errors: [], warnings: [] }
    : { valid: false, errors, warnings: [] };
}

export class TimelineValidationError extends Error {
  readonly issues: readonly TemplateValidationIssue[];

  constructor(issues: readonly TemplateValidationIssue[]) {
    super("Template timeline validation failed.");
    this.name = "TimelineValidationError";
    this.issues = issues;
  }
}

function requireValidTimeline(
  scenes: readonly TimelineSceneV1[],
  transitions: readonly SceneTransitionV1[],
): readonly SceneTransitionV1[] {
  const result = validateTransitionContextV1(scenes, transitions);
  if (!result.valid) {
    throw new TimelineValidationError(result.errors);
  }
  return result.data;
}

export function calculateTemplateTotalDurationMs(
  scenes: readonly TimelineSceneV1[],
  transitions: readonly SceneTransitionV1[],
): number {
  return rawTotalDurationMs(scenes, requireValidTimeline(scenes, transitions));
}

export function calculateSceneGlobalStartsMs(
  scenes: readonly TimelineSceneV1[],
  transitions: readonly SceneTransitionV1[],
): readonly number[] {
  const validTransitions = requireValidTimeline(scenes, transitions);
  const overlapByPair = new Map(
    validTransitions.map((transition) => [
      `${transition.fromSceneId}\u0000${transition.toSceneId}`,
      transition.durationMs,
    ]),
  );
  const starts: number[] = [];
  scenes.forEach((scene, index) => {
    if (index === 0) {
      starts.push(0);
      return;
    }
    const previous = scenes[index - 1];
    if (previous === undefined) {
      return;
    }
    const overlap = overlapByPair.get(`${previous.id}\u0000${scene.id}`) ?? 0;
    starts.push((starts[index - 1] ?? 0) + previous.durationMs - overlap);
  });
  return starts;
}

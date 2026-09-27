import { z } from "zod";

import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import { isPlainJsonRecord } from "./json.js";
import { managedMediaSourceV1Schema } from "./media-source.js";
import { canonicalIdentifierSchema } from "./primitives.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

export const audioTrackIdSchema =
  canonicalIdentifierSchema.brand("AudioTrackId");
export const audioSourceV1Schema = managedMediaSourceV1Schema;

export const audioTrackV1Schema = z
  .custom<Record<string, unknown>>(isPlainJsonRecord, {
    message: "Audio track must be a plain JSON object",
  })
  .pipe(
    z
      .strictObject({
        id: audioTrackIdSchema,
        source: audioSourceV1Schema,
        startMs: z.int().min(0),
        endMs: z.int().positive().optional(),
        sourceOffsetMs: z.int().min(0).default(0),
        volume: z.number().finite().min(0).max(1),
        loop: z.boolean(),
        fadeInMs: z.int().min(0).default(0),
        fadeOutMs: z.int().min(0).default(0),
      })
      .superRefine((track, context) => {
        if (track.endMs !== undefined && track.endMs <= track.startMs) {
          context.addIssue({
            code: "custom",
            path: ["endMs"],
            message: "Audio endMs must be greater than startMs",
          });
        }
      }),
  );

export const audioTrackCollectionV1Schema = z
  .array(audioTrackV1Schema)
  .max(TEMPLATE_SCHEMA_LIMITS.audioTracks)
  .superRefine((tracks, context) => {
    const firstIndexById = new Map<string, number>();
    tracks.forEach((track, index) => {
      const firstIndex = firstIndexById.get(track.id);
      if (firstIndex !== undefined) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Duplicate audio track id; first declared at index ${firstIndex}`,
        });
      } else {
        firstIndexById.set(track.id, index);
      }
    });
  });

export type AudioTrackId = z.output<typeof audioTrackIdSchema>;
export type AudioSourceV1 = z.output<typeof audioSourceV1Schema>;
export type AudioTrackV1 = z.output<typeof audioTrackV1Schema>;

function audioIssues(
  issues: readonly z.core.$ZodIssue[],
): TemplateValidationIssue[] {
  return issues.map((issue) => ({
    code: issue.message.startsWith("Duplicate audio track id")
      ? TEMPLATE_VALIDATION_CODES.duplicateAudioTrack
      : issue.message.startsWith("Audio endMs")
        ? TEMPLATE_VALIDATION_CODES.audioTimeOutOfRange
        : TEMPLATE_VALIDATION_CODES.invalidAudioTrack,
    path: issue.path.map((part) =>
      typeof part === "symbol" ? part.toString() : part,
    ),
    message: issue.message,
    severity: "error",
  }));
}

export function validateAudioTrackCollectionV1(
  input: unknown,
): TemplateValidationResult<readonly AudioTrackV1[]> {
  const result = audioTrackCollectionV1Schema.safeParse(input);
  return result.success
    ? { valid: true, data: result.data, errors: [], warnings: [] }
    : { valid: false, errors: audioIssues(result.error.issues), warnings: [] };
}

export function validateAudioTrackTimingV1(
  input: unknown,
  totalDurationMs: number,
): TemplateValidationResult<AudioTrackV1> {
  const parsed = audioTrackV1Schema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      errors: audioIssues(parsed.error.issues),
      warnings: [],
    };
  }

  const errors: TemplateValidationIssue[] = [];
  if (
    !Number.isInteger(totalDurationMs) ||
    totalDurationMs <= 0 ||
    totalDurationMs > TEMPLATE_SCHEMA_LIMITS.totalComputedDurationMs ||
    parsed.data.startMs >= totalDurationMs ||
    (parsed.data.endMs !== undefined && parsed.data.endMs > totalDurationMs)
  ) {
    errors.push({
      code: TEMPLATE_VALIDATION_CODES.audioTimeOutOfRange,
      path: parsed.data.startMs >= totalDurationMs ? ["startMs"] : ["endMs"],
      message: "Audio timing must lie inside the computed template duration",
      severity: "error",
    });
  }

  const effectiveEndMs = parsed.data.endMs ?? totalDurationMs;
  const effectiveDurationMs = effectiveEndMs - parsed.data.startMs;
  for (const field of ["fadeInMs", "fadeOutMs"] as const) {
    if (parsed.data[field] > effectiveDurationMs) {
      errors.push({
        code: TEMPLATE_VALIDATION_CODES.audioFadeOutOfRange,
        path: [field],
        message: `${field} must not exceed the effective audio track duration`,
        severity: "error",
      });
    }
  }

  return errors.length === 0
    ? { valid: true, data: parsed.data, errors: [], warnings: [] }
    : { valid: false, errors, warnings: [] };
}

import { z } from "zod";

import { imageLayerFoundationV1Schema } from "./image-layer.js";
import { isPlainJsonRecord } from "./json.js";
import { shapeLayerFoundationV1Schema } from "./shape-layer.js";
import { textLayerFoundationV1Schema } from "./text-layer.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationCode,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";
import { videoLayerFoundationV1Schema } from "./video-layer.js";

export const task5LayerFoundationV1Schema = z.union([
  textLayerFoundationV1Schema,
  imageLayerFoundationV1Schema,
  videoLayerFoundationV1Schema,
  shapeLayerFoundationV1Schema,
]);

export type Task5LayerFoundationV1 = z.output<
  typeof task5LayerFoundationV1Schema
>;

function issuePath(path: readonly PropertyKey[]): (string | number)[] {
  return path.map((part) =>
    typeof part === "symbol" ? part.toString() : part,
  );
}

function layerType(input: unknown): unknown {
  return isPlainJsonRecord(input) ? input.type : undefined;
}

function task5LayerIssueCode(
  issue: z.core.$ZodIssue,
  input: unknown,
): TemplateValidationCode {
  if (issue.code === "unrecognized_keys") {
    return TEMPLATE_VALIDATION_CODES.unknownField;
  }

  const path = issuePath(issue.path);
  const field = path.at(-1);
  const type = layerType(input);

  if (field === "fontWeight") {
    return TEMPLATE_VALIDATION_CODES.invalidFontWeight;
  }
  if (field === "overflow") {
    return TEMPLATE_VALIDATION_CODES.invalidTextOverflow;
  }
  if (field === "minFontSize") {
    if (issue.message.startsWith("minFontSize is required")) {
      return TEMPLATE_VALIDATION_CODES.missingMinFontSize;
    }
    if (issue.message.startsWith("minFontSize must be absent")) {
      return TEMPLATE_VALIDATION_CODES.unexpectedMinFontSize;
    }
    return TEMPLATE_VALIDATION_CODES.invalidTextOverflow;
  }
  if (path.includes("textReveal") || path.includes("cursor")) {
    return TEMPLATE_VALIDATION_CODES.invalidTextReveal;
  }
  if (path.includes("source")) {
    return TEMPLATE_VALIDATION_CODES.invalidMediaSource;
  }
  if (field === "fit") {
    return type === "image"
      ? TEMPLATE_VALIDATION_CODES.invalidImageFit
      : TEMPLATE_VALIDATION_CODES.invalidVideoLayer;
  }
  if (field === "mask") {
    return TEMPLATE_VALIDATION_CODES.invalidMask;
  }
  if (field === "startOffsetMs") {
    return TEMPLATE_VALIDATION_CODES.invalidVideoOffset;
  }
  if (field === "shape") {
    return TEMPLATE_VALIDATION_CODES.invalidShape;
  }
  if (field === "cornerRadius") {
    return TEMPLATE_VALIDATION_CODES.invalidCornerRadius;
  }
  if (field === "type") {
    return TEMPLATE_VALIDATION_CODES.unsupportedTask5LayerType;
  }

  if (type === "text") {
    return TEMPLATE_VALIDATION_CODES.invalidTextLayer;
  }
  if (type === "image") {
    return TEMPLATE_VALIDATION_CODES.invalidImageLayer;
  }
  if (type === "video") {
    return TEMPLATE_VALIDATION_CODES.invalidVideoLayer;
  }
  if (type === "shape") {
    return TEMPLATE_VALIDATION_CODES.invalidShapeLayer;
  }
  return TEMPLATE_VALIDATION_CODES.unsupportedTask5LayerType;
}

export function validateTask5LayerFoundationV1(
  input: unknown,
): TemplateValidationResult<Task5LayerFoundationV1> {
  const type = layerType(input);
  if (!["text", "image", "video", "shape"].includes(String(type))) {
    return {
      valid: false,
      errors: [
        {
          code: TEMPLATE_VALIDATION_CODES.unsupportedTask5LayerType,
          path: ["type"],
          message: "Task 5 layer type must be text, image, video, or shape",
          severity: "error",
        },
      ],
      warnings: [],
    };
  }

  const result =
    type === "text"
      ? textLayerFoundationV1Schema.safeParse(input)
      : type === "image"
        ? imageLayerFoundationV1Schema.safeParse(input)
        : type === "video"
          ? videoLayerFoundationV1Schema.safeParse(input)
          : shapeLayerFoundationV1Schema.safeParse(input);
  if (result.success) {
    return { valid: true, data: result.data, errors: [], warnings: [] };
  }

  const errors: TemplateValidationIssue[] = result.error.issues.map(
    (issue) => ({
      code: task5LayerIssueCode(issue, input),
      path: issuePath(issue.path),
      message: issue.message,
      severity: "error",
    }),
  );
  return { valid: false, errors, warnings: [] };
}

import { z } from "zod";

import { cardLayerFoundationV1Schema } from "./card-layer.js";
import { deviceLayerFoundationV1Schema } from "./device-layer.js";
import { effectLayerFoundationV1Schema } from "./effect-layer.js";
import { groupLayerFoundationV1Schema } from "./group-layer.js";
import { isPlainJsonRecord } from "./json.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationCode,
  type TemplateValidationIssue,
  type TemplateValidationResult,
} from "./validation.js";

export const task6LayerFoundationV1Schema = z.union([
  deviceLayerFoundationV1Schema,
  cardLayerFoundationV1Schema,
  effectLayerFoundationV1Schema,
  groupLayerFoundationV1Schema,
]);

export type Task6LayerFoundationV1 = z.output<
  typeof task6LayerFoundationV1Schema
>;

function issuePath(path: readonly PropertyKey[]): (string | number)[] {
  return path.map((part) =>
    typeof part === "symbol" ? part.toString() : part,
  );
}

function layerType(input: unknown): unknown {
  return isPlainJsonRecord(input) ? input.type : undefined;
}

function task6LayerIssueCode(
  issue: z.core.$ZodIssue,
  input: unknown,
): TemplateValidationCode {
  if (issue.code === "unrecognized_keys") {
    return TEMPLATE_VALIDATION_CODES.unknownField;
  }

  if (issue.message.startsWith("Duplicate child layer id")) {
    return TEMPLATE_VALIDATION_CODES.duplicateGroupChild;
  }
  if (issue.message === "Group must not reference itself") {
    return TEMPLATE_VALIDATION_CODES.groupSelfReference;
  }

  const path = issuePath(issue.path);
  const field = path.at(-1);
  const type = layerType(input);

  if (field === "deviceDependencyId") {
    return TEMPLATE_VALIDATION_CODES.invalidDeviceDependency;
  }
  if (field === "screenSource") {
    return TEMPLATE_VALIDATION_CODES.invalidDeviceScreenSource;
  }
  if (field === "shadowPreset") {
    return TEMPLATE_VALIDATION_CODES.invalidShadowPreset;
  }
  if (path[0] === "effect" && field === "type") {
    return TEMPLATE_VALIDATION_CODES.unsupportedEffectType;
  }
  if (path[0] === "effect") {
    return TEMPLATE_VALIDATION_CODES.invalidEffectParameter;
  }
  if (field === "childLayerIds" && issue.code === "too_small") {
    return TEMPLATE_VALIDATION_CODES.emptyGroup;
  }
  if (field === "type") {
    return TEMPLATE_VALIDATION_CODES.unsupportedTask6LayerType;
  }

  if (type === "device") {
    return TEMPLATE_VALIDATION_CODES.invalidDeviceLayer;
  }
  if (type === "card") {
    return TEMPLATE_VALIDATION_CODES.invalidCardLayer;
  }
  if (type === "effect") {
    return TEMPLATE_VALIDATION_CODES.invalidEffectLayer;
  }
  if (type === "group") {
    return TEMPLATE_VALIDATION_CODES.invalidGroupLayer;
  }
  return TEMPLATE_VALIDATION_CODES.unsupportedTask6LayerType;
}

export function validateTask6LayerFoundationV1(
  input: unknown,
): TemplateValidationResult<Task6LayerFoundationV1> {
  const type = layerType(input);
  if (!["device", "card", "effect", "group"].includes(String(type))) {
    return {
      valid: false,
      errors: [
        {
          code: TEMPLATE_VALIDATION_CODES.unsupportedTask6LayerType,
          path: ["type"],
          message: "Task 6 layer type must be device, card, effect, or group",
          severity: "error",
        },
      ],
      warnings: [],
    };
  }

  const result =
    type === "device"
      ? deviceLayerFoundationV1Schema.safeParse(input)
      : type === "card"
        ? cardLayerFoundationV1Schema.safeParse(input)
        : type === "effect"
          ? effectLayerFoundationV1Schema.safeParse(input)
          : groupLayerFoundationV1Schema.safeParse(input);

  if (result.success) {
    return { valid: true, data: result.data, errors: [], warnings: [] };
  }

  const errors: TemplateValidationIssue[] = result.error.issues.map(
    (issue) => ({
      code: task6LayerIssueCode(issue, input),
      path: issuePath(issue.path),
      message: issue.message,
      severity: "error",
    }),
  );
  return { valid: false, errors, warnings: [] };
}

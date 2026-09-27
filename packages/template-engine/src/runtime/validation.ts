import {
  aspectVariantIdV1Schema,
  colorHexV1Schema,
  durationVariantIdV1Schema,
  type ColorHexV1,
  type InputDefinitionV1,
  type TemplateV1,
} from "@app-promo/template-schema";

import type { TemplateEngineError, TemplateEngineResult } from "../errors.js";
import { engineIdentifierV1Schema } from "../identifiers.js";
import {
  runtimeFontSelectionV1Schema,
  runtimeInputValueV1Schema,
  type RuntimeFontSelectionV1,
  type RuntimeInputValueV1,
  type TemplateRuntimeContextV1,
} from "./contracts.js";
import { runtimeError } from "./errors.js";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value) as unknown;
  return prototype === Object.prototype || prototype === null;
}

function unicodeLength(value: string): number {
  return Array.from(value).length;
}

function logicalLineCount(value: string): number {
  return value.replace(/\r\n/gu, "\n").replace(/\r/gu, "\n").split("\n").length;
}

function isValidTextValue(
  input: Extract<InputDefinitionV1, { type: "text" }>,
  value: string,
): boolean {
  if (input.required && value.length === 0) return false;
  const length = unicodeLength(value);
  const constraints = input.constraints;
  return !(
    (constraints?.minLength !== undefined && length < constraints.minLength) ||
    (constraints?.maxLength !== undefined && length > constraints.maxLength) ||
    (constraints?.maxLines !== undefined &&
      logicalLineCount(value) > constraints.maxLines)
  );
}

function hasCanonicalDefault(input: InputDefinitionV1): boolean {
  return (
    (input.type === "text" || input.type === "color") &&
    input.defaultValue !== undefined
  );
}

function validateRuntimeInputEntry(
  input: InputDefinitionV1,
  rawValue: unknown,
  path: ["inputValues", string],
): { value?: RuntimeInputValueV1; error?: TemplateEngineError } {
  if (input.type === "font") {
    return {
      error: runtimeError(
        "invalid_runtime_input_type",
        path,
        "Font inputs must be supplied through fontSelections",
      ),
    };
  }
  if (!isPlainRecord(rawValue) || typeof rawValue.type !== "string") {
    return {
      error: runtimeError(
        "invalid_runtime_input_value",
        path,
        "Runtime input value is malformed",
      ),
    };
  }
  if (rawValue.type !== input.type) {
    return {
      error: runtimeError(
        "invalid_runtime_input_type",
        path,
        `Runtime value type must match declared ${input.type} input`,
      ),
    };
  }

  const parsed = runtimeInputValueV1Schema.safeParse(rawValue);
  if (!parsed.success) {
    return {
      error: runtimeError(
        "invalid_runtime_input_value",
        path,
        "Runtime input value is malformed",
      ),
    };
  }
  if (
    parsed.data.type === "text" &&
    input.type === "text" &&
    !isValidTextValue(input, parsed.data.value)
  ) {
    return {
      error: runtimeError(
        "invalid_runtime_input_value",
        path,
        "Runtime text value violates declared input constraints",
      ),
    };
  }
  return { value: parsed.data };
}

function invalidStructure(
  path: Array<string | number>,
  message: string,
): TemplateEngineError {
  return runtimeError("invalid_runtime_input_value", path, message);
}

export function validateRuntimeContextV1(
  template: TemplateV1,
  runtimeContext: unknown,
): TemplateEngineResult<TemplateRuntimeContextV1> {
  if (!isPlainRecord(runtimeContext)) {
    return {
      ok: false,
      errors: [invalidStructure([], "Runtime context must be a plain object")],
    };
  }

  const errors: TemplateEngineError[] = [];
  const allowedRootKeys = new Set([
    "inputValues",
    "themeOverrides",
    "fontSelections",
    "aspectVariantId",
    "durationVariantId",
  ]);
  for (const key of Object.keys(runtimeContext).sort()) {
    if (!allowedRootKeys.has(key)) {
      errors.push(
        invalidStructure([key], `Unknown runtime context field: ${key}`),
      );
    }
  }

  const inputValues = runtimeContext.inputValues;
  const themeOverrides = runtimeContext.themeOverrides;
  const fontSelections = runtimeContext.fontSelections;
  if (!isPlainRecord(inputValues)) {
    errors.push(
      invalidStructure(["inputValues"], "inputValues must be a plain object"),
    );
  }
  if (!isPlainRecord(themeOverrides)) {
    errors.push(
      invalidStructure(
        ["themeOverrides"],
        "themeOverrides must be a plain object",
      ),
    );
  }
  if (!isPlainRecord(fontSelections)) {
    errors.push(
      invalidStructure(
        ["fontSelections"],
        "fontSelections must be a plain object",
      ),
    );
  }

  const inputById = new Map<string, InputDefinitionV1>(
    template.inputs.map((input) => [input.id, input]),
  );
  const normalizedInputValues = Object.create(null) as Record<
    string,
    RuntimeInputValueV1
  >;
  if (isPlainRecord(inputValues)) {
    const keys = new Set(Object.keys(inputValues));
    for (const input of template.inputs) {
      if (
        input.type !== "font" &&
        input.required &&
        !Object.hasOwn(inputValues, input.id) &&
        !hasCanonicalDefault(input)
      ) {
        keys.add(input.id);
      }
    }
    for (const inputId of [...keys].sort()) {
      const path: ["inputValues", string] = ["inputValues", inputId];
      const input = inputById.get(inputId);
      if (input === undefined) {
        errors.push(
          runtimeError(
            "unknown_runtime_input",
            path,
            `Unknown runtime input: ${inputId}`,
          ),
        );
        continue;
      }
      if (!Object.hasOwn(inputValues, inputId)) {
        errors.push(
          runtimeError(
            "missing_required_runtime_input",
            path,
            `Missing required runtime input: ${inputId}`,
          ),
        );
        continue;
      }
      const validated = validateRuntimeInputEntry(
        input,
        inputValues[inputId],
        path,
      );
      if (validated.error !== undefined) errors.push(validated.error);
      else if (validated.value !== undefined)
        normalizedInputValues[inputId] = validated.value;
    }
  }

  const normalizedThemeOverrides = Object.create(null) as Record<
    string,
    ColorHexV1
  >;
  if (isPlainRecord(themeOverrides)) {
    for (const token of Object.keys(themeOverrides).sort()) {
      const path: ["themeOverrides", string] = ["themeOverrides", token];
      if (
        !engineIdentifierV1Schema.safeParse(token).success ||
        !Object.hasOwn(template.themeTokens, token)
      ) {
        errors.push(
          runtimeError(
            "unknown_theme_override",
            path,
            `Unknown theme override: ${token}`,
          ),
        );
        continue;
      }
      const color = colorHexV1Schema.safeParse(themeOverrides[token]);
      if (!color.success) {
        errors.push(
          runtimeError(
            "invalid_theme_override",
            path,
            "Theme override must be a canonical color",
          ),
        );
        continue;
      }
      normalizedThemeOverrides[token] = color.data;
    }
  }

  const acceptedFontSelections = Object.create(null) as Record<
    string,
    RuntimeFontSelectionV1
  >;
  if (isPlainRecord(fontSelections)) {
    for (const inputId of Object.keys(fontSelections).sort()) {
      const path: ["fontSelections", string] = ["fontSelections", inputId];
      const input = inputById.get(inputId);
      if (input === undefined) {
        errors.push(
          runtimeError(
            "unknown_font_selection",
            path,
            `Unknown font selection: ${inputId}`,
          ),
        );
        continue;
      }
      if (input.type !== "font") {
        errors.push(
          runtimeError(
            "invalid_font_selection",
            path,
            `Input is not a font input: ${inputId}`,
          ),
        );
        continue;
      }
      const selection = runtimeFontSelectionV1Schema.safeParse(
        fontSelections[inputId],
      );
      if (!selection.success) {
        errors.push(
          runtimeError(
            "invalid_font_selection",
            path,
            "Runtime font selection is malformed",
          ),
        );
        continue;
      }
      acceptedFontSelections[inputId] = selection.data;
    }
  }
  let aspectVariantId: TemplateRuntimeContextV1["aspectVariantId"];
  if (runtimeContext.aspectVariantId !== undefined) {
    const parsed = aspectVariantIdV1Schema.safeParse(
      runtimeContext.aspectVariantId,
    );
    if (!parsed.success) {
      errors.push(
        invalidStructure(
          ["aspectVariantId"],
          "Invalid aspect variant identifier",
        ),
      );
    } else aspectVariantId = parsed.data;
  }
  let durationVariantId: TemplateRuntimeContextV1["durationVariantId"];
  if (runtimeContext.durationVariantId !== undefined) {
    const parsed = durationVariantIdV1Schema.safeParse(
      runtimeContext.durationVariantId,
    );
    if (!parsed.success) {
      errors.push(
        invalidStructure(
          ["durationVariantId"],
          "Invalid duration variant identifier",
        ),
      );
    } else durationVariantId = parsed.data;
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      inputValues: normalizedInputValues,
      themeOverrides: normalizedThemeOverrides,
      fontSelections: acceptedFontSelections,
      ...(aspectVariantId === undefined ? {} : { aspectVariantId }),
      ...(durationVariantId === undefined ? {} : { durationVariantId }),
    } as TemplateRuntimeContextV1,
  };
}

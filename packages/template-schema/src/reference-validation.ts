import type { ColorValueSourceV1, TextValueSourceV1 } from "./bindings.js";
import type { DependencyV1 } from "./dependencies.js";
import type { InputDefinitionV1 } from "./inputs.js";
import type { LayerV1 } from "./layer.js";
import type { ManagedMediaSourceV1 } from "./media-source.js";
import { TEMPLATE_SCHEMA_LIMITS } from "./constants.js";
import type { TemplateStructureV1 } from "./template.js";
import {
  TEMPLATE_VALIDATION_CODES,
  type TemplateValidationIssue,
} from "./validation.js";

export interface LayerLocationV1 {
  readonly sceneIndex: number;
  readonly layerIndex: number;
  readonly sceneId: string;
  readonly layer: LayerV1;
}

export interface SemanticIndexesV1 {
  readonly inputs: ReadonlyMap<string, InputDefinitionV1>;
  readonly dependencies: ReadonlyMap<string, DependencyV1>;
  readonly layers: ReadonlyMap<string, LayerLocationV1>;
}

function issue(
  code: TemplateValidationIssue["code"],
  path: readonly (string | number)[],
  message: string,
): TemplateValidationIssue {
  return { code, path, message, severity: "error" };
}

export function buildSemanticIndexesV1(template: TemplateStructureV1): {
  readonly indexes: SemanticIndexesV1;
  readonly errors: readonly TemplateValidationIssue[];
} {
  const inputs = new Map(template.inputs.map((input) => [input.id, input]));
  const dependencies = new Map(
    template.dependencies.map((dependency) => [
      dependency.dependencyId,
      dependency,
    ]),
  );
  const layers = new Map<string, LayerLocationV1>();
  const errors: TemplateValidationIssue[] = [];
  let totalLayerCount = 0;

  template.scenes.forEach((scene, sceneIndex) => {
    totalLayerCount += scene.layers.length;
    scene.layers.forEach((layer, layerIndex) => {
      const first = layers.get(layer.id);
      if (first !== undefined) {
        errors.push(
          issue(
            TEMPLATE_VALIDATION_CODES.duplicateGlobalLayerId,
            ["scenes", sceneIndex, "layers", layerIndex, "id"],
            `Layer id ${layer.id} is already declared at scenes.${first.sceneIndex}.layers.${first.layerIndex}`,
          ),
        );
      } else {
        layers.set(layer.id, {
          sceneIndex,
          layerIndex,
          sceneId: scene.id,
          layer,
        });
      }
    });
  });

  if (totalLayerCount > TEMPLATE_SCHEMA_LIMITS.totalLayers) {
    errors.push(
      issue(
        TEMPLATE_VALIDATION_CODES.totalLayerLimitExceeded,
        ["scenes"],
        `Template must not contain more than ${TEMPLATE_SCHEMA_LIMITS.totalLayers} layers in total`,
      ),
    );
  }

  return { indexes: { inputs, dependencies, layers }, errors };
}

function validateInputReference(
  inputId: string,
  allowedTypes: readonly InputDefinitionV1["type"][],
  path: readonly (string | number)[],
  indexes: SemanticIndexesV1,
  errors: TemplateValidationIssue[],
): void {
  const input = indexes.inputs.get(inputId);
  if (input === undefined) {
    errors.push(
      issue(
        TEMPLATE_VALIDATION_CODES.missingInputReference,
        path,
        `Input reference ${inputId} does not exist`,
      ),
    );
  } else if (!allowedTypes.includes(input.type)) {
    errors.push(
      issue(
        TEMPLATE_VALIDATION_CODES.incompatibleInputType,
        path,
        `Input ${inputId} has type ${input.type}; expected ${allowedTypes.join(" or ")}`,
      ),
    );
  }
}

function validateDependencyReference(
  dependencyId: string,
  expectedType: DependencyV1["type"],
  expectedMediaTypes: readonly ("image" | "video" | "audio")[] | undefined,
  path: readonly (string | number)[],
  indexes: SemanticIndexesV1,
  errors: TemplateValidationIssue[],
): void {
  const dependency = indexes.dependencies.get(dependencyId);
  if (dependency === undefined) {
    errors.push(
      issue(
        TEMPLATE_VALIDATION_CODES.missingDependencyReference,
        path,
        `Dependency reference ${dependencyId} does not exist`,
      ),
    );
    return;
  }
  if (dependency.type !== expectedType) {
    errors.push(
      issue(
        TEMPLATE_VALIDATION_CODES.incompatibleDependencyType,
        path,
        `Dependency ${dependencyId} has type ${dependency.type}; expected ${expectedType}`,
      ),
    );
    return;
  }
  if (
    dependency.type === "asset" &&
    expectedMediaTypes !== undefined &&
    !expectedMediaTypes.includes(dependency.mediaType)
  ) {
    errors.push(
      issue(
        TEMPLATE_VALIDATION_CODES.incompatibleAssetMediaType,
        path,
        `Asset ${dependencyId} has media type ${dependency.mediaType}; expected ${expectedMediaTypes.join(" or ")}`,
      ),
    );
  }
}

function validateTextSource(
  source: TextValueSourceV1,
  path: readonly (string | number)[],
  indexes: SemanticIndexesV1,
  errors: TemplateValidationIssue[],
): void {
  if (source.kind === "input") {
    validateInputReference(
      source.inputId,
      ["text"],
      [...path, "inputId"],
      indexes,
      errors,
    );
  }
}

function validateColorSource(
  source: ColorValueSourceV1,
  path: readonly (string | number)[],
  template: TemplateStructureV1,
  indexes: SemanticIndexesV1,
  errors: TemplateValidationIssue[],
): void {
  if (source.kind === "input") {
    validateInputReference(
      source.inputId,
      ["color"],
      [...path, "inputId"],
      indexes,
      errors,
    );
  } else if (
    source.kind === "theme" &&
    !Object.hasOwn(template.themeTokens, source.token)
  ) {
    errors.push(
      issue(
        TEMPLATE_VALIDATION_CODES.missingThemeToken,
        [...path, "token"],
        `Theme token ${source.token} does not exist`,
      ),
    );
  }
}

function validateMediaSource(
  source: ManagedMediaSourceV1,
  inputTypes: readonly InputDefinitionV1["type"][],
  mediaTypes: readonly ("image" | "video" | "audio")[],
  path: readonly (string | number)[],
  indexes: SemanticIndexesV1,
  errors: TemplateValidationIssue[],
): void {
  if (source.kind === "input") {
    validateInputReference(
      source.inputId,
      inputTypes,
      [...path, "inputId"],
      indexes,
      errors,
    );
  } else {
    validateDependencyReference(
      source.dependencyId,
      "asset",
      mediaTypes,
      [...path, "dependencyId"],
      indexes,
      errors,
    );
  }
}

export function validateTemplateReferencesV1(
  template: TemplateStructureV1,
  indexes: SemanticIndexesV1,
): readonly TemplateValidationIssue[] {
  const errors: TemplateValidationIssue[] = [];

  template.inputs.forEach((input, inputIndex) => {
    if (input.type === "font" && input.defaultValue !== undefined) {
      validateDependencyReference(
        input.defaultValue,
        "font",
        undefined,
        ["inputs", inputIndex, "defaultValue"],
        indexes,
        errors,
      );
    }
  });

  template.scenes.forEach((scene, sceneIndex) => {
    scene.layers.forEach((layer, layerIndex) => {
      const path = ["scenes", sceneIndex, "layers", layerIndex] as const;
      switch (layer.type) {
        case "text":
          validateTextSource(
            layer.content,
            [...path, "content"],
            indexes,
            errors,
          );
          validateColorSource(
            layer.color,
            [...path, "color"],
            template,
            indexes,
            errors,
          );
          validateDependencyReference(
            layer.fontDependencyId,
            "font",
            undefined,
            [...path, "fontDependencyId"],
            indexes,
            errors,
          );
          if (layer.fontInputId !== undefined) {
            validateInputReference(
              layer.fontInputId,
              ["font"],
              [...path, "fontInputId"],
              indexes,
              errors,
            );
          }
          break;
        case "image":
          validateMediaSource(
            layer.source,
            ["image"],
            ["image"],
            [...path, "source"],
            indexes,
            errors,
          );
          break;
        case "video":
          validateMediaSource(
            layer.source,
            ["video"],
            ["video"],
            [...path, "source"],
            indexes,
            errors,
          );
          break;
        case "device":
          validateDependencyReference(
            layer.deviceDependencyId,
            "device",
            undefined,
            [...path, "deviceDependencyId"],
            indexes,
            errors,
          );
          validateMediaSource(
            layer.screenSource,
            ["image", "video"],
            ["image", "video"],
            [...path, "screenSource"],
            indexes,
            errors,
          );
          break;
        case "shape":
          validateColorSource(
            layer.fill,
            [...path, "fill"],
            template,
            indexes,
            errors,
          );
          if (layer.stroke !== undefined) {
            validateColorSource(
              layer.stroke,
              [...path, "stroke"],
              template,
              indexes,
              errors,
            );
          }
          break;
        case "card":
          validateColorSource(
            layer.background,
            [...path, "background"],
            template,
            indexes,
            errors,
          );
          if (layer.borderColor !== undefined) {
            validateColorSource(
              layer.borderColor,
              [...path, "borderColor"],
              template,
              indexes,
              errors,
            );
          }
          break;
        case "effect":
          if (layer.effect.type !== "grain") {
            validateColorSource(
              layer.effect.color,
              [...path, "effect", "color"],
              template,
              indexes,
              errors,
            );
          }
          break;
        case "group":
          break;
      }
    });
  });

  template.audioTracks.forEach((track, trackIndex) => {
    const before = errors.length;
    validateMediaSource(
      track.source,
      ["audio"],
      ["audio"],
      ["audioTracks", trackIndex, "source"],
      indexes,
      errors,
    );
    for (let index = before; index < errors.length; index += 1) {
      const current = errors[index];
      if (current !== undefined) {
        errors[index] = {
          ...current,
          code: TEMPLATE_VALIDATION_CODES.audioSourceIncompatible,
        };
      }
    }
  });

  return errors;
}

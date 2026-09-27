import { describe, expect, it } from "vitest";

import { parseTemplateV1, validateTemplateV1 } from "../src/index.ts";
import { validTemplateV1Input } from "./template-v1-fixture.ts";

interface FixtureScene {
  layers: Record<string, unknown>[];
}

function scenes(template: Record<string, unknown>): FixtureScene[] {
  return template.scenes as FixtureScene[];
}

function layer(
  template: Record<string, unknown>,
  sceneIndex: number,
  layerId: string,
): Record<string, unknown> {
  const found = scenes(template)[sceneIndex]?.layers.find(
    (candidate) => candidate.id === layerId,
  );
  if (found === undefined) {
    throw new Error(`Missing fixture layer ${layerId}`);
  }
  return found;
}

function expectCode(template: unknown, code: string): void {
  const result = validateTemplateV1(template);
  expect(result.valid).toBe(false);
  if (!result.valid) {
    expect(result.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ code })]),
    );
  }
}

describe("global layer identity", () => {
  it("accepts unique IDs and rejects a cross-scene duplicate with a stable path", () => {
    expect(validateTemplateV1(validTemplateV1Input()).valid).toBe(true);
    const template = validTemplateV1Input();
    layer(template, 1, "hero").id = "headline";
    const result = validateTemplateV1(template);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: "duplicate_global_layer_id",
            path: ["scenes", 1, "layers", 0, "id"],
          }),
        ]),
      );
    }
    expect(layer(template, 1, "headline").id).toBe("headline");
  });
});

describe("input reference compatibility", () => {
  it.each([
    ["text content", 0, "headline", "content", "brand-color"],
    ["image source", 1, "hero", "source", "demo-video"],
    ["video source", 1, "demo", "source", "hero-image"],
    ["device screen", 1, "phone", "screenSource", "music-input"],
  ])(
    "rejects incompatible %s input",
    (_, sceneIndex, layerId, field, inputId) => {
      const template = validTemplateV1Input();
      layer(template, sceneIndex as number, layerId as string)[
        field as string
      ] = {
        kind: "input",
        inputId,
      };
      expectCode(template, "incompatible_input_type");
    },
  );

  it("rejects incompatible color and font inputs", () => {
    const colorTemplate = validTemplateV1Input();
    layer(colorTemplate, 0, "headline").color = {
      kind: "input",
      inputId: "app-name",
    };
    expectCode(colorTemplate, "incompatible_input_type");

    const fontTemplate = validTemplateV1Input();
    layer(fontTemplate, 0, "headline").fontInputId = "app-name";
    expectCode(fontTemplate, "incompatible_input_type");
  });

  it("rejects missing input references with an actionable path", () => {
    const template = validTemplateV1Input();
    layer(template, 1, "hero").source = {
      kind: "input",
      inputId: "missing-image",
    };
    const result = validateTemplateV1(template);
    expect(result).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({
          code: "missing_input_reference",
          path: ["scenes", 1, "layers", 0, "source", "inputId"],
        }),
      ],
    });
  });

  it("validates compatible audio input references", () => {
    expect(
      parseTemplateV1(validTemplateV1Input()).audioTracks[0]?.source,
    ).toEqual({ kind: "input", inputId: "music-input" });
    for (const inputId of ["hero-image", "demo-video"]) {
      const template = validTemplateV1Input();
      const tracks = template.audioTracks as Record<string, unknown>[];
      if (tracks[0] !== undefined) {
        tracks[0].source = { kind: "input", inputId };
      }
      expectCode(template, "audio_source_incompatible");
    }
  });
});

describe("dependency compatibility", () => {
  it("validates font fallback and FontInput defaults", () => {
    const fallback = validTemplateV1Input();
    layer(fallback, 0, "headline").fontDependencyId = "device-frame";
    expectCode(fallback, "incompatible_dependency_type");

    const fontDefault = validTemplateV1Input();
    const inputs = fontDefault.inputs as Record<string, unknown>[];
    const fontInput = inputs.find((input) => input.id === "brand-font");
    if (fontInput !== undefined) {
      fontInput.defaultValue = "device-frame";
    }
    expectCode(fontDefault, "incompatible_dependency_type");
  });

  it("validates device dependency type and missing declarations", () => {
    const wrong = validTemplateV1Input();
    layer(wrong, 1, "phone").deviceDependencyId = "font-main";
    expectCode(wrong, "incompatible_dependency_type");

    const missing = validTemplateV1Input();
    layer(missing, 1, "phone").deviceDependencyId = "missing-device";
    expectCode(missing, "missing_dependency_reference");
  });

  it.each([
    ["image", "hero", "image-asset", true],
    ["image", "hero", "video-asset", false],
    ["video", "demo", "video-asset", true],
    ["video", "demo", "image-asset", false],
  ])(
    "validates %s asset media for %s",
    (kind, layerId, dependencyId, valid) => {
      const template = validTemplateV1Input();
      const sceneIndex = kind === "image" || kind === "video" ? 1 : 0;
      layer(template, sceneIndex, layerId).source = {
        kind: "asset",
        dependencyId,
      };
      expect(validateTemplateV1(template).valid).toBe(valid);
    },
  );

  it("accepts image/video device assets and rejects audio device assets", () => {
    for (const dependencyId of ["image-asset", "video-asset"]) {
      const template = validTemplateV1Input();
      layer(template, 1, "phone").screenSource = {
        kind: "asset",
        dependencyId,
      };
      expect(validateTemplateV1(template).valid).toBe(true);
    }
    const invalid = validTemplateV1Input();
    layer(invalid, 1, "phone").screenSource = {
      kind: "asset",
      dependencyId: "audio-asset",
    };
    expectCode(invalid, "incompatible_asset_media_type");
  });

  it("accepts audio assets and rejects non-audio assets", () => {
    const valid = validTemplateV1Input();
    const validTracks = valid.audioTracks as Record<string, unknown>[];
    if (validTracks[0] !== undefined) {
      validTracks[0].source = {
        kind: "asset",
        dependencyId: "audio-asset",
      };
    }
    expect(validateTemplateV1(valid).valid).toBe(true);

    const invalid = validTemplateV1Input();
    const invalidTracks = invalid.audioTracks as Record<string, unknown>[];
    if (invalidTracks[0] !== undefined) {
      invalidTracks[0].source = {
        kind: "asset",
        dependencyId: "image-asset",
      };
    }
    expectCode(invalid, "audio_source_incompatible");
  });

  it("does not reject unused declared dependencies", () => {
    const template = validTemplateV1Input();
    const dependencies = template.dependencies as Record<string, unknown>[];
    dependencies.push({
      dependencyId: "unused-font",
      type: "font",
      resourceId: "unused-resource",
      version: "1.0.0",
    });
    expect(validateTemplateV1(template).valid).toBe(true);
  });
});

describe("theme reference traversal", () => {
  it("accepts core and custom tokens", () => {
    expect(validateTemplateV1(validTemplateV1Input()).valid).toBe(true);
  });

  it.each([
    ["headline", "color"],
    ["backdrop", "fill"],
    ["backdrop", "stroke"],
    ["card", "background"],
    ["card", "borderColor"],
  ])("rejects unknown theme token on %s.%s", (layerId, field) => {
    const template = validTemplateV1Input();
    layer(template, 0, layerId)[field] = { kind: "theme", token: "missing" };
    expectCode(template, "missing_theme_token");
  });

  it("rejects unknown effect color tokens", () => {
    const template = validTemplateV1Input();
    const effectLayer = layer(template, 0, "glow");
    const effect = effectLayer.effect as Record<string, unknown>;
    effect.color = { kind: "theme", token: "missing" };
    expectCode(template, "missing_theme_token");
  });
});

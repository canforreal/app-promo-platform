import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { parseTemplateV1, validateTemplateV1 } from "../src/index.ts";

const validFixtureDirectory = new URL("./fixtures/valid/", import.meta.url);
const invalidFixtureDirectory = new URL("./fixtures/invalid/", import.meta.url);

function fixtureNames(directory: URL): string[] {
  return readdirSync(directory)
    .filter((name) => name.endsWith(".json"))
    .sort();
}

function loadFixture(directory: URL, name: string): unknown {
  return JSON.parse(readFileSync(new URL(name, directory), "utf8")) as unknown;
}

const validFixtureDescriptions = {
  "animated-template.json": "sorted, unique, bounded animation tracks",
  "audio-template.json": "input/asset audio and global timing",
  "complex-reference-template.json": "bounded cross-feature compatibility",
  "device-template.json": "device dependency and managed screen source",
  "duration-variant-template.json": "complete timing variants",
  "minimal-image-template.json": "minimal managed image template",
  "multi-scene-video-template.json": "video and transition overlap",
  "responsive-template.json": "aspect and text-only overrides",
} as const;

const expectedInvalidCodes: Record<string, readonly string[]> = {
  "forbidden-aspect-field.json": ["unknown_field"],
  "missing-duration-scene.json": ["duration_variant_missing_scene"],
  "multiple-group-parents.json": ["group_multiple_parents"],
  "path-like-resource.json": ["invalid_dependency"],
  "remote-media-url.json": ["invalid_scene"],
  "runtime-component-dependency.json": ["unsupported_dependency_type"],
  "unknown-layer-type.json": ["invalid_scene"],
  "unknown-root-field.json": ["unknown_field"],
  "unsupported-schema-version.json": ["unsupported_schema_version"],
  "unsorted-keyframes.json": ["invalid_scene"],
  "wrong-audio-input.json": ["audio_source_incompatible"],
  "wrong-font-dependency-type.json": ["incompatible_dependency_type"],
};

describe("persisted compatibility fixtures", () => {
  it("keeps the required valid fixture inventory explicit", () => {
    expect(fixtureNames(validFixtureDirectory)).toEqual(
      Object.keys(validFixtureDescriptions).sort(),
    );
  });

  it.each(Object.entries(validFixtureDescriptions))(
    "validates and semantically round-trips %s (%s)",
    (name) => {
      const fixture = loadFixture(validFixtureDirectory, name);
      const validation = validateTemplateV1(fixture);
      expect(validation).toMatchObject({
        valid: true,
        errors: [],
        warnings: [],
      });

      const first = parseTemplateV1(fixture);
      const second = parseTemplateV1(JSON.parse(JSON.stringify(first)));
      expect(second).toEqual(first);
    },
  );

  it("keeps the complex fixture stable across repeated round trips", () => {
    const fixture = loadFixture(
      validFixtureDirectory,
      "complex-reference-template.json",
    );
    const first = parseTemplateV1(fixture);
    const second = parseTemplateV1(JSON.parse(JSON.stringify(first)));
    const third = parseTemplateV1(JSON.parse(JSON.stringify(second)));

    expect(third).toEqual(first);
    expect(JSON.stringify(third)).toBe(JSON.stringify(second));
    expect(third.themeTokens).toMatchObject({
      text: "#FFFFFF",
      surface: "#667788",
    });
  });

  it("normalizes lowercase colors once and preserves the canonical result", () => {
    const fixture = loadFixture(
      validFixtureDirectory,
      "minimal-image-template.json",
    );
    const first = parseTemplateV1(fixture);
    const second = parseTemplateV1(JSON.parse(JSON.stringify(first)));
    expect(first.themeTokens.text).toBe("#FFFFFF");
    expect(second.themeTokens).toEqual(first.themeTokens);
  });
});

describe("persisted invalid fixtures", () => {
  it("keeps every invalid JSON fixture mapped to an intended failure", () => {
    expect(fixtureNames(invalidFixtureDirectory)).toEqual(
      Object.keys(expectedInvalidCodes).sort(),
    );
  });

  it.each(Object.entries(expectedInvalidCodes))(
    "rejects %s for the expected reason",
    (name, expectedCodes) => {
      const fixture = loadFixture(invalidFixtureDirectory, name);
      const result = validateTemplateV1(fixture);
      expect(result.valid).toBe(false);
      if (!result.valid) {
        const actualCodes = result.errors.map(({ code }) => code);
        for (const code of expectedCodes) {
          expect(actualCodes).toContain(code);
        }
        expect("template" in result).toBe(false);
      }
      expect(() => parseTemplateV1(fixture)).toThrow();
    },
  );
});

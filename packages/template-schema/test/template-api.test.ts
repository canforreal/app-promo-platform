import { describe, expect, it } from "vitest";

import {
  TEMPLATE_SCHEMA_LIMITS,
  TemplateV1ValidationError,
  parseTemplateV1,
  validateTemplateV1,
} from "../src/index.ts";
import { validTemplateV1Input } from "./template-v1-fixture.ts";

describe("canonical TemplateV1 API", () => {
  it("parses a representative semantically valid normalized template", () => {
    const parsed = parseTemplateV1(validTemplateV1Input());
    expect(parsed).toMatchObject({
      tags: [],
      transitions: [{ fromSceneId: "intro", toSceneId: "outro" }],
      inputs: expect.any(Array),
      dependencies: expect.any(Array),
      aspectVariants: expect.any(Array),
      durationVariants: expect.any(Array),
      audioTracks: [
        expect.objectContaining({ sourceOffsetMs: 0, fadeInMs: 250 }),
      ],
    });
    expect(parsed.scenes[0]?.layers[0]).toMatchObject({
      visible: true,
      locked: false,
      zIndex: 0,
      opacity: 1,
    });
  });

  it("returns the canonical result shape without unsafe data on failure", () => {
    const valid = validateTemplateV1(validTemplateV1Input());
    expect(valid).toMatchObject({ valid: true, errors: [], warnings: [] });
    if (valid.valid) {
      expect(valid.template.templateId).toBe("semantic-template");
      expect("data" in valid).toBe(false);
    }

    const invalid = validateTemplateV1({
      ...validTemplateV1Input(),
      schemaVersion: "2.0",
    });
    expect(invalid).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "unsupported_schema_version" })],
      warnings: [],
    });
    expect("template" in invalid).toBe(false);
  });

  it("throws a structured error and never returns a partial template", () => {
    expect(() =>
      parseTemplateV1({ ...validTemplateV1Input(), unknownRoot: true }),
    ).toThrow(TemplateV1ValidationError);
    try {
      parseTemplateV1({ ...validTemplateV1Input(), unknownRoot: true });
      expect.fail("Expected parsing to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(TemplateV1ValidationError);
      expect((error as TemplateV1ValidationError).issues[0]).toMatchObject({
        code: "unknown_field",
        severity: "error",
      });
    }
  });

  it("enforces the one-MiB UTF-8 boundary before structural traversal", () => {
    const exactAscii = "a".repeat(
      TEMPLATE_SCHEMA_LIMITS.serializedTemplateBytes,
    );
    const exactResult = validateTemplateV1(exactAscii);
    expect(exactResult.valid).toBe(false);
    if (!exactResult.valid) {
      expect(
        exactResult.errors.some(({ code }) => code === "template_too_large"),
      ).toBe(false);
    }

    expect(validateTemplateV1(`${exactAscii}a`)).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "template_too_large" })],
    });

    const exactMultibyte = "ş".repeat(
      TEMPLATE_SCHEMA_LIMITS.serializedTemplateBytes / 2,
    );
    const exactMultibyteResult = validateTemplateV1(exactMultibyte);
    expect(exactMultibyteResult.valid).toBe(false);
    if (!exactMultibyteResult.valid) {
      expect(
        exactMultibyteResult.errors.some(
          ({ code }) => code === "template_too_large",
        ),
      ).toBe(false);
    }
    expect(validateTemplateV1(`${exactMultibyte}a`)).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "template_too_large" })],
    });
  });

  it("rejects cyclic materialized input safely", () => {
    const input = validTemplateV1Input();
    input.self = input;
    expect(validateTemplateV1(input)).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "unknown_field" })],
    });
  });

  it("does not execute an untrusted toJSON hook during object validation", () => {
    const input = validTemplateV1Input();
    let called = false;
    input.toJSON = () => {
      called = true;
      return {};
    };
    expect(validateTemplateV1(input).valid).toBe(false);
    expect(called).toBe(false);
  });
});

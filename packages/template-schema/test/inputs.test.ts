import { describe, expect, it } from "vitest";

import {
  TEMPLATE_SCHEMA_LIMITS,
  audioInputV1Schema,
  colorInputV1Schema,
  fontInputV1Schema,
  imageInputV1Schema,
  inputCollectionV1Schema,
  inputDefinitionV1Schema,
  textInputV1Schema,
  validateInputCollectionV1,
  videoInputV1Schema,
  type InputDefinitionV1,
} from "../src/index.ts";

function common(type: InputDefinitionV1["type"], id = `${type}-input`) {
  return { id, type, label: `${type} input`, required: false };
}

describe("input common contract", () => {
  it("requires id, type, label, and an explicit required boolean", () => {
    expect(inputDefinitionV1Schema.safeParse(common("text")).success).toBe(
      true,
    );

    for (const field of ["id", "type", "label", "required"] as const) {
      const candidate: Record<string, unknown> = { ...common("text") };
      delete candidate[field];
      expect(inputDefinitionV1Schema.safeParse(candidate).success).toBe(false);
    }
  });

  it("rejects invalid IDs, unknown fields, and oversized plain text", () => {
    for (const candidate of [
      { ...common("text"), id: "../input" },
      { ...common("text"), script: "alert(1)" },
      { ...common("text"), label: "x".repeat(121) },
      { ...common("text"), description: "x".repeat(1_001) },
      { ...common("text"), label: "<b>unsafe</b>" },
    ]) {
      expect(inputDefinitionV1Schema.safeParse(candidate).success).toBe(false);
    }
  });

  it("rejects class instances", () => {
    class RuntimeInput {
      id = "runtime";
      type = "text";
      label = "Runtime";
      required = false;
    }
    expect(inputDefinitionV1Schema.safeParse(new RuntimeInput()).success).toBe(
      false,
    );
  });
});

describe("text input", () => {
  it("accepts minimal, defaulted, constrained, and required-without-default inputs", () => {
    expect(textInputV1Schema.parse(common("text"))).toEqual(common("text"));
    expect(
      textInputV1Schema.safeParse({
        ...common("text"),
        required: true,
        constraints: { minLength: 2, maxLength: 20, maxLines: 2 },
      }).success,
    ).toBe(true);
    expect(
      textInputV1Schema.safeParse({
        ...common("text"),
        defaultValue: "Hello\r\nworld",
        constraints: { minLength: 2, maxLength: 20, maxLines: 2 },
      }).success,
    ).toBe(true);
  });

  it("enforces constraint relationships and default values", () => {
    for (const candidate of [
      { ...common("text"), constraints: { minLength: 3, maxLength: 2 } },
      {
        ...common("text"),
        defaultValue: "a",
        constraints: { minLength: 2 },
      },
      {
        ...common("text"),
        defaultValue: "abc",
        constraints: { maxLength: 2 },
      },
      {
        ...common("text"),
        defaultValue: "one\r\ntwo\nthree",
        constraints: { maxLines: 2 },
      },
      { ...common("text"), constraints: { pattern: ".*" } },
    ]) {
      expect(textInputV1Schema.safeParse(candidate).success).toBe(false);
    }
  });
});

describe("media inputs", () => {
  it("accepts the canonical image constraint representation", () => {
    expect(
      imageInputV1Schema.safeParse({
        ...common("image"),
        constraints: {
          preferredAspectRatio: { width: 16, height: 9 },
          minWidth: 320,
          minHeight: 180,
        },
      }).success,
    ).toBe(true);
  });

  it("rejects image string ratios, invalid dimensions, URLs, and unknown constraints", () => {
    for (const candidate of [
      { ...common("image"), constraints: { preferredAspectRatio: "16:9" } },
      { ...common("image"), constraints: { minWidth: 0 } },
      { ...common("image"), url: "https://example.test/image.png" },
      { ...common("image"), constraints: { mimeType: "image/png" } },
    ]) {
      expect(imageInputV1Schema.safeParse(candidate).success).toBe(false);
    }
  });

  it("accepts bounded video constraints and rejects implementation fields", () => {
    expect(
      videoInputV1Schema.safeParse({
        ...common("video"),
        constraints: {
          maxDurationMs: 120_000,
          preferredAspectRatio: { width: 9, height: 16 },
        },
      }).success,
    ).toBe(true);
    for (const candidate of [
      { ...common("video"), constraints: { maxDurationMs: 0 } },
      { ...common("video"), constraints: { maxDurationMs: -1 } },
      { ...common("video"), constraints: { codec: "h264" } },
      { ...common("video"), bitrate: 1_000 },
    ]) {
      expect(videoInputV1Schema.safeParse(candidate).success).toBe(false);
    }
  });

  it("accepts audio input and rejects invalid duration or media fields", () => {
    expect(
      audioInputV1Schema.safeParse({
        ...common("audio"),
        constraints: { maxDurationMs: 1 },
      }).success,
    ).toBe(true);
    for (const candidate of [
      { ...common("audio"), constraints: { maxDurationMs: 0 } },
      { ...common("audio"), constraints: { maxDurationMs: -1 } },
      { ...common("audio"), constraints: { codec: "aac" } },
      { ...common("audio"), path: "C:\\audio.mp3" },
    ]) {
      expect(audioInputV1Schema.safeParse(candidate).success).toBe(false);
    }
  });
});

describe("color and font inputs", () => {
  it("normalizes canonical six-digit colors to uppercase", () => {
    expect(
      colorInputV1Schema.parse({
        ...common("color"),
        defaultValue: "#7c3aed",
      }).defaultValue,
    ).toBe("#7C3AED");
  });

  it.each(["#FFF", "red", "rgb(0,0,0)", "var(--primary)", "url(x)", "#GGGGGG"])(
    "rejects non-canonical color %s",
    (defaultValue) => {
      expect(
        colorInputV1Schema.safeParse({
          ...common("color"),
          defaultValue,
        }).success,
      ).toBe(false);
    },
  );

  it("validates only DependencyId syntax for font defaults", () => {
    expect(fontInputV1Schema.safeParse(common("font")).success).toBe(true);
    expect(
      fontInputV1Schema.safeParse({
        ...common("font"),
        defaultValue: "font-main",
      }).success,
    ).toBe(true);
    for (const defaultValue of [
      "Inter Regular",
      "https://fonts.test/inter.woff2",
      "../font",
    ]) {
      expect(
        fontInputV1Schema.safeParse({ ...common("font"), defaultValue })
          .success,
      ).toBe(false);
    }
  });
});

describe("input union and collection", () => {
  it("accepts exactly the six V1 input types", () => {
    for (const type of [
      "text",
      "image",
      "video",
      "audio",
      "color",
      "font",
    ] as const) {
      expect(inputDefinitionV1Schema.safeParse(common(type)).success).toBe(
        true,
      );
    }
  });

  it.each(["number", "select", "html", "script", "file"])(
    "rejects unsupported type %s",
    (type) => {
      expect(
        inputDefinitionV1Schema.safeParse({ ...common("text"), type }).success,
      ).toBe(false);
    },
  );

  it("accepts 100 ordered inputs and rejects 101", () => {
    const inputs = Array.from(
      { length: TEMPLATE_SCHEMA_LIMITS.inputs },
      (_, index) => ({
        ...common("text", `input-${index}`),
      }),
    );
    expect(inputCollectionV1Schema.parse(inputs)).toEqual(inputs);
    expect(
      inputCollectionV1Schema.safeParse([
        ...inputs,
        common("text", "input-over-limit"),
      ]).success,
    ).toBe(false);
  });

  it("rejects duplicate IDs across types with a stable code", () => {
    const result = validateInputCollectionV1([
      common("text", "shared"),
      common("color", "shared"),
    ]);
    expect(result).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "duplicate_input_id" })],
    });
  });

  it("accepts an empty collection", () => {
    expect(inputCollectionV1Schema.parse([])).toEqual([]);
  });
});

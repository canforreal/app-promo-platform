import { describe, expect, it } from "vitest";

import {
  runtimeFontSelectionV1Schema,
  runtimeInputValueV1Schema,
  templateRuntimeContextV1Schema,
} from "../src/index.js";

describe("Task 2 runtime public contracts", () => {
  it.each([
    { type: "text", value: "Hello" },
    { type: "image", media: { mediaId: "image-1", mediaType: "image" } },
    { type: "video", media: { mediaId: "video-1", mediaType: "video" } },
    { type: "audio", media: { mediaId: "audio-1", mediaType: "audio" } },
    { type: "color", value: "#aabbcc" },
  ])("accepts the canonical runtime input family: $type", (value) => {
    const result = runtimeInputValueV1Schema.safeParse(value);
    expect(result.success).toBe(true);
    if (result.success && result.data.type === "color") {
      expect(result.data.value).toBe("#AABBCC");
    }
  });

  it("has no font member in RuntimeInputValueV1", () => {
    expect(
      runtimeInputValueV1Schema.safeParse({
        type: "font",
        fontId: "inter",
        version: "1.0.0",
      }).success,
    ).toBe(false);
  });

  it("requires exactly the three runtime maps and permits optional variant IDs", () => {
    const value = {
      inputValues: {},
      themeOverrides: {},
      fontSelections: {},
      aspectVariantId: "square",
      durationVariantId: "short",
    };
    expect(templateRuntimeContextV1Schema.parse(value)).toEqual(value);
    expect(
      templateRuntimeContextV1Schema.safeParse({
        themeOverrides: {},
        fontSelections: {},
      }).success,
    ).toBe(false);
    expect(
      templateRuntimeContextV1Schema.safeParse({
        ...value,
        timeMs: 0,
      }).success,
    ).toBe(false);
  });

  it("round-trips canonical JSON and rejects non-JSON map/class containers", () => {
    const value = {
      inputValues: { headline: { type: "text", value: "Hello" } },
      themeOverrides: { accent: "#aabbcc" },
      fontSelections: {
        "display-font": {
          source: "catalog",
          fontId: "inter",
          version: "1.2.3",
        },
      },
    };
    const parsed = templateRuntimeContextV1Schema.parse(
      JSON.parse(JSON.stringify(value)) as unknown,
    );
    expect(parsed.themeOverrides.accent).toBe("#AABBCC");
    expect(
      templateRuntimeContextV1Schema.safeParse({
        inputValues: new Map(),
        themeOverrides: {},
        fontSelections: {},
      }).success,
    ).toBe(false);
  });

  it.each(["url", "filePath", "path", "script", "html", "css", "code"])(
    "rejects media transport/executable field %s",
    (field) => {
      expect(
        runtimeInputValueV1Schema.safeParse({
          type: "image",
          media: {
            mediaId: "image-1",
            mediaType: "image",
            [field]: "untrusted",
          },
        }).success,
      ).toBe(false);
    },
  );

  it("keeps source as the font discriminant and rejects transport metadata", () => {
    expect(
      runtimeFontSelectionV1Schema.parse({
        source: "projectCustom",
        fontId: "brand-font",
        assetId: "asset-1",
      }),
    ).toEqual({
      source: "projectCustom",
      fontId: "brand-font",
      assetId: "asset-1",
    });
    for (const extra of ["type", "url", "path", "filePath", "cssFamily"]) {
      expect(
        runtimeFontSelectionV1Schema.safeParse({
          source: "catalog",
          fontId: "inter",
          version: "1.0.0",
          [extra]: "forbidden",
        }).success,
      ).toBe(false);
    }
  });
});

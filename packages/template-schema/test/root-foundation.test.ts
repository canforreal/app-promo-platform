import { describe, expect, it } from "vitest";

import {
  parseTemplateRootFoundationV1,
  SUPPORTED_TEMPLATE_SCHEMA_VERSIONS,
  TEMPLATE_SCHEMA_LIMITS,
  TEMPLATE_SCHEMA_VERSION,
  TemplateRootFoundationValidationError,
  canvasV1Schema,
  canonicalIdentifierSchema,
  exactSemVerSchema,
  isWithinSerializedTemplateSizeLimit,
  templateAccessTierV1Schema,
  templateCategoryRefV1Schema,
  templateMetadataV1Schema,
  templateSchemaVersionV1Schema,
  templateVersionSchema,
  utf8ByteLength,
  validateTemplateRootFoundationV1,
} from "../src/index.ts";

function validFoundation() {
  return {
    schemaVersion: "1.0",
    templateId: "template_productivity_01",
    templateVersion: "1.2.3",
    metadata: {
      name: "Productivity Launch",
      locale: "en-US",
      description: "A concise launch template.",
    },
    category: {
      categoryId: "productivity",
      subcategoryId: "task-management",
    },
    accessTier: "creator",
    canvas: {
      width: 1080,
      height: 1920,
    },
    themeTokens: {
      primary: "#7C3AED",
      secondary: "#2563EB",
      accent: "#F59E0B",
      background: "#0F172A",
      text: "#FFFFFF",
    },
    scenes: [{ id: "intro", durationMs: 1_000, layers: [] }],
  };
}

describe("schema and template versions", () => {
  it("accepts only the supported schema version", () => {
    expect(TEMPLATE_SCHEMA_VERSION).toBe("1.0");
    expect(SUPPORTED_TEMPLATE_SCHEMA_VERSIONS).toEqual(["1.0"]);
    expect(templateSchemaVersionV1Schema.parse("1.0")).toBe("1.0");

    for (const value of ["1", "1.1", "2.0", "latest", ""]) {
      expect(templateSchemaVersionV1Schema.safeParse(value).success).toBe(
        false,
      );
    }
  });

  it("accepts exact SemVer 2.0.0 values", () => {
    for (const value of [
      "1.0.0",
      "1.2.3",
      "2.0.0",
      "1.0.0-alpha.1",
      "1.0.0+build.5",
    ]) {
      expect(exactSemVerSchema.parse(value)).toBe(value);
    }
  });

  it("rejects ranges, aliases, malformed versions, and leading zeroes", () => {
    for (const value of [
      "^1.0.0",
      "~1.0.0",
      "latest",
      "1.0",
      "v1.0.0",
      "01.0.0",
      "1.0.0-01",
    ]) {
      expect(templateVersionSchema.safeParse(value).success).toBe(false);
    }
  });

  it("keeps schemaVersion and templateVersion validation separate", () => {
    const value = validFoundation();
    expect(parseTemplateRootFoundationV1(value)).toMatchObject({
      schemaVersion: "1.0",
      templateVersion: "1.2.3",
    });

    expect(
      validateTemplateRootFoundationV1({
        ...value,
        schemaVersion: "1.0.0",
        templateVersion: "1.0",
      }),
    ).toMatchObject({ valid: false });
  });
});

describe("identifiers", () => {
  it("accepts canonical identifiers", () => {
    expect(canonicalIdentifierSchema.parse("Template_01-alpha")).toBe(
      "Template_01-alpha",
    );
  });

  it.each([
    "",
    "has whitespace",
    "../escape",
    "path/value",
    "path\\value",
    "has.dot",
  ])("rejects invalid identifier %j", (value) => {
    expect(canonicalIdentifierSchema.safeParse(value).success).toBe(false);
  });

  it("rejects over-length identifiers", () => {
    expect(
      canonicalIdentifierSchema.safeParse(
        "a".repeat(TEMPLATE_SCHEMA_LIMITS.identifierLength + 1),
      ).success,
    ).toBe(false);
  });
});

describe("metadata", () => {
  it("accepts the exact metadata contract", () => {
    expect(
      templateMetadataV1Schema.parse({
        name: "Ürün Tanıtımı 🚀",
        locale: "tr-TR",
        description: "Düz metin açıklama.",
      }),
    ).toEqual({
      name: "Ürün Tanıtımı 🚀",
      locale: "tr-TR",
      description: "Düz metin açıklama.",
    });
  });

  it("requires name and locale", () => {
    expect(templateMetadataV1Schema.safeParse({ locale: "en" }).success).toBe(
      false,
    );
    expect(templateMetadataV1Schema.safeParse({ name: "Name" }).success).toBe(
      false,
    );
  });

  it("rejects oversized strings, executable markup, and unknown fields", () => {
    expect(
      templateMetadataV1Schema.safeParse({
        name: "a".repeat(TEMPLATE_SCHEMA_LIMITS.nameLength + 1),
        locale: "en",
      }).success,
    ).toBe(false);
    expect(
      templateMetadataV1Schema.safeParse({
        name: "<script>alert(1)</script>",
        locale: "en",
      }).success,
    ).toBe(false);
    expect(
      templateMetadataV1Schema.safeParse({
        name: "Name",
        locale: "en",
        script: "alert(1)",
      }).success,
    ).toBe(false);
  });

  it("rejects class instances rather than persisting runtime objects", () => {
    class Metadata {
      name = "Name";
      locale = "en";
    }

    expect(templateMetadataV1Schema.safeParse(new Metadata()).success).toBe(
      false,
    );
  });
});

describe("category, access tier, and canvas", () => {
  it("validates category references without catalog lookup", () => {
    expect(
      templateCategoryRefV1Schema.parse({
        categoryId: "technology",
        subcategoryId: "developer-tools",
      }),
    ).toEqual({
      categoryId: "technology",
      subcategoryId: "developer-tools",
    });
    expect(templateCategoryRefV1Schema.safeParse({}).success).toBe(false);
    expect(
      templateCategoryRefV1Schema.safeParse({
        categoryId: "../technology",
      }).success,
    ).toBe(false);
    expect(
      templateCategoryRefV1Schema.safeParse({
        categoryId: "technology",
        catalogRecord: 42,
      }).success,
    ).toBe(false);
  });

  it("allows only documented access tiers", () => {
    for (const value of ["free", "creator", "pro"]) {
      expect(templateAccessTierV1Schema.parse(value)).toBe(value);
    }
    expect(templateAccessTierV1Schema.safeParse("enterprise").success).toBe(
      false,
    );
  });

  it("accepts bounded integer canvas dimensions", () => {
    expect(canvasV1Schema.parse({ width: 1, height: 16_384 })).toEqual({
      width: 1,
      height: 16_384,
    });
  });

  it.each([0, -1, 1.5, 16_385, Number.POSITIVE_INFINITY])(
    "rejects invalid canvas dimension %j",
    (width) => {
      expect(canvasV1Schema.safeParse({ width, height: 1080 }).success).toBe(
        false,
      );
    },
  );

  it("rejects unknown canvas fields", () => {
    expect(
      canvasV1Schema.safeParse({ width: 1080, height: 1920, dpi: 72 }).success,
    ).toBe(false);
  });
});

describe("root foundation", () => {
  it("normalizes omitted tags to an empty array", () => {
    expect(parseTemplateRootFoundationV1(validFoundation())).toMatchObject({
      tags: [],
      inputs: [],
      dependencies: [],
      scenes: [{ id: "intro", layers: [] }],
      transitions: [],
      aspectVariants: [],
      durationVariants: [],
      audioTracks: [],
    });
  });

  it("preserves explicit unique tags without sorting", () => {
    expect(
      parseTemplateRootFoundationV1({
        ...validFoundation(),
        tags: ["second", "first"],
      }).tags,
    ).toEqual(["second", "first"]);
  });

  it("requires themeTokens and parses real inputs while preserving dependencies", () => {
    const value = validFoundation();
    const withoutThemeTokens: Record<string, unknown> = { ...value };
    delete withoutThemeTokens.themeTokens;
    expect(validateTemplateRootFoundationV1(withoutThemeTokens).valid).toBe(
      false,
    );

    expect(
      parseTemplateRootFoundationV1({
        ...value,
        inputs: [
          {
            id: "app-name",
            type: "text",
            label: "App name",
            required: true,
          },
        ],
        dependencies: [
          {
            dependencyId: "font-main",
            type: "font",
            resourceId: "inter",
            version: "1.0.0",
          },
        ],
      }),
    ).toMatchObject({
      inputs: [{ id: "app-name", type: "text" }],
      dependencies: [{ dependencyId: "font-main", type: "font" }],
    });
  });

  it("rejects invalid inputs and theme maps through root validation", () => {
    const invalidInput = validateTemplateRootFoundationV1({
      ...validFoundation(),
      inputs: [
        { id: "app-name", type: "script", label: "App", required: true },
      ],
    });
    expect(invalidInput).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "unsupported_input_type" })],
    });

    const invalidTheme = validateTemplateRootFoundationV1({
      ...validFoundation(),
      themeTokens: {
        primary: "#FFFFFF",
        secondary: "#FFFFFF",
        accent: "#FFFFFF",
        background: "#FFFFFF",
      },
    });
    expect(invalidTheme).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "missing_core_theme_token" })],
    });
  });

  it("rejects duplicate, excessive, and invalid tags", () => {
    for (const tags of [
      ["duplicate", "duplicate"],
      Array.from(
        { length: TEMPLATE_SCHEMA_LIMITS.tags + 1 },
        (_, index) => `tag-${index}`,
      ),
      ["invalid.tag"],
    ]) {
      expect(
        validateTemplateRootFoundationV1({ ...validFoundation(), tags }).valid,
      ).toBe(false);
    }
  });

  it("uses stable validation codes and never returns a partial value", () => {
    const result = validateTemplateRootFoundationV1({
      ...validFoundation(),
      schemaVersion: "2.0",
      tags: ["same", "same"],
    });

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.map((issue) => issue.code)).toEqual(
        expect.arrayContaining(["unsupported_schema_version", "duplicate_tag"]),
      );
      expect("data" in result).toBe(false);
      expect(result.errors.every((issue) => issue.severity === "error")).toBe(
        true,
      );
    }
  });

  it("requires real scenes and rejects arbitrary root extensions", () => {
    const withoutScenes: Record<string, unknown> = { ...validFoundation() };
    delete withoutScenes.scenes;
    expect(validateTemplateRootFoundationV1(withoutScenes).valid).toBe(false);

    for (const extension of [
      { script: "alert(1)" },
      { scenes: [] },
      { arbitraryChildren: [{ nested: true }] },
    ]) {
      expect(
        validateTemplateRootFoundationV1({
          ...validFoundation(),
          ...extension,
        }).valid,
      ).toBe(false);
    }
  });

  it("composes valid Task 8 structures without claiming semantic validity", () => {
    const result = parseTemplateRootFoundationV1({
      ...validFoundation(),
      transitions: [
        {
          fromSceneId: "intro",
          toSceneId: "later",
          type: "fade",
          durationMs: 100,
          easing: "easeInOut",
        },
      ],
      aspectVariants: [
        {
          id: "square",
          canvas: { width: 1080, height: 1080 },
          layerOverrides: { hero: { transform: { x: 10 }, visible: true } },
        },
      ],
      durationVariants: [{ id: "short", sceneDurationsMs: { intro: 800 } }],
      audioTracks: [
        {
          id: "music",
          source: { kind: "input", inputId: "music-input" },
          startMs: 0,
          volume: 0.5,
          loop: false,
        },
      ],
    });

    expect(result.transitions).toHaveLength(1);
    expect(result.aspectVariants).toHaveLength(1);
    expect(result.durationVariants).toHaveLength(1);
    expect(result.audioTracks[0]).toMatchObject({
      sourceOffsetMs: 0,
      fadeInMs: 0,
      fadeOutMs: 0,
    });
  });

  it("rejects invalid Task 8 structures at the root boundary", () => {
    for (const extension of [
      { transitions: [{ type: "custom" }] },
      { aspectVariants: [{ id: "mobile" }] },
      { durationVariants: [{ id: "short", sceneDurationsMs: { intro: 0 } }] },
      { audioTracks: [{ id: "music", source: "https://example.test/a.mp3" }] },
    ]) {
      expect(
        validateTemplateRootFoundationV1({
          ...validFoundation(),
          ...extension,
        }).valid,
      ).toBe(false);
    }
  });

  it("rejects functions and non-plain root objects", () => {
    expect(
      validateTemplateRootFoundationV1({
        ...validFoundation(),
        metadata: { name: "Name", locale: "en", execute: () => undefined },
      }).valid,
    ).toBe(false);

    class RootFoundation {
      schemaVersion = "1.0";
      templateId = "template";
      templateVersion = "1.0.0";
      metadata = { name: "Name", locale: "en" };
      category = { categoryId: "category" };
      accessTier = "free";
      canvas = { width: 1, height: 1 };
    }

    expect(validateTemplateRootFoundationV1(new RootFoundation()).valid).toBe(
      false,
    );
  });

  it("throws a structured foundation error from the explicit parser", () => {
    try {
      parseTemplateRootFoundationV1({
        ...validFoundation(),
        accessTier: "vip",
      });
      expect.fail("Expected parsing to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(TemplateRootFoundationValidationError);
      expect(
        (error as TemplateRootFoundationValidationError).issues[0]?.code,
      ).toBe("invalid_access_tier");
    }
  });
});

describe("UTF-8 serialized-size foundation", () => {
  it("counts ASCII and multibyte Unicode bytes", () => {
    expect(utf8ByteLength("abc")).toBe(3);
    expect(utf8ByteLength("ş")).toBe(2);
    expect(utf8ByteLength("🚀")).toBe(4);
    expect(utf8ByteLength("aş🚀")).toBe(7);
  });

  it("uses an inclusive byte boundary", () => {
    const maximum = 8;
    expect(
      isWithinSerializedTemplateSizeLimit("a".repeat(maximum), maximum),
    ).toBe(true);
    expect(
      isWithinSerializedTemplateSizeLimit("a".repeat(maximum + 1), maximum),
    ).toBe(false);
    expect(isWithinSerializedTemplateSizeLimit("🚀🚀", maximum)).toBe(true);
    expect(isWithinSerializedTemplateSizeLimit("🚀🚀a", maximum)).toBe(false);
  });

  it("defaults to the canonical one-MiB serialized template limit", () => {
    expect(
      isWithinSerializedTemplateSizeLimit(
        "a".repeat(TEMPLATE_SCHEMA_LIMITS.serializedTemplateBytes),
      ),
    ).toBe(true);
    expect(
      isWithinSerializedTemplateSizeLimit(
        "a".repeat(TEMPLATE_SCHEMA_LIMITS.serializedTemplateBytes + 1),
      ),
    ).toBe(false);
  });
});

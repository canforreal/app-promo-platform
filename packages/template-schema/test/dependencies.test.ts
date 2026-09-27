import { describe, expect, it } from "vitest";

import {
  assetDependencyV1Schema,
  dependencyCollectionV1Schema,
  dependencyIdSchema,
  dependencyV1Schema,
  deviceDependencyV1Schema,
  fontDependencyV1Schema,
  parseTemplateRootFoundationV1,
  resourceIdSchema,
  validateDependencyCollectionV1,
  validateTemplateRootFoundationV1,
  type DependencyV1,
} from "../src/index.ts";

function validFoundation() {
  return {
    schemaVersion: "1.0",
    templateId: "template_dependency_test",
    templateVersion: "1.0.0",
    metadata: { name: "Dependency Test", locale: "en" },
    category: { categoryId: "technology" },
    accessTier: "free",
    canvas: { width: 1080, height: 1920 },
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

const fontDependency = {
  dependencyId: "font-main",
  type: "font",
  resourceId: "inter",
  version: "1.0.0",
} as const;

const deviceDependency = {
  dependencyId: "device-primary",
  type: "device",
  resourceId: "iphone-17-pro",
  version: "2.4.1",
} as const;

const imageAssetDependency = {
  dependencyId: "asset-background",
  type: "asset",
  resourceId: "background-grid",
  version: "10.0.0",
  mediaType: "image",
} as const;

describe("dependency identity", () => {
  it("uses the canonical identifier rules for dependencyId and resourceId", () => {
    expect(dependencyIdSchema.parse("font-main_01")).toBe("font-main_01");
    expect(resourceIdSchema.parse("platform-font_01")).toBe("platform-font_01");

    for (const value of [
      "",
      "has whitespace",
      "../escape",
      "path/value",
      "C:\\font.ttf",
      "https://example.com/font.woff2",
    ]) {
      expect(dependencyIdSchema.safeParse(value).success).toBe(false);
      expect(resourceIdSchema.safeParse(value).success).toBe(false);
    }
  });

  it("accepts exact SemVer and rejects ranges or missing versions", () => {
    expect(dependencyV1Schema.parse(fontDependency).version).toBe("1.0.0");

    for (const version of ["^1.0.0", "~1.0.0", ">=1.0.0", "1.x", "latest"])
      expect(
        dependencyV1Schema.safeParse({ ...fontDependency, version }).success,
      ).toBe(false);

    const withoutVersion = {
      dependencyId: fontDependency.dependencyId,
      type: fontDependency.type,
      resourceId: fontDependency.resourceId,
    };
    expect(dependencyV1Schema.safeParse(withoutVersion).success).toBe(false);
  });

  it("rejects unknown common fields", () => {
    expect(
      dependencyV1Schema.safeParse({
        ...fontDependency,
        displayName: "Inter",
      }).success,
    ).toBe(false);
  });
});

describe("dependency variants", () => {
  it("accepts the exact font dependency shape", () => {
    expect(fontDependencyV1Schema.parse(fontDependency)).toEqual(
      fontDependency,
    );
  });

  it("rejects invalid font dependencies", () => {
    expect(
      fontDependencyV1Schema.safeParse({
        ...fontDependency,
        resourceId: "https://fonts.example/inter.woff2",
      }).success,
    ).toBe(false);
    expect(
      fontDependencyV1Schema.safeParse({
        ...fontDependency,
        version: "1.0",
      }).success,
    ).toBe(false);
    expect(
      fontDependencyV1Schema.safeParse({ ...fontDependency, url: "remote" })
        .success,
    ).toBe(false);
  });

  it("accepts the exact device dependency shape", () => {
    expect(deviceDependencyV1Schema.parse(deviceDependency)).toEqual(
      deviceDependency,
    );
  });

  it("rejects invalid device dependencies", () => {
    const withoutResource = {
      dependencyId: deviceDependency.dependencyId,
      type: deviceDependency.type,
      version: deviceDependency.version,
    };
    expect(deviceDependencyV1Schema.safeParse(withoutResource).success).toBe(
      false,
    );
    expect(
      deviceDependencyV1Schema.safeParse({
        ...deviceDependency,
        version: "latest",
      }).success,
    ).toBe(false);
    expect(
      deviceDependencyV1Schema.safeParse({
        ...deviceDependency,
        frameSvg: "<svg></svg>",
      }).success,
    ).toBe(false);
  });

  it.each(["image", "video", "audio"] as const)(
    "accepts a %s asset dependency",
    (mediaType) => {
      expect(
        assetDependencyV1Schema.parse({
          ...imageAssetDependency,
          dependencyId: `asset-${mediaType}`,
          mediaType,
        }).mediaType,
      ).toBe(mediaType);
    },
  );

  it("rejects invalid asset media types and unknown fields", () => {
    expect(
      assetDependencyV1Schema.safeParse({
        ...imageAssetDependency,
        mediaType: "document",
      }).success,
    ).toBe(false);
    expect(
      assetDependencyV1Schema.safeParse({
        ...imageAssetDependency,
        base64: "AA==",
      }).success,
    ).toBe(false);
  });

  it("rejects class instances as non-JSON dependency objects", () => {
    class FontDependency {
      dependencyId = "font-main";
      type = "font";
      resourceId = "inter";
      version = "1.0.0";
    }

    expect(fontDependencyV1Schema.safeParse(new FontDependency()).success).toBe(
      false,
    );
    expect(dependencyV1Schema.safeParse(new FontDependency()).success).toBe(
      false,
    );
  });
});

describe("DependencyV1 union", () => {
  it.each([
    fontDependency,
    deviceDependency,
    imageAssetDependency,
  ] satisfies readonly DependencyV1[])(
    "selects the $type branch",
    (dependency) => {
      expect(dependencyV1Schema.parse(dependency)).toEqual(dependency);
    },
  );

  it.each(["component", "script", "plugin", "shader", "remote"])(
    "rejects unsupported dependency type %s",
    (type) => {
      expect(
        dependencyV1Schema.safeParse({ ...fontDependency, type }).success,
      ).toBe(false);
    },
  );

  it("supports TypeScript narrowing by dependency type", () => {
    function identify(dependency: DependencyV1): string {
      switch (dependency.type) {
        case "font":
          return `font:${dependency.resourceId}`;
        case "device":
          return `device:${dependency.resourceId}`;
        case "asset":
          return `asset:${dependency.mediaType}:${dependency.resourceId}`;
      }
    }

    expect(identify(dependencyV1Schema.parse(fontDependency))).toBe(
      "font:inter",
    );
    expect(identify(dependencyV1Schema.parse(deviceDependency))).toBe(
      "device:iphone-17-pro",
    );
    expect(identify(dependencyV1Schema.parse(imageAssetDependency))).toBe(
      "asset:image:background-grid",
    );
  });
});

describe("dependency collection", () => {
  it("accepts empty, single, and multiple dependency collections", () => {
    expect(dependencyCollectionV1Schema.parse([])).toEqual([]);
    expect(dependencyCollectionV1Schema.parse([fontDependency])).toEqual([
      fontDependency,
    ]);
    expect(
      dependencyCollectionV1Schema.parse([
        fontDependency,
        deviceDependency,
        imageAssetDependency,
      ]),
    ).toHaveLength(3);
  });

  it("rejects duplicate dependencyId values across types", () => {
    const result = validateDependencyCollectionV1([
      fontDependency,
      { ...deviceDependency, dependencyId: fontDependency.dependencyId },
    ]);

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: "duplicate_dependency_id",
            path: [1, "dependencyId"],
            severity: "error",
          }),
        ]),
      );
    }
  });

  it("allows repeated resourceId values when dependencyIds are unique", () => {
    expect(
      dependencyCollectionV1Schema.safeParse([
        fontDependency,
        {
          ...fontDependency,
          dependencyId: "font-main-alternate-version",
          version: "2.0.0",
        },
      ]).success,
    ).toBe(true);
  });

  it("returns stable codes for structural dependency errors", () => {
    const unsupported = validateDependencyCollectionV1([
      { ...fontDependency, type: "component" },
    ]);
    const invalidVersion = validateDependencyCollectionV1([
      { ...fontDependency, version: "^1.0.0" },
    ]);
    const invalidMedia = validateDependencyCollectionV1([
      { ...imageAssetDependency, mediaType: "document" },
    ]);

    expect(unsupported).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({ code: "unsupported_dependency_type" }),
      ],
    });
    expect(invalidVersion).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "invalid_dependency_version" })],
    });
    expect(invalidMedia).toMatchObject({
      valid: false,
      errors: [expect.objectContaining({ code: "invalid_asset_media_type" })],
    });
  });
});

describe("root dependency composition", () => {
  it("normalizes omitted dependencies to an empty array", () => {
    expect(
      parseTemplateRootFoundationV1(validFoundation()).dependencies,
    ).toEqual([]);
  });

  it("parses real typed dependencies without accepting other child models", () => {
    expect(
      parseTemplateRootFoundationV1({
        ...validFoundation(),
        dependencies: [fontDependency, imageAssetDependency],
      }).dependencies,
    ).toEqual([fontDependency, imageAssetDependency]);

    expect(
      validateTemplateRootFoundationV1({
        ...validFoundation(),
        dependencies: [fontDependency],
        scenes: [],
      }).valid,
    ).toBe(false);
  });

  it("rejects invalid dependencies through root validation", () => {
    const result = validateTemplateRootFoundationV1({
      ...validFoundation(),
      dependencies: [{ ...fontDependency, type: "component" }],
    });

    expect(result).toMatchObject({
      valid: false,
      errors: [
        expect.objectContaining({ code: "unsupported_dependency_type" }),
      ],
    });
  });
});

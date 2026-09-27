import { describe, expect, it } from "vitest";

import {
  SCENE_GRAPH_VERSION,
  engineExactSemVerV1Schema,
  engineIdentifierV1Schema,
  matrix2DV1Schema,
  resolvedDeviceRefV1Schema,
  resolvedFontRefV1Schema,
  resolvedMediaSourceV1Schema,
  resolvedVisualNodeTypeV1Schema,
  runtimeMediaRefV1Schema,
} from "../src/index.ts";
import { identityMatrix } from "./fixtures.ts";

describe("Scene Graph identity contracts", () => {
  it("publishes only Scene Graph version 1.1", () => {
    expect(SCENE_GRAPH_VERSION).toBe("1.1");
  });

  it("accepts canonical identifiers and rejects unsafe forms", () => {
    expect(engineIdentifierV1Schema.parse("scene-main_01")).toBe(
      "scene-main_01",
    );
    for (const value of [
      "",
      "has space",
      "../escape",
      "path/value",
      "x".repeat(129),
    ]) {
      expect(engineIdentifierV1Schema.safeParse(value).success).toBe(false);
    }
  });

  it("accepts exact SemVer and rejects ranges, partials, latest, and leading v", () => {
    expect(engineExactSemVerV1Schema.parse("1.2.3-beta.1+build.5")).toBe(
      "1.2.3-beta.1+build.5",
    );
    for (const value of ["1.0", "^1.0.0", "~1.0.0", "latest", "v1.0.0"]) {
      expect(engineExactSemVerV1Schema.safeParse(value).success).toBe(false);
    }
  });

  it("defines exactly seven renderer-visible node types", () => {
    expect(resolvedVisualNodeTypeV1Schema.options).toEqual([
      "text",
      "image",
      "video",
      "shape",
      "device",
      "card",
      "effect",
    ]);
    for (const type of ["group", "audio", "component", "custom", "html"]) {
      expect(resolvedVisualNodeTypeV1Schema.safeParse(type).success).toBe(
        false,
      );
    }
  });
});

describe("Matrix2DV1", () => {
  it("accepts the exact finite JSON matrix shape including zero", () => {
    expect(matrix2DV1Schema.parse(identityMatrix)).toEqual(identityMatrix);
  });

  it("rejects NaN, infinities, missing values, and unknown fields", () => {
    for (const candidate of [
      { ...identityMatrix, a: Number.NaN },
      { ...identityMatrix, tx: Number.POSITIVE_INFINITY },
      { a: 1, b: 0, c: 0, d: 1, tx: 0 },
      { ...identityMatrix, scale: 1 },
    ]) {
      expect(matrix2DV1Schema.safeParse(candidate).success).toBe(false);
    }
  });

  it("round-trips through JSON", () => {
    expect(
      matrix2DV1Schema.parse(JSON.parse(JSON.stringify(identityMatrix))),
    ).toEqual(identityMatrix);
  });
});

describe("resolved reference contracts", () => {
  it.each([
    {
      source: "templateDependency",
      dependencyId: "font-main",
      resourceId: "inter",
      version: "1.0.0",
    },
    { source: "catalog", fontId: "inter", version: "2.0.0" },
    { source: "projectCustom", fontId: "brand-font", assetId: "asset-font" },
  ])("accepts font source $source", (font) => {
    expect(resolvedFontRefV1Schema.parse(font)).toEqual(font);
  });

  it("rejects malformed or transport-bearing font refs", () => {
    for (const font of [
      { source: "catalog", fontId: "inter", version: "latest" },
      { source: "remote", fontId: "inter", version: "1.0.0" },
      { source: "catalog", fontId: "../inter", version: "1.0.0" },
      {
        source: "catalog",
        fontId: "inter",
        version: "1.0.0",
        url: "https://example.test",
      },
    ]) {
      expect(resolvedFontRefV1Schema.safeParse(font).success).toBe(false);
    }
  });

  it.each(["image", "video", "audio"] as const)(
    "accepts template and runtime %s media identities",
    (mediaType) => {
      expect(
        resolvedMediaSourceV1Schema.safeParse({
          source: "templateAsset",
          dependencyId: `asset-${mediaType}`,
          resourceId: `${mediaType}-resource`,
          version: "1.0.0",
          mediaType,
        }).success,
      ).toBe(true);
      expect(
        resolvedMediaSourceV1Schema.safeParse({
          source: "runtimeMedia",
          media: { mediaId: `${mediaType}-upload`, mediaType },
        }).success,
      ).toBe(true);
    },
  );

  it("rejects unknown media kinds and transport data", () => {
    expect(
      runtimeMediaRefV1Schema.safeParse({
        mediaId: "file",
        mediaType: "document",
      }).success,
    ).toBe(false);
    for (const extra of ["url", "path", "file", "base64", "bytes"]) {
      expect(
        resolvedMediaSourceV1Schema.safeParse({
          source: "runtimeMedia",
          media: { mediaId: "image", mediaType: "image" },
          [extra]: "forbidden",
        }).success,
      ).toBe(false);
    }
  });

  it("accepts strict device identity and rejects renderer data", () => {
    const device = {
      dependencyId: "device-main",
      resourceId: "phone-pro",
      version: "1.0.0",
    };
    expect(resolvedDeviceRefV1Schema.parse(device)).toEqual(device);
    for (const extra of ["url", "path", "markup", "svg"]) {
      expect(
        resolvedDeviceRefV1Schema.safeParse({ ...device, [extra]: "forbidden" })
          .success,
      ).toBe(false);
    }
  });
});

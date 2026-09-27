import { describe, expect, it } from "vitest";

import {
  assetMediaSourceV1Schema,
  imageSourceV1Schema,
  managedMediaSourceV1Schema,
  videoSourceV1Schema,
} from "../src/index.ts";

describe("managed media sources", () => {
  it("accepts strict input and asset references", () => {
    expect(
      managedMediaSourceV1Schema.parse({
        kind: "input",
        inputId: "hero-screenshot",
      }),
    ).toEqual({ kind: "input", inputId: "hero-screenshot" });
    expect(
      assetMediaSourceV1Schema.parse({
        kind: "asset",
        dependencyId: "background-video",
      }),
    ).toEqual({ kind: "asset", dependencyId: "background-video" });
  });

  it("shares the same structural contract for image and video sources", () => {
    expect(
      imageSourceV1Schema.safeParse({ kind: "input", inputId: "image" })
        .success,
    ).toBe(true);
    expect(
      videoSourceV1Schema.safeParse({
        kind: "asset",
        dependencyId: "video",
      }).success,
    ).toBe(true);
  });

  it("rejects invalid kinds and identifier syntax", () => {
    for (const candidate of [
      { kind: "remote", url: "https://example.test/media.png" },
      { kind: "input", inputId: "../image" },
      { kind: "asset", dependencyId: "asset/video" },
    ]) {
      expect(managedMediaSourceV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });

  it("rejects unknown URL, filesystem, base64, and expression fields", () => {
    for (const candidate of [
      { kind: "input", inputId: "image", url: "https://example.test/x" },
      { kind: "asset", dependencyId: "image", path: "C:\\image.png" },
      {
        kind: "asset",
        dependencyId: "image",
        data: "data:image/png;base64,AA",
      },
      { kind: "input", inputId: "image", expression: "{{image}}" },
    ]) {
      expect(managedMediaSourceV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });

  it("rejects primitive and runtime-only source values", () => {
    class MediaSource {
      kind = "input";
      inputId = "image";
    }
    for (const candidate of [
      "https://example.test/image.png",
      "C:\\image.png",
      new URL("https://example.test/image.png"),
      new MediaSource(),
    ]) {
      expect(managedMediaSourceV1Schema.safeParse(candidate).success).toBe(
        false,
      );
    }
  });
});

import { readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, expectTypeOf, it } from "vitest";

import * as publicRenderer from "../src/index.js";
import type {
  PreparedDeviceAssetV1,
  PreparedDeviceScreenGeometryV1,
  PreparedDrawableV1,
  PreparedFontV1,
  PreparedImageV1,
  PreparedVideoFrameRequestV1,
  PreparedVideoFrameV1,
  SceneRendererProviderResultV1,
  SceneRendererResourceProviderV1,
} from "../src/index.js";

function productionSources(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory()
      ? productionSources(path)
      : extname(entry.name) === ".ts"
        ? [readFileSync(path, "utf8")]
        : [];
  });
}

describe("Task 2 public package boundary", () => {
  it("exports the exact Task 2 type family", () => {
    expectTypeOf<PreparedDrawableV1>().toHaveProperty("drawable");
    expectTypeOf<PreparedImageV1>().toHaveProperty("mediaType");
    expectTypeOf<PreparedVideoFrameRequestV1>().toHaveProperty(
      "requestedPlaybackMs",
    );
    expectTypeOf<PreparedVideoFrameV1>().toHaveProperty("resolvedPlaybackMs");
    expectTypeOf<PreparedFontV1>().toHaveProperty("cssFamily");
    expectTypeOf<PreparedDeviceScreenGeometryV1>().toHaveProperty(
      "cornerRadiusRatio",
    );
    expectTypeOf<PreparedDeviceAssetV1>().toHaveProperty("screen");
    expectTypeOf<
      SceneRendererProviderResultV1<PreparedImageV1>
    >().toMatchTypeOf<
      { ok: true; value: PreparedImageV1 } | { ok: false; reason: string }
    >();
    expectTypeOf<SceneRendererResourceProviderV1>().toHaveProperty(
      "prepareDevice",
    );
  });

  it("does not expose runtime internals beyond the Task 9 operation", () => {
    expect(Object.keys(publicRenderer)).toEqual(["renderSceneGraphToCanvasV1"]);
    for (const name of [
      "validatePreparedImageV1",
      "validatePreparedVideoFrameV1",
      "validatePreparedFontV1",
      "validatePreparedDeviceAssetV1",
      "mapProviderFailureV1",
      "invokeProviderOperationV1",
      "SceneRendererRenderInputV1",
    ]) {
      expect(publicRenderer).not.toHaveProperty(name);
    }
  });

  it("keeps production source inside the resource-boundary scope", () => {
    const source = productionSources(
      fileURLToPath(new URL("../src", import.meta.url)),
    ).join("\n");
    for (const forbidden of [
      /@app-promo\/template-schema/u,
      /\bfetch\s*\(/u,
      /XMLHttpRequest/u,
      /FileReader/u,
      /["']node:(?:fs|path)["']/u,
      /\bMath\.random\b/u,
      /\bDate\.now\b/u,
      /\bperformance\.now\b/u,
      /\bdevicePixelRatio\b/u,
      /\bconsole\.(?:log|error)\b/u,
      /\bprepareAudio\b/u,
    ]) {
      expect(source).not.toMatch(forbidden);
    }
  });
});

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

describe("Browser Bridge V1 source boundary", () => {
  it("uses the frozen public composition chain and private bridge global", async () => {
    const source = await readFile(
      fileURLToPath(new URL("./browser-bridge.ts", import.meta.url)),
      "utf8",
    );
    for (const symbol of [
      "createDocumentCanvasEnvironmentV1",
      "createBrowserDisplayCanvasTargetV1",
      "createBrowserCanvasSurfaceFactoryV1",
      "createDocumentBrowserResourceEnvironmentV1",
      "createBrowserPreviewResourceSessionV1",
      "createBrowserLivePreviewControllerV1",
    ])
      expect(source).toContain(symbol);
    expect(source).toContain("__APP_PROMO_IMAGE_VALIDATION_V1__");
    expect(source).toContain('sceneGraphVersion: "1.1"');
    expect(source).toContain('premultiplyAlpha: "none"');
    expect(source).toContain('colorSpaceConversion: "none"');
    expect(source).not.toContain("renderSceneGraphToCanvasV1");
  });
});

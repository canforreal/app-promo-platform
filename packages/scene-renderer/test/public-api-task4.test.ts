import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import * as publicRenderer from "../src/index.js";

describe("Task 4 package and ownership boundary", () => {
  it("keeps every text layout/render helper internal", () => {
    expect(Object.keys(publicRenderer)).toEqual(["renderSceneGraphToCanvasV1"]);
    for (const name of [
      "layoutTextNodeV1",
      "drawTextLayoutV1",
      "renderTextNodeToScratchV1",
    ]) {
      expect(publicRenderer).not.toHaveProperty(name);
    }
  });

  it("contains no provider, DOM, async, or later-task operation", () => {
    const source = readFileSync(
      fileURLToPath(
        new URL("../src/internal/text-rendering.ts", import.meta.url),
      ),
      "utf8",
    );
    for (const forbidden of [
      /prepareFont/u,
      /prepareImage/u,
      /prepareVideoFrame/u,
      /prepareDevice/u,
      /getBoundingClientRect/u,
      /innerHTML/u,
      /\beval\b/u,
      /\bFunction\b/u,
      /\bfetch\s*\(/u,
      /XMLHttpRequest/u,
      /["']node:fs["']/u,
      /\bMath\.random\b/u,
      /\bDate\.now\b/u,
      /\bperformance\.now\b/u,
      /\bdevicePixelRatio\b/u,
      /\basync\b/u,
      /\bawait\b/u,
      /SceneRendererRenderInputV1/u,
      /renderSceneGraphToCanvasV1/u,
      /\bArial\b/u,
      /\bsans-serif\b/u,
      /\bsystem-ui\b/u,
    ]) {
      expect(source).not.toMatch(forbidden);
    }
  });
});

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import * as publicRenderer from "../src/index.js";

describe("Task 3 package and ownership boundary", () => {
  it("keeps every Task 3 helper internal", () => {
    expect(Object.keys(publicRenderer)).toEqual(["renderSceneGraphToCanvasV1"]);
    for (const name of [
      "drawNodeToScratchWithWorldStateV1",
      "compositeNodeScratchToSceneV1",
      "renderVisualLayersToSceneV1",
      "clipLocalRectV1",
      "clipRoundedRectV1",
    ]) {
      expect(publicRenderer).not.toHaveProperty(name);
    }
  });

  it("contains no node dispatch, provider, surface factory, or async orchestration", () => {
    const source = readFileSync(
      fileURLToPath(new URL("../src/internal/common-node.ts", import.meta.url)),
      "utf8",
    );
    for (const forbidden of [
      /switch\s*\(/u,
      /\.type\s*===/u,
      /prepareImage/u,
      /prepareVideoFrame/u,
      /prepareFont/u,
      /prepareDevice/u,
      /SceneRendererSurfaceFactoryV1/u,
      /\.release\s*\(/u,
      /\basync\b/u,
      /\bawait\b/u,
      /SceneRendererRenderInputV1/u,
      /renderSceneGraphToCanvasV1/u,
    ]) {
      expect(source).not.toMatch(forbidden);
    }
  });
});

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import * as publicApi from "../src/index.js";

describe("browser live-preview public boundary", () => {
  it("exports only the host, resource-session and controller operations", () => {
    expect(Object.keys(publicApi).sort()).toEqual([
      "createBrowserCanvasSurfaceFactoryV1",
      "createBrowserDisplayCanvasTargetV1",
      "createBrowserLivePreviewControllerV1",
      "createBrowserLivePreviewHostControllerV1",
      "createBrowserLivePreviewPlaybackControllerV1",
      "createBrowserPreviewResourceSessionV1",
      "createDocumentBrowserResourceEnvironmentV1",
      "createDocumentCanvasEnvironmentV1",
      "ensureBrowserCanvasBackingSizeV1",
      "inspectBrowserCanvasCapabilityV1",
      "resolveBrowserContainSizeV1",
    ]);
  });

  it("keeps the Task 3 Canvas foundation free of later-task imports", () => {
    const source = readFileSync(
      new URL("../src/canvas-foundation.ts", import.meta.url),
      "utf8",
    );

    expect(source).not.toMatch(/@app-promo\/template-engine/);
    expect(source).not.toMatch(
      /react|next\/|requestAnimationFrame|fetch\(|createObjectURL/,
    );
    expect(source).not.toMatch(
      /resourceProvider|prepareImage|prepareVideoFrame|controller/,
    );
    expect(source).not.toMatch(/renderSceneGraphToCanvasV1/);
  });

  it("keeps controller, scheduler, React, direct IO and arbitrary URL loading out", () => {
    const source = ["resource-session.ts", "browser-resource-environment.ts"]
      .map((file) =>
        readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8"),
      )
      .join("\n");

    expect(source).not.toMatch(/react|next\/|requestAnimationFrame/);
    expect(source).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|WebSocket/);
    expect(source).not.toMatch(/renderSceneGraphToCanvasV1/);
    expect(source).not.toMatch(/controller|scheduler|quality cadence/i);
  });

  it("keeps the Task 5 controller free of scheduler, quality, React and Task 4 implementation", () => {
    const source = readFileSync(
      new URL("../src/controller.ts", import.meta.url),
      "utf8",
    );

    expect(source).not.toMatch(
      /requestAnimationFrame|cancelAnimationFrame|document\.visibilityState/,
    );
    expect(source).not.toMatch(
      /reduced.?motion|hardwareConcurrency|quality cadence|react|next\//i,
    );
    expect(source).not.toMatch(
      /fetch\(|XMLHttpRequest|WebSocket|createObjectURL|revokeObjectURL/,
    );
    expect(source).not.toMatch(/decodeImage|snapshotVideo|loadFont|loadVideo/);
  });

  it("keeps the Task 6 playback layer on the injected scheduler and out of Task 7/8", () => {
    const source = readFileSync(
      new URL("../src/playback-controller.ts", import.meta.url),
      "utf8",
    );

    expect(source).not.toMatch(
      /performance\.now|Date\.now|setInterval|document\.visibilityState/,
    );
    expect(source).not.toMatch(
      /reduced.?motion|hardwareConcurrency|devicePixelRatio|ResizeObserver|from ["']react|next\//i,
    );
    expect(source).not.toMatch(
      /compileTemplateV1|resolveTemplateAtTimeV1|renderSceneGraphToCanvasV1/,
    );
  });

  it("keeps the Task 7 host on composition seams and out of lower-layer and Task 8 work", () => {
    const source = readFileSync(
      new URL("../src/host-controller.ts", import.meta.url),
      "utf8",
    );

    expect(source).not.toMatch(
      /compileTemplateV1|resolveSceneGraphAtTime|renderSceneGraphToCanvasV1/,
    );
    expect(source).not.toMatch(
      /performance\.now|Date\.now|setInterval|setTimeout|devicePixelRatio/,
    );
    expect(source).not.toMatch(/ResizeObserver|from ["']react|next\//i);
    expect(source).not.toMatch(/inspectBrowserCanvasCapabilityV1/);
  });
});

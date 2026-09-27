import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type {
  ResolvedDeviceNodeV1,
  ResolvedVideoNodeV1,
  ResolvedVisualNodeV1,
} from "@app-promo/template-engine";
import { describe, expect, it } from "vitest";

import * as publicRenderer from "../src/index.js";
import type {
  PreparedDeviceAssetV1,
  PreparedImageV1,
  PreparedVideoFrameV1,
} from "../src/index.js";
import { renderVisualLayersToSceneV1 } from "../src/internal/common-node.js";
import {
  renderDeviceNodeToScratchV1,
  renderVideoNodeToScratchV1,
} from "../src/internal/device-video-rendering.js";
import {
  createFakeSurface,
  type FakeCanvasContext,
} from "./canvas-fixtures.js";

const path = ["activeScenes", 0, "layers", 0] as const;
const videoDrawable = {} as CanvasImageSource;
const imageDrawable = {} as CanvasImageSource;
const frameDrawable = {} as CanvasImageSource;

const preparedVideo: PreparedVideoFrameV1 = {
  drawable: videoDrawable,
  intrinsicWidth: 200,
  intrinsicHeight: 100,
  originClean: true,
  mediaType: "video",
  resolvedPlaybackMs: 12.5,
};

const preparedImage: PreparedImageV1 = {
  drawable: imageDrawable,
  intrinsicWidth: 100,
  intrinsicHeight: 100,
  originClean: true,
  mediaType: "image",
};

const preparedDevice: PreparedDeviceAssetV1 = {
  frameDrawable: {
    drawable: frameDrawable,
    intrinsicWidth: 400,
    intrinsicHeight: 200,
    originClean: true,
    mediaType: "image",
  },
  screen: {
    xRatio: 0.1,
    yRatio: 0.2,
    widthRatio: 0.8,
    heightRatio: 0.6,
    cornerRadiusRatio: 0.1,
  },
};

const common = {
  sceneId: "scene-main",
  width: 100,
  height: 50,
  worldTransform: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
  opacity: 0.4,
  blur: 7,
};

function videoNode(
  overrides: Partial<ResolvedVideoNodeV1> = {},
): ResolvedVideoNodeV1 {
  return {
    ...common,
    type: "video",
    layerId: "video-main",
    source: {
      source: "runtimeMedia",
      media: { mediaId: "video-main", mediaType: "video" },
    },
    fit: "fill",
    requestedPlaybackMs: 712.25,
    loop: true,
    muted: false,
    ...overrides,
  };
}

function deviceNode(
  overrides: Partial<ResolvedDeviceNodeV1> = {},
): ResolvedDeviceNodeV1 {
  return {
    ...common,
    width: 200,
    height: 100,
    type: "device",
    layerId: "device-main",
    device: {
      dependencyId: "device-dependency",
      resourceId: "phone",
      version: "1.0.0",
    },
    screenSource: {
      source: "runtimeMedia",
      media: { mediaId: "screen-image", mediaType: "image" },
    },
    screenFit: "fill",
    screenPlayback: null,
    ...overrides,
  };
}

function videoDeviceNode(
  overrides: Partial<ResolvedDeviceNodeV1> = {},
): ResolvedDeviceNodeV1 {
  return deviceNode({
    screenSource: {
      source: "runtimeMedia",
      media: { mediaId: "screen-video", mediaType: "video" },
    },
    screenPlayback: {
      requestedPlaybackMs: 456.75,
      loop: false,
      muted: true,
    },
    ...overrides,
  });
}

function commandsNamed(
  context: FakeCanvasContext,
  name: string,
): Array<{ name: string; args: unknown[] }> {
  return context.commands.filter((command) => command.name === name);
}

describe("ordinary video rendering", () => {
  it("draws fill from the prepared frame after the exact local rectangle clip", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderVideoNodeToScratchV1(
        surface.context,
        videoNode(),
        preparedVideo,
        path,
      ),
    ).toEqual({ ok: true, value: undefined });
    expect(commandsNamed(context, "rect")[0]?.args).toEqual([0, 0, 100, 50]);
    expect(commandsNamed(context, "clip")).toHaveLength(1);
    expect(commandsNamed(context, "drawImage")).toEqual([
      { name: "drawImage", args: [videoDrawable, 0, 0, 100, 50] },
    ]);
  });

  it.each([
    [100, 200, 25, 50, 37.5, 0],
    [300, 100, 100, 100 * (100 / 300), 0, (50 - 100 * (100 / 300)) / 2],
  ])(
    "centers contain for a %sx%s frame",
    (sourceWidth, sourceHeight, width, height, x, y) => {
      const { context, surface } = createFakeSurface();
      expect(
        renderVideoNodeToScratchV1(
          surface.context,
          videoNode({ fit: "contain" }),
          {
            ...preparedVideo,
            intrinsicWidth: sourceWidth,
            intrinsicHeight: sourceHeight,
          },
          path,
        ).ok,
      ).toBe(true);
      expect(commandsNamed(context, "drawImage")[0]?.args).toEqual([
        videoDrawable,
        x,
        y,
        width,
        height,
      ]);
    },
  );

  it.each([
    [100, 200, 0, 75, 100, 50],
    [300, 100, 50, 0, 200, 100],
  ])(
    "uses centered source-crop cover for a %sx%s frame",
    (sourceWidth, sourceHeight, sourceX, sourceY, cropWidth, cropHeight) => {
      const { context, surface } = createFakeSurface();
      expect(
        renderVideoNodeToScratchV1(
          surface.context,
          videoNode({ fit: "cover" }),
          {
            ...preparedVideo,
            intrinsicWidth: sourceWidth,
            intrinsicHeight: sourceHeight,
          },
          path,
        ).ok,
      ).toBe(true);
      expect(commandsNamed(context, "drawImage")[0]?.args).toEqual([
        videoDrawable,
        sourceX,
        sourceY,
        cropWidth,
        cropHeight,
        0,
        0,
        100,
        50,
      ]);
    },
  );

  it("draws an arbitrary fractional prepared playback frame without comparing or recomputing time", () => {
    const { context, surface } = createFakeSurface();
    expect(
      renderVideoNodeToScratchV1(
        surface.context,
        videoNode({ requestedPlaybackMs: 999.125, loop: false, muted: true }),
        { ...preparedVideo, resolvedPlaybackMs: 3.375 },
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "drawImage")).toHaveLength(1);
  });

  it("fails malformed prepared video state as a safe node invariant", () => {
    const { surface } = createFakeSurface();
    expect(
      renderVideoNodeToScratchV1(
        surface.context,
        videoNode(),
        {
          ...preparedVideo,
          originClean: false,
        } as unknown as PreparedVideoFrameV1,
        path,
      ),
    ).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation", path: [...path] },
    });
  });
});

describe("Device screen and frame rendering", () => {
  it("converts ratios to exact local rounded screen geometry", () => {
    const { context, surface } = createFakeSurface(200, 100);
    expect(
      renderDeviceNodeToScratchV1(
        surface.context,
        deviceNode(),
        preparedDevice,
        preparedImage,
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "moveTo")[0]?.args).toEqual([26, 20]);
    expect(commandsNamed(context, "quadraticCurveTo")[0]?.args).toEqual([
      180, 20, 180, 26,
    ]);
  });

  it.each([
    ["fill", [imageDrawable, 20, 20, 160, 60]],
    ["contain", [imageDrawable, 70, 20, 60, 60]],
    ["cover", [imageDrawable, 0, 31.25, 100, 37.5, 20, 20, 160, 60]],
  ] as const)("draws an image screen with %s fit", (screenFit, expected) => {
    const { context, surface } = createFakeSurface(200, 100);
    expect(
      renderDeviceNodeToScratchV1(
        surface.context,
        deviceNode({ screenFit }),
        preparedDevice,
        screenFit === "cover"
          ? { ...preparedImage, intrinsicHeight: 100, intrinsicWidth: 100 }
          : preparedImage,
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "drawImage")[0]?.args).toEqual(expected);
  });

  it.each([
    ["fill", [videoDrawable, 20, 20, 160, 60]],
    ["contain", [videoDrawable, 40, 20, 120, 60]],
    ["cover", [videoDrawable, 0, 12.5, 200, 75, 20, 20, 160, 60]],
  ] as const)("draws a video screen with %s fit", (screenFit, expected) => {
    const { context, surface } = createFakeSurface(200, 100);
    expect(
      renderDeviceNodeToScratchV1(
        surface.context,
        videoDeviceNode({ screenFit }),
        preparedDevice,
        preparedVideo,
        path,
      ).ok,
    ).toBe(true);
    expect(commandsNamed(context, "drawImage")[0]?.args).toEqual(expected);
  });

  it("restores the rounded screen clip before stretching the transparent frame overlay", () => {
    const { context, surface } = createFakeSurface(200, 100);
    expect(
      renderDeviceNodeToScratchV1(
        surface.context,
        deviceNode(),
        preparedDevice,
        preparedImage,
        path,
      ).ok,
    ).toBe(true);

    const drawCommands = commandsNamed(context, "drawImage");
    expect(drawCommands).toEqual([
      { name: "drawImage", args: [imageDrawable, 20, 20, 160, 60] },
      { name: "drawImage", args: [frameDrawable, 0, 0, 200, 100] },
    ]);
    const clipIndex = context.commands.findIndex(({ name }) => name === "clip");
    const screenIndex = context.commands.findIndex(
      ({ name, args }) => name === "drawImage" && args[0] === imageDrawable,
    );
    const restoreIndex = context.commands.findIndex(
      ({ name }, index) => name === "restore" && index > screenIndex,
    );
    const frameIndex = context.commands.findIndex(
      ({ name, args }) => name === "drawImage" && args[0] === frameDrawable,
    );
    expect(clipIndex).toBeLessThan(screenIndex);
    expect(screenIndex).toBeLessThan(restoreIndex);
    expect(restoreIndex).toBeLessThan(frameIndex);
  });

  it("accepts exact image/video playback pairings and rejects impossible combinations", () => {
    const validImage = createFakeSurface(200, 100);
    expect(
      renderDeviceNodeToScratchV1(
        validImage.surface.context,
        deviceNode(),
        preparedDevice,
        preparedImage,
        path,
      ).ok,
    ).toBe(true);

    const validVideo = createFakeSurface(200, 100);
    expect(
      renderDeviceNodeToScratchV1(
        validVideo.surface.context,
        videoDeviceNode(),
        preparedDevice,
        preparedVideo,
        path,
      ).ok,
    ).toBe(true);

    for (const [node, screen] of [
      [
        deviceNode({
          screenPlayback: { requestedPlaybackMs: 1, loop: false, muted: true },
        }),
        preparedImage,
      ],
      [videoDeviceNode({ screenPlayback: null }), preparedVideo],
      [deviceNode(), preparedVideo],
      [videoDeviceNode(), preparedImage],
    ] as const) {
      const malformed = createFakeSurface(200, 100);
      expect(
        renderDeviceNodeToScratchV1(
          malformed.surface.context,
          node,
          preparedDevice,
          screen,
          path,
        ),
      ).toMatchObject({
        ok: false,
        error: { code: "renderer_invariant_violation", path: [...path] },
      });
    }
  });

  it("rejects an impossible audio Device screen without drawing", () => {
    const { context, surface } = createFakeSurface(200, 100);
    const audioNode = deviceNode({
      screenSource: {
        source: "runtimeMedia",
        media: { mediaId: "screen-audio", mediaType: "audio" },
      },
    }) as unknown as ResolvedDeviceNodeV1;
    expect(
      renderDeviceNodeToScratchV1(
        surface.context,
        audioNode,
        preparedDevice,
        preparedImage,
        path,
      ),
    ).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation", path: [...path] },
    });
    expect(commandsNamed(context, "drawImage")).toHaveLength(0);
  });

  it("does not continue to the frame after a screen Canvas failure", () => {
    const { context, surface } = createFakeSurface(200, 100);
    surface.context.drawImage = (...args: unknown[]) => {
      context.commands.push({ name: "drawImage", args });
      if (args[0] === imageDrawable) throw new Error("private screen failure");
    };
    const result = renderDeviceNodeToScratchV1(
      surface.context,
      deviceNode(),
      preparedDevice,
      preparedImage,
      path,
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation", path: [...path] },
    });
    expect(
      commandsNamed(context, "drawImage").some(
        ({ args }) => args[0] === frameDrawable,
      ),
    ).toBe(false);
    expect(JSON.stringify(result)).not.toContain("private screen failure");
  });

  it("maps a frame Canvas failure to a safe invariant", () => {
    const { context, surface } = createFakeSurface(200, 100);
    surface.context.drawImage = (...args: unknown[]) => {
      context.commands.push({ name: "drawImage", args });
      if (args[0] === frameDrawable) throw new Error("private frame failure");
    };
    const result = renderDeviceNodeToScratchV1(
      surface.context,
      deviceNode(),
      preparedDevice,
      preparedImage,
      path,
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation", path: [...path] },
    });
    expect(JSON.stringify(result)).not.toContain("private frame failure");
  });

  it("does not draw the frame after screen-clip restore failure", () => {
    const { context, surface } = createFakeSurface(200, 100);
    let restoreCalls = 0;
    surface.context.restore = () => {
      restoreCalls += 1;
      throw new Error("restore failed");
    };
    const result = renderDeviceNodeToScratchV1(
      surface.context,
      deviceNode(),
      preparedDevice,
      preparedImage,
      path,
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation", path: [...path] },
    });
    expect(restoreCalls).toBeGreaterThanOrEqual(1);
    expect(
      commandsNamed(context, "drawImage").some(
        ({ args }) => args[0] === frameDrawable,
      ),
    ).toBe(false);
  });
});

describe("Task 3 integration and Task 6 boundaries", () => {
  it.each(["video", "device"] as const)(
    "renders %s on scratch without reapplying common state",
    (type) => {
      const scene = createFakeSurface(200, 100);
      const scratch = createFakeSurface(200, 100);
      const node: ResolvedVisualNodeV1 =
        type === "video"
          ? videoNode({ width: 200, height: 100 })
          : deviceNode();
      const result = renderVisualLayersToSceneV1({
        sceneSurface: scene.surface,
        scratchSurface: scratch.surface,
        layers: [node],
        scenePath: ["activeScenes", 0],
        drawNode: (context, current, currentPath) => {
          expect(context.globalAlpha).toBe(1);
          expect(context.filter).toBe("none");
          expect(context.transform).toEqual([1, 2, 3, 4, 5, 6]);
          if (current.type === "video") {
            return renderVideoNodeToScratchV1(
              context,
              current,
              preparedVideo,
              currentPath,
            );
          }
          if (current.type === "device") {
            return renderDeviceNodeToScratchV1(
              context,
              current,
              preparedDevice,
              preparedImage,
              currentPath,
            );
          }
          throw new Error("unexpected node");
        },
      });
      expect(result.ok).toBe(true);
      expect(commandsNamed(scene.context, "drawImage")).toEqual([
        { name: "drawImage", args: [scratch.surface.canvas, 0, 0] },
      ]);
    },
  );

  it.each(["video", "device"] as const)(
    "still invokes %s scratch rendering at opacity zero",
    (type) => {
      const scene = createFakeSurface(200, 100);
      const scratch = createFakeSurface(200, 100);
      const node: ResolvedVisualNodeV1 =
        type === "video"
          ? videoNode({ width: 200, height: 100, opacity: 0 })
          : deviceNode({ opacity: 0 });
      let called = false;
      const result = renderVisualLayersToSceneV1({
        sceneSurface: scene.surface,
        scratchSurface: scratch.surface,
        layers: [node],
        scenePath: ["activeScenes", 0],
        drawNode: (context, current, currentPath) => {
          called = true;
          return current.type === "video"
            ? renderVideoNodeToScratchV1(
                context,
                current,
                preparedVideo,
                currentPath,
              )
            : current.type === "device"
              ? renderDeviceNodeToScratchV1(
                  context,
                  current,
                  preparedDevice,
                  preparedImage,
                  currentPath,
                )
              : (() => {
                  throw new Error("unexpected node");
                })();
        },
      });
      expect(result.ok).toBe(true);
      expect(called).toBe(true);
    },
  );

  it("keeps fit/video/Device helpers internal and excludes provider or later-task mechanisms", () => {
    for (const name of [
      "renderVideoNodeToScratchV1",
      "renderDeviceNodeToScratchV1",
      "resolveVisualFitGeometryV1",
      "drawVisualWithFitV1",
      "renderEffectNodeToScratchV1",
    ]) {
      expect(publicRenderer).not.toHaveProperty(name);
    }

    const source = [
      "../src/internal/device-video-rendering.ts",
      "../src/internal/visual-fit.ts",
    ]
      .map((relative) =>
        readFileSync(fileURLToPath(new URL(relative, import.meta.url)), "utf8"),
      )
      .join("\n");
    for (const forbidden of [
      /prepareImage\s*\(/u,
      /prepareVideoFrame\s*\(/u,
      /prepareDevice\s*\(/u,
      /\basync\b/u,
      /\bawait\b/u,
      /\bfetch\s*\(/u,
      /XMLHttpRequest/u,
      /["']node:fs["']/u,
      /\beval\b/u,
      /\bFunction\b/u,
      /\bMath\.random\b/u,
      /\bDate\.now\b/u,
      /\bperformance\.now\b/u,
      /\bdevicePixelRatio\b/u,
      /renderSceneGraphToCanvasV1/u,
      /SceneRendererRenderInputV1/u,
      /ResolvedEffectNodeV1/u,
    ]) {
      expect(source).not.toMatch(forbidden);
    }
  });
});

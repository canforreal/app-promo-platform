import type {
  ResolvedSceneGraphV1,
  ResolvedTransitionV1,
  ResolvedVisualNodeV1,
} from "@app-promo/template-engine";

import {
  renderSceneGraphToCanvasV1,
  type PreparedDeviceAssetV1,
  type PreparedImageV1,
  type PreparedVideoFrameV1,
  type SceneRendererResourceProviderV1,
} from "../src/index.js";
import {
  createCanvasTraceRegistryV1,
  createTraceSurfaceV1,
  type CanvasSurfaceTraceV1,
} from "./visual-trace.js";

type TransitionTypeV1 = ResolvedTransitionV1["type"];

const common = {
  sceneId: "scene-a",
  width: 20,
  height: 10,
  worldTransform: { a: 1, b: 0, c: 0, d: 1, tx: 2, ty: 3 },
  opacity: 0.75,
  blur: 1,
};

function textNode(
  overrides: Record<string, unknown> = {},
): ResolvedVisualNodeV1 {
  return {
    ...common,
    type: "text",
    layerId: "text",
    fullText: "AB",
    visibleText: "AB",
    cursorVisible: false,
    font: { source: "catalog", fontId: "font-main", version: "1.0.0" },
    fontSize: 10,
    fontWeight: 400,
    lineHeight: 1,
    letterSpacing: 0,
    textAlign: "left",
    verticalAlign: "top",
    color: "#112233",
    overflow: "clip",
    maxLines: null,
    minFontSize: null,
    ...overrides,
  } as ResolvedVisualNodeV1;
}

function shapeNode(sceneId = "scene-a"): ResolvedVisualNodeV1 {
  return {
    ...common,
    sceneId,
    type: "shape",
    layerId: `shape-${sceneId}`,
    shape: "rectangle",
    fill: sceneId === "scene-a" ? "#445566" : "#778899",
    stroke: null,
    strokeWidth: null,
    cornerRadius: 2,
  };
}

function baseGraph(layers: ResolvedVisualNodeV1[]): ResolvedSceneGraphV1 {
  return {
    sceneGraphVersion: "1.1",
    templateId: "visual-template",
    templateVersion: "1.0.0",
    timeMs: 250,
    totalDurationMs: 1_000,
    canvas: { width: 64, height: 36 },
    activeScenes: [
      {
        sceneId: "scene-a",
        localTimeMs: 250,
        globalStartMs: 0,
        durationMs: 1_000,
        layers,
      },
    ],
    transition: null,
    audio: [],
  };
}

function fixtureGraph(name: string): ResolvedSceneGraphV1 {
  if (name === "core-nodes") {
    return baseGraph([
      textNode(),
      {
        ...common,
        type: "image",
        layerId: "image-cover",
        source: {
          source: "runtimeMedia",
          media: { mediaId: "hero", mediaType: "image" },
        },
        fit: "cover",
        borderRadius: 2,
        mask: null,
      },
      shapeNode(),
      {
        ...common,
        type: "card",
        layerId: "card",
        background: "#abcdef",
        borderRadius: 2,
        borderColor: "#123456",
        borderWidth: 1,
        shadowPreset: "sm",
      },
    ]);
  }
  if (name === "media-device") {
    return baseGraph([
      {
        ...common,
        type: "video",
        layerId: "video",
        source: {
          source: "runtimeMedia",
          media: { mediaId: "clip", mediaType: "video" },
        },
        fit: "contain",
        requestedPlaybackMs: 125.5,
        loop: true,
        muted: false,
      },
      {
        ...common,
        width: 30,
        height: 20,
        type: "device",
        layerId: "device",
        device: {
          dependencyId: "device-dependency",
          resourceId: "phone",
          version: "1.0.0",
        },
        screenSource: {
          source: "runtimeMedia",
          media: { mediaId: "screen", mediaType: "video" },
        },
        screenFit: "cover",
        screenPlayback: {
          requestedPlaybackMs: 456.75,
          loop: false,
          muted: true,
        },
      },
    ]);
  }
  if (name === "text-edge") {
    return baseGraph([
      textNode({
        layerId: "text-empty",
        width: 8,
        height: 10,
        worldTransform: { a: 1, b: 0, c: 0, d: 1, tx: 2, ty: 2 },
        opacity: 1,
        blur: 0,
        fullText: "",
        visibleText: "",
        cursorVisible: true,
        fontSize: 8,
      }),
      textNode({
        layerId: "text-whitespace-ellipsis",
        width: 18,
        height: 24,
        worldTransform: { a: 1, b: 0, c: 0, d: 1, tx: 20, ty: 3 },
        fullText: "A\t  B\n\nCDE",
        visibleText: "A\t  B\n\nCDE",
        cursorVisible: true,
        letterSpacing: 1,
        overflow: "ellipsis",
        maxLines: 2,
      }),
    ]);
  }
  if (name === "effects") {
    return baseGraph([
      {
        ...common,
        type: "effect",
        layerId: "glow",
        effect: { type: "glow", color: "#ff0000", intensity: 0.5, blur: 3 },
      },
      {
        ...common,
        width: 3,
        height: 2,
        type: "effect",
        layerId: "grain",
        effect: { type: "grain", amount: 0.25, seed: 7 },
      },
      {
        ...common,
        type: "effect",
        layerId: "dots",
        effect: {
          type: "dotPattern",
          color: "#00ff00",
          spacing: 5,
          radius: 1,
          opacity: 0.5,
        },
      },
      {
        ...common,
        type: "effect",
        layerId: "grid",
        effect: {
          type: "gridPattern",
          color: "#0000ff",
          spacing: 5,
          lineWidth: 1,
          opacity: 0.5,
        },
      },
    ]);
  }
  const type = name.replace("transition-", "") as TransitionTypeV1;
  const base = baseGraph([shapeNode("scene-a")]);
  return {
    ...base,
    activeScenes: [
      base.activeScenes[0]!,
      {
        sceneId: "scene-b",
        localTimeMs: 50,
        globalStartMs: 800,
        durationMs: 1_000,
        layers: [shapeNode("scene-b")],
      },
    ],
    transition: {
      type,
      fromSceneId: "scene-a",
      toSceneId: "scene-b",
      rawProgress: 0.5,
      easedProgress: 0.5,
    },
  };
}

export const VISUAL_FIXTURE_NAMES = [
  "core-nodes",
  "media-device",
  "text-edge",
  "effects",
  "transition-fade",
  "transition-slide",
  "transition-wipe",
  "transition-zoom",
  "transition-blur",
  "transition-push",
] as const;

export async function renderVisualFixtureV1(
  name: (typeof VISUAL_FIXTURE_NAMES)[number],
): Promise<{ fixture: string; surfaces: CanvasSurfaceTraceV1[] }> {
  const registry = createCanvasTraceRegistryV1();
  const traces: CanvasSurfaceTraceV1[] = [];
  const imageHandle = {};
  const videoHandle = {};
  const deviceFrameHandle = {};
  registry.label(imageHandle, "image:hero");
  registry.label(videoHandle, "video:frame");
  registry.label(deviceFrameHandle, "device:phone-frame");

  const image: PreparedImageV1 = {
    drawable: imageHandle as CanvasImageSource,
    intrinsicWidth: 100,
    intrinsicHeight: 100,
    originClean: true,
    mediaType: "image",
  };
  const video: PreparedVideoFrameV1 = {
    drawable: videoHandle as CanvasImageSource,
    intrinsicWidth: 160,
    intrinsicHeight: 90,
    originClean: true,
    mediaType: "video",
    resolvedPlaybackMs: 125.5,
  };
  const device: PreparedDeviceAssetV1 = {
    frameDrawable: {
      drawable: deviceFrameHandle as CanvasImageSource,
      intrinsicWidth: 300,
      intrinsicHeight: 200,
      originClean: true,
      mediaType: "image",
    },
    screen: {
      xRatio: 0.1,
      yRatio: 0.15,
      widthRatio: 0.8,
      heightRatio: 0.7,
      cornerRadiusRatio: 0.1,
    },
  };
  const provider: SceneRendererResourceProviderV1 = {
    async prepareImage() {
      return { ok: true, value: image };
    },
    async prepareVideoFrame() {
      return { ok: true, value: video };
    },
    async prepareFont() {
      return { ok: true, value: { cssFamily: "PromoFixture", ready: true } };
    },
    async prepareDevice() {
      return { ok: true, value: device };
    },
  };
  const target = createTraceSurfaceV1("target", 64, 36, registry);
  traces.push(target.trace);
  let surfaceIndex = 0;
  const result = await renderSceneGraphToCanvasV1({
    graph: fixtureGraph(name),
    target: target.surface,
    resourceProvider: provider,
    surfaceFactory: {
      create(width, height) {
        const label = ["scratch", "scene-a", "scene-b"][surfaceIndex];
        if (label === undefined) throw new Error("unexpected surface");
        surfaceIndex += 1;
        const item = createTraceSurfaceV1(label, width, height, registry);
        traces.push(item.trace);
        return item.surface;
      },
    },
  });
  if (!result.ok)
    throw new Error(`visual fixture failed: ${result.error.code}`);
  return { fixture: name, surfaces: traces };
}

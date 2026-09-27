import type {
  ResolvedSceneGraphV1,
  ResolvedVisualNodeV1,
} from "@app-promo/template-engine";
import { describe, expect, expectTypeOf, it } from "vitest";

import {
  renderSceneGraphToCanvasV1,
  type PreparedDeviceAssetV1,
  type PreparedFontV1,
  type PreparedImageV1,
  type PreparedVideoFrameV1,
  type SceneRendererRenderInputV1,
  type SceneRendererResourceProviderV1,
  type SceneRendererSurfaceFactoryV1,
  type SceneRendererTemporarySurfaceV1,
} from "../src/index.js";
import {
  createFakeSurface,
  type FakeCanvasContext,
} from "./canvas-fixtures.js";

const common = {
  sceneId: "scene-a",
  width: 20,
  height: 10,
  worldTransform: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
  opacity: 1,
  blur: 0,
};

const imageSource = {
  source: "runtimeMedia" as const,
  media: { mediaId: "image-main", mediaType: "image" as const },
};
const videoSource = {
  source: "runtimeMedia" as const,
  media: { mediaId: "video-main", mediaType: "video" as const },
};

function sevenNodes(): ResolvedVisualNodeV1[] {
  return [
    {
      ...common,
      type: "text",
      layerId: "text-main",
      fullText: "Promo",
      visibleText: "Promo",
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
    },
    {
      ...common,
      type: "image",
      layerId: "image-main",
      source: imageSource,
      fit: "fill",
      borderRadius: null,
      mask: null,
    },
    {
      ...common,
      type: "video",
      layerId: "video-main",
      source: videoSource,
      fit: "fill",
      requestedPlaybackMs: 123.5,
      loop: true,
      muted: false,
    },
    {
      ...common,
      type: "shape",
      layerId: "shape-main",
      shape: "rectangle",
      fill: "#445566",
      stroke: null,
      strokeWidth: null,
      cornerRadius: null,
    },
    {
      ...common,
      type: "device",
      layerId: "device-main",
      device: {
        dependencyId: "device-dependency",
        resourceId: "phone",
        version: "1.0.0",
      },
      screenSource: imageSource,
      screenFit: "fill",
      screenPlayback: null,
    },
    {
      ...common,
      type: "card",
      layerId: "card-main",
      background: "#778899",
      borderRadius: 2,
      borderColor: null,
      borderWidth: null,
      shadowPreset: null,
    },
    {
      ...common,
      type: "effect",
      layerId: "effect-main",
      effect: { type: "grain", amount: 0.2, seed: 7 },
    },
  ];
}

function graph(
  layers: ResolvedVisualNodeV1[] = sevenNodes(),
): ResolvedSceneGraphV1 {
  return {
    sceneGraphVersion: "1.1",
    templateId: "template-main",
    templateVersion: "1.0.0",
    timeMs: 250.5,
    totalDurationMs: 1_000,
    canvas: { width: 100, height: 50 },
    activeScenes: [
      {
        sceneId: "scene-a",
        localTimeMs: 250.5,
        globalStartMs: 0,
        durationMs: 1_000,
        layers,
      },
    ],
    transition: null,
    audio: [],
  };
}

function transitionGraph(): ResolvedSceneGraphV1 {
  const base = graph([sevenNodes()[3] as ResolvedVisualNodeV1]);
  const from = base.activeScenes[0]!;
  const toLayers = from.layers.map((node) => ({
    ...node,
    sceneId: "scene-b",
    layerId: `${node.layerId}-b`,
  })) as ResolvedVisualNodeV1[];
  return {
    ...base,
    activeScenes: [
      from,
      {
        ...from,
        sceneId: "scene-b",
        localTimeMs: 50,
        globalStartMs: 800,
        layers: toLayers,
      },
    ],
    transition: {
      type: "fade",
      fromSceneId: "scene-a",
      toSceneId: "scene-b",
      rawProgress: 0.25,
      easedProgress: 0.125,
    },
  };
}

function drawable(mediaType: "image"): PreparedImageV1;
function drawable(mediaType: "video"): PreparedVideoFrameV1;
function drawable(
  mediaType: "image" | "video",
): PreparedImageV1 | PreparedVideoFrameV1 {
  const base = {
    drawable: {} as CanvasImageSource,
    intrinsicWidth: 100,
    intrinsicHeight: 50,
    originClean: true as const,
  };
  return mediaType === "image"
    ? { ...base, mediaType }
    : { ...base, mediaType, resolvedPlaybackMs: 123.5 };
}

function provider(calls: string[] = []): SceneRendererResourceProviderV1 {
  const font: PreparedFontV1 = { cssFamily: "PromoFixture", ready: true };
  const device: PreparedDeviceAssetV1 = {
    frameDrawable: drawable("image"),
    screen: {
      xRatio: 0.1,
      yRatio: 0.1,
      widthRatio: 0.8,
      heightRatio: 0.8,
      cornerRadiusRatio: 0.05,
    },
  };
  return {
    async prepareFont() {
      calls.push("font");
      return { ok: true, value: font };
    },
    async prepareImage() {
      calls.push("image");
      return { ok: true, value: drawable("image") };
    },
    async prepareVideoFrame(request) {
      calls.push(`video:${request.requestedPlaybackMs}`);
      return { ok: true, value: drawable("video") };
    },
    async prepareDevice() {
      calls.push("device");
      return { ok: true, value: device };
    },
  };
}

function installTextMetrics(context: FakeCanvasContext): void {
  context.measureText = (text: string) => {
    context.commands.push({ name: "measureText", args: [text] });
    return {
      width: text.length * 5,
      actualBoundingBoxAscent: 8,
      actualBoundingBoxDescent: 2,
    } as TextMetrics;
  };
}

function harness(
  options: {
    onCreate?: (index: number, context: FakeCanvasContext) => void;
    onRelease?: (index: number) => void;
  } = {},
) {
  const target = createFakeSurface();
  installTextMetrics(target.context);
  const created: Array<{
    context: FakeCanvasContext;
    surface: SceneRendererTemporarySurfaceV1;
  }> = [];
  const surfaceFactory: SceneRendererSurfaceFactoryV1 = {
    create(width, height) {
      const item = createFakeSurface(width, height);
      installTextMetrics(item.context);
      const index = created.length;
      item.surface.release = () => {
        options.onRelease?.(index);
      };
      created.push(item);
      options.onCreate?.(index, item.context);
      return item.surface;
    },
  };
  return { target, created, surfaceFactory };
}

describe("Task 9 integrated public renderer", () => {
  it("exports the exact public operation/input relationship", () => {
    expectTypeOf(renderSceneGraphToCanvasV1)
      .parameter(0)
      .toEqualTypeOf<SceneRendererRenderInputV1>();
    expectTypeOf(renderSceneGraphToCanvasV1).returns.toEqualTypeOf<
      ReturnType<typeof renderSceneGraphToCanvasV1>
    >();
  });

  it("returns entry cancellation before validation or side effects", async () => {
    const controller = new AbortController();
    controller.abort();
    const calls: string[] = [];
    const { target, created, surfaceFactory } = harness();
    const result = await renderSceneGraphToCanvasV1({
      graph: graph(),
      target: target.surface,
      resourceProvider: provider(calls),
      surfaceFactory,
      signal: controller.signal,
    });
    expect(result).toEqual({
      ok: false,
      error: {
        code: "render_cancelled",
        path: null,
        message: "Rendering was cancelled.",
      },
    });
    expect(calls).toEqual([]);
    expect(created).toEqual([]);
    expect(target.context.commands).toEqual([]);
  });

  it.each([
    [
      "malformed graph",
      { ...graph([]), sceneGraphVersion: "1.0" },
      "invalid_scene_graph",
    ],
    ["invalid target", graph([]), "invalid_render_target"],
  ])(
    "rejects %s before provider or surface work",
    async (kind, candidate, code) => {
      const calls: string[] = [];
      const { target, created, surfaceFactory } = harness();
      if (kind === "invalid target") target.surface.canvas.width = 99;
      const result = await renderSceneGraphToCanvasV1({
        graph: candidate as ResolvedSceneGraphV1,
        target: target.surface,
        resourceProvider: provider(calls),
        surfaceFactory,
      });
      expect(result).toMatchObject({ ok: false, error: { code } });
      expect(calls).toEqual([]);
      expect(created).toEqual([]);
      expect(target.context.commands).toEqual([]);
    },
  );

  it("renders all seven nodes with sequential, non-deduplicated preparation", async () => {
    const calls: string[] = [];
    const released: number[] = [];
    const { target, created, surfaceFactory } = harness({
      onRelease: (index) => released.push(index),
    });
    const result = await renderSceneGraphToCanvasV1({
      graph: graph(),
      target: target.surface,
      resourceProvider: provider(calls),
      surfaceFactory,
    });

    expect(result).toEqual({
      ok: true,
      value: {
        sceneGraphVersion: "1.1",
        renderedTimeMs: 250.5,
        width: 100,
        height: 50,
      },
    });
    expect(calls).toEqual(["font", "image", "video:123.5", "device", "image"]);
    expect(created).toHaveLength(2);
    expect(released).toEqual([1, 0]);
    const pixelWrites = target.context.commands.filter((command) =>
      ["clearRect", "drawImage", "fillRect", "fillText"].includes(command.name),
    );
    expect(pixelWrites[0]).toEqual({
      name: "clearRect",
      args: [0, 0, 100, 50],
    });
    expect(pixelWrites.some((command) => command.name === "drawImage")).toBe(
      true,
    );
  });

  it("integrates each resolved visual-node renderer through the public API", async () => {
    for (const [index, node] of sevenNodes().entries()) {
      const { target, surfaceFactory } = harness();
      const result = await renderSceneGraphToCanvasV1({
        graph: graph([node]),
        target: target.surface,
        resourceProvider: provider(),
        surfaceFactory,
      });
      expect(result, `node index ${index} (${node.type})`).toMatchObject({
        ok: true,
      });
    }
  });

  it("preserves isolation while accumulating heterogeneous layers", async () => {
    const nodes = sevenNodes();
    for (let count = 1; count <= nodes.length; count += 1) {
      const { target, surfaceFactory } = harness();
      const result = await renderSceneGraphToCanvasV1({
        graph: graph(nodes.slice(0, count)),
        target: target.surface,
        resourceProvider: provider(),
        surfaceFactory,
      });
      expect(result, `layer count ${count}`).toMatchObject({ ok: true });
    }
  });

  it("populates and composes two transition scenes with three bounded surfaces", async () => {
    const released: number[] = [];
    const { target, created, surfaceFactory } = harness({
      onRelease: (index) => released.push(index),
    });
    const result = await renderSceneGraphToCanvasV1({
      graph: transitionGraph(),
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory,
    });
    expect(result).toMatchObject({ ok: true });
    expect(created).toHaveLength(3);
    expect(released).toEqual([2, 1, 0]);
    expect(
      target.context.commands.filter((command) => command.name === "drawImage"),
    ).toHaveLength(2);
  });

  it("passes ordinary and Device video playback fields through unchanged", async () => {
    const requests: Array<Record<string, unknown>> = [];
    const recordingProvider = provider();
    recordingProvider.prepareVideoFrame = async (request) => {
      requests.push({ ...request });
      return { ok: true, value: drawable("video") };
    };
    const ordinary = sevenNodes()[2] as ResolvedVisualNodeV1;
    const device = {
      ...(sevenNodes()[4] as Extract<ResolvedVisualNodeV1, { type: "device" }>),
      screenSource: videoSource,
      screenPlayback: {
        requestedPlaybackMs: 456.75,
        loop: false,
        muted: true,
      },
    } satisfies ResolvedVisualNodeV1;
    const { target, surfaceFactory } = harness();
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([ordinary, device]),
      target: target.surface,
      resourceProvider: recordingProvider,
      surfaceFactory,
    });
    expect(result).toMatchObject({ ok: true });
    expect(requests).toEqual([
      {
        source: videoSource,
        requestedPlaybackMs: 123.5,
        loop: true,
        muted: false,
      },
      {
        source: videoSource,
        requestedPlaybackMs: 456.75,
        loop: false,
        muted: true,
      },
    ]);
  });

  it("does not deduplicate identical resource occurrences", async () => {
    const calls: string[] = [];
    const image = sevenNodes()[1] as ResolvedVisualNodeV1;
    const duplicate = { ...image, layerId: "image-duplicate" };
    const { target, surfaceFactory } = harness();
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([image, duplicate]),
      target: target.surface,
      resourceProvider: provider(calls),
      surfaceFactory,
    });
    expect(result).toMatchObject({ ok: true });
    expect(calls).toEqual(["image", "image"]);
  });

  it("rejects semantic graph failures before provider, surface, or target writes", async () => {
    const calls: string[] = [];
    const { target, created, surfaceFactory } = harness();
    const invalid = { ...graph([]), activeScenes: [] } as ResolvedSceneGraphV1;
    const result = await renderSceneGraphToCanvasV1({
      graph: invalid,
      target: target.surface,
      resourceProvider: provider(calls),
      surfaceFactory,
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "invalid_scene_graph", path: ["activeScenes"] },
    });
    expect(calls).toEqual([]);
    expect(created).toEqual([]);
    expect(target.context.commands).toEqual([]);
  });

  it.each([
    [
      "from mismatch",
      {
        ...transitionGraph(),
        transition: { ...transitionGraph().transition!, fromSceneId: "wrong" },
      },
      ["transition", "fromSceneId"],
    ],
    [
      "to mismatch",
      {
        ...transitionGraph(),
        transition: { ...transitionGraph().transition!, toSceneId: "wrong" },
      },
      ["transition", "toSceneId"],
    ],
  ])(
    "rejects semantic %s before side effects",
    async (_name, candidate, path) => {
      const calls: string[] = [];
      const { target, created, surfaceFactory } = harness();
      const result = await renderSceneGraphToCanvasV1({
        graph: candidate,
        target: target.surface,
        resourceProvider: provider(calls),
        surfaceFactory,
      });
      expect(result).toMatchObject({
        ok: false,
        error: { code: "invalid_scene_graph", path },
      });
      expect(calls).toEqual([]);
      expect(created).toEqual([]);
      expect(target.context.commands).toEqual([]);
    },
  );

  it("observes the post-validation checkpoint before acquiring surfaces", async () => {
    const controller = new AbortController();
    const { target, created, surfaceFactory } = harness();
    const originalDrawImage = target.context.drawImage;
    Object.defineProperty(target.context, "drawImage", {
      configurable: true,
      get() {
        controller.abort();
        return originalDrawImage;
      },
    });
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([]),
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory,
      signal: controller.signal,
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "render_cancelled" },
    });
    expect(created).toEqual([]);
    expect(target.context.commands).toEqual([]);
  });

  it("stops at the first provider failure and preserves the target", async () => {
    const calls: string[] = [];
    const releases: number[] = [];
    const { target, surfaceFactory } = harness({
      onRelease: (index) => releases.push(index),
    });
    const failing = provider(calls);
    failing.prepareImage = async () => {
      calls.push("image-failed");
      return { ok: false, reason: "unavailable" };
    };
    const result = await renderSceneGraphToCanvasV1({
      graph: graph(),
      target: target.surface,
      resourceProvider: failing,
      surfaceFactory,
    });
    expect(result).toMatchObject({
      ok: false,
      error: {
        code: "resource_unavailable",
        path: ["activeScenes", 0, "layers", 1, "source"],
      },
    });
    expect(calls).toEqual(["font", "image-failed"]);
    expect(releases).toEqual([1, 0]);
    expect(target.context.commands).toEqual([]);
  });

  it("observes cancellation after an awaited provider call without committing", async () => {
    const controller = new AbortController();
    const { target, surfaceFactory } = harness();
    const cancelling = provider();
    cancelling.prepareFont = async () => {
      controller.abort();
      return { ok: true, value: { cssFamily: "PromoFixture", ready: true } };
    };
    const result = await renderSceneGraphToCanvasV1({
      graph: graph(),
      target: target.surface,
      resourceProvider: cancelling,
      surfaceFactory,
      signal: controller.signal,
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "render_cancelled" },
    });
    expect(target.context.commands).toEqual([]);
  });

  it("observes the pre-draw checkpoint after synchronous surface acquisition", async () => {
    const controller = new AbortController();
    const { target, surfaceFactory } = harness({
      onCreate(index) {
        if (index === 1) controller.abort();
      },
    });
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([]),
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory,
      signal: controller.signal,
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "render_cancelled" },
    });
    expect(target.context.commands).toEqual([]);
  });

  it("checks cancellation before commit after synchronous scene population", async () => {
    const controller = new AbortController();
    const { target, surfaceFactory } = harness({
      onCreate(index, context) {
        if (index === 1) {
          context.drawImage = (...args: unknown[]) => {
            context.commands.push({ name: "drawImage", args });
            controller.abort();
          };
        }
      },
    });
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([sevenNodes()[3] as ResolvedVisualNodeV1]),
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory,
      signal: controller.signal,
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "render_cancelled" },
    });
    expect(target.context.commands).toEqual([]);
  });

  it("does not introduce a cancellation checkpoint after commit begins", async () => {
    const controller = new AbortController();
    const { target, surfaceFactory } = harness();
    const originalClear = target.context.clearRect.bind(target.context);
    target.context.clearRect = (...args: number[]) => {
      originalClear(...args);
      controller.abort();
    };
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([sevenNodes()[3] as ResolvedVisualNodeV1]),
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory,
      signal: controller.signal,
    });
    expect(result).toMatchObject({ ok: true });
  });

  it("maps commit failure safely and performs best-effort transparent cleanup", async () => {
    const { target, surfaceFactory } = harness();
    target.context.drawImage = () => {
      throw new Error("private Canvas failure");
    };
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([]),
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory,
    });
    expect(result).toEqual({
      ok: false,
      error: {
        code: "renderer_invariant_violation",
        path: null,
        message: "The renderer could not complete safely.",
      },
    });
    expect(
      target.context.commands.filter((command) => command.name === "clearRect"),
    ).toHaveLength(2);
  });

  it("does not mutate the caller-owned input wrapper or Scene Graph", async () => {
    const inputGraph = graph();
    const before = structuredClone(inputGraph);
    Object.freeze(inputGraph.activeScenes[0]!.layers);
    Object.freeze(inputGraph.activeScenes[0]);
    Object.freeze(inputGraph.activeScenes);
    Object.freeze(inputGraph);
    const { target, surfaceFactory } = harness();
    const input = Object.freeze({
      graph: inputGraph,
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory,
    });
    const inputKeys = Object.keys(input);
    const result = await renderSceneGraphToCanvasV1(input);
    expect(result).toMatchObject({ ok: true });
    expect(inputGraph).toEqual(before);
    expect(Object.keys(input)).toEqual(inputKeys);
  });

  it("releases every acquired surface in LIFO order after partial acquisition failure", async () => {
    const releases: number[] = [];
    const { target } = harness();
    let created = 0;
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([]),
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory: {
        create(width, height) {
          if (created++ === 1) throw new Error("private factory failure");
          const item = createFakeSurface(width, height);
          item.surface.release = () => releases.push(0);
          return item.surface;
        },
      },
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "unsupported_canvas_environment" },
    });
    expect(releases).toEqual([0]);
    expect(target.context.commands).toEqual([]);
  });

  it("preserves a primary error while continuing release attempts", async () => {
    const releases: number[] = [];
    const { target, surfaceFactory } = harness({
      onRelease(index) {
        releases.push(index);
        if (index === 1) throw new Error("private release failure");
      },
    });
    const failing = provider();
    failing.prepareFont = async () => ({ ok: false, reason: "not_ready" });
    const result = await renderSceneGraphToCanvasV1({
      graph: graph(),
      target: target.surface,
      resourceProvider: failing,
      surfaceFactory,
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "font_unavailable" },
    });
    expect(releases).toEqual([1, 0]);
    expect(target.context.commands).toEqual([]);
  });

  it("rejects malformed prepared resources without exposing provider data", async () => {
    const { target, surfaceFactory } = harness();
    const malformed = provider();
    malformed.prepareImage = async () => ({
      ok: true,
      value: { mediaType: "image" } as PreparedImageV1,
    });
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([sevenNodes()[1] as ResolvedVisualNodeV1]),
      target: target.surface,
      resourceProvider: malformed,
      surfaceFactory,
    });
    expect(result).toMatchObject({
      ok: false,
      error: {
        code: "resource_type_mismatch",
        path: ["activeScenes", 0, "layers", 0, "source"],
      },
    });
    expect(target.context.commands).toEqual([]);
  });

  it("preserves Task 7 effect-complexity failures through integration", async () => {
    const effect = {
      ...(sevenNodes()[6] as Extract<ResolvedVisualNodeV1, { type: "effect" }>),
      width: 8_388_609,
      height: 1,
    } satisfies ResolvedVisualNodeV1;
    const { target, surfaceFactory } = harness();
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([effect]),
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory,
    });
    expect(result).toMatchObject({
      ok: false,
      error: {
        code: "effect_complexity_exceeded",
        path: ["activeScenes", 0, "layers", 0],
      },
    });
    expect(target.context.commands).toEqual([]);
  });

  it("turns a release-only failure into an invariant and clears committed output", async () => {
    const releases: number[] = [];
    const { target, surfaceFactory } = harness({
      onRelease(index) {
        releases.push(index);
        if (index === 1) throw new Error("private release failure");
      },
    });
    const result = await renderSceneGraphToCanvasV1({
      graph: graph([]),
      target: target.surface,
      resourceProvider: provider(),
      surfaceFactory,
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation" },
    });
    expect(releases).toEqual([1, 0]);
    expect(
      target.context.commands.filter((command) => command.name === "clearRect"),
    ).toHaveLength(2);
  });
});

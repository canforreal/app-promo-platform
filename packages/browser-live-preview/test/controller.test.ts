import type { CompileTemplateV1Input } from "@app-promo/template-engine";
import type {
  SceneRendererRenderInputV1,
  SceneRendererResultV1,
  SceneRendererRenderReceiptV1,
} from "@app-promo/scene-renderer";
import { beforeEach, describe, expect, it, vi } from "vitest";

const telemetry = vi.hoisted(() => ({
  compileCalls: 0,
  renderInputs: [] as SceneRendererRenderInputV1[],
  renderHook: null as
    | ((
        input: SceneRendererRenderInputV1,
      ) => Promise<SceneRendererResultV1<SceneRendererRenderReceiptV1>>)
    | null,
}));

vi.mock("@app-promo/template-engine", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@app-promo/template-engine")>();
  return {
    ...actual,
    compileTemplateV1: (
      ...args: Parameters<typeof actual.compileTemplateV1>
    ) => {
      telemetry.compileCalls += 1;
      return actual.compileTemplateV1(...args);
    },
  };
});

vi.mock("@app-promo/scene-renderer", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@app-promo/scene-renderer")>();
  return {
    ...actual,
    renderSceneGraphToCanvasV1: (
      input: SceneRendererRenderInputV1,
    ): Promise<SceneRendererResultV1<SceneRendererRenderReceiptV1>> => {
      telemetry.renderInputs.push(input);
      return telemetry.renderHook === null
        ? actual.renderSceneGraphToCanvasV1(input)
        : telemetry.renderHook(input);
    },
  };
});

import {
  createBrowserLivePreviewControllerV1,
  type BrowserLivePreviewControllerV1,
  type BrowserPreviewResourceSessionV1,
} from "../src/index.js";

type TemplateV1 = CompileTemplateV1Input["template"];

function template(durationMs = 1_000, width = 320, height = 180): TemplateV1 {
  return {
    schemaVersion: "1.0",
    templateId: "preview-template",
    templateVersion: "1.0.0",
    metadata: { name: "Preview", locale: "en-US" },
    category: { categoryId: "productivity" },
    tags: [],
    accessTier: "creator",
    canvas: { width, height },
    themeTokens: {
      primary: "#112233",
      secondary: "#223344",
      accent: "#334455",
      background: "#445566",
      text: "#ffffff",
      muted: "#778899",
    },
    inputs: [],
    dependencies: [],
    scenes: [{ id: "scene", durationMs, layers: [] }],
    transitions: [],
    aspectVariants: [],
    durationVariants: [],
    audioTracks: [],
  } as TemplateV1;
}

function fakeContext(canvas: { width: number; height: number }) {
  const context: Record<string, unknown> = {
    canvas,
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    filter: "none",
  };
  for (const method of [
    "arc",
    "beginPath",
    "clearRect",
    "clip",
    "closePath",
    "drawImage",
    "ellipse",
    "fill",
    "fillRect",
    "fillText",
    "lineTo",
    "measureText",
    "moveTo",
    "quadraticCurveTo",
    "rect",
    "restore",
    "save",
    "setTransform",
    "stroke",
    "strokeRect",
  ]) {
    context[method] = () =>
      method === "measureText" ? { width: 0 } : undefined;
  }
  return context as unknown as CanvasRenderingContext2D;
}

function harness(initialTemplate = template()) {
  const canvas = { width: 300, height: 150 } as HTMLCanvasElement;
  const context = fakeContext(canvas);
  const settled: number[] = [];
  let scopeCount = 0;
  let disposed = 0;
  const unavailable = async () => ({
    ok: false as const,
    reason: "unavailable" as const,
  });
  const resourceSession = {
    setImageMapping: () => ({ ok: true as const }),
    setVideoMapping: () => ({ ok: true as const }),
    setFontMapping: () => ({ ok: true as const }),
    setDeviceMapping: () => ({ ok: true as const }),
    removeImageMapping: () => undefined,
    removeVideoMapping: () => undefined,
    removeFontMapping: () => undefined,
    removeDeviceMapping: () => undefined,
    createRenderResourceScope: () => {
      const scopeId = ++scopeCount;
      return {
        resourceProvider: {
          prepareImage: unavailable,
          prepareVideoFrame: unavailable,
          prepareFont: unavailable,
          prepareDevice: unavailable,
        },
        settle: () => settled.push(scopeId),
      };
    },
    dispose: () => {
      disposed += 1;
    },
  } satisfies BrowserPreviewResourceSessionV1;
  const surfaceFactory = {
    create: (width: number, height: number) => {
      const temporaryCanvas = { width, height } as OffscreenCanvas;
      return {
        canvas: temporaryCanvas,
        context: fakeContext(temporaryCanvas),
        release: () => undefined,
      };
    },
  };
  const controller = createBrowserLivePreviewControllerV1({
    template: initialTemplate,
    runtimeContext: { inputValues: {}, themeOverrides: {}, fontSelections: {} },
    target: { canvas, context },
    surfaceFactory,
    resourceSession,
  });
  return {
    canvas,
    controller,
    getDisposed: () => disposed,
    getScopeCount: () => scopeCount,
    settled,
  };
}

async function ready(controller: BrowserLivePreviewControllerV1) {
  await vi.waitFor(() =>
    expect(
      controller.getSnapshot().status,
      JSON.stringify(controller.getSnapshot()),
    ).toBe("ready"),
  );
  return controller.getSnapshot();
}

beforeEach(() => {
  telemetry.compileCalls = 0;
  telemetry.renderInputs.length = 0;
  telemetry.renderHook = null;
});

describe("Browser Live Preview controller", () => {
  it("publishes the exact initial snapshot, then compiles and renders time zero", async () => {
    const { controller, getScopeCount, settled } = harness();

    expect(controller.getSnapshot()).toEqual({
      status: "updating",
      documentRevision: 1,
      intendedTimeMs: 0,
      totalDurationMs: null,
      lastRenderedFrame: null,
      diagnostic: null,
    });

    const snapshot = await ready(controller);
    expect(snapshot.totalDurationMs).toBe(1_000);
    expect(snapshot.lastRenderedFrame).toMatchObject({
      documentRevision: 1,
      timeMs: 0,
    });
    expect(telemetry.compileCalls).toBe(1);
    expect(telemetry.renderInputs).toHaveLength(1);
    expect(Object.isFrozen(telemetry.renderInputs[0])).toBe(true);
    expect(getScopeCount()).toBe(1);
    expect(settled).toEqual([1]);
  });

  it("reuses the compiled snapshot for time-only renders and accepts the endpoint", async () => {
    const { controller } = harness();
    await ready(controller);

    expect(controller.requestRenderAtTime(500)).toEqual({ ok: true });
    await vi.waitFor(() =>
      expect(controller.getSnapshot().lastRenderedFrame?.timeMs).toBe(500),
    );
    expect(controller.requestRenderAtTime(1_000)).toEqual({ ok: true });
    await vi.waitFor(() =>
      expect(controller.getSnapshot().lastRenderedFrame?.timeMs).toBe(1_000),
    );

    expect(telemetry.compileCalls).toBe(1);
    expect(telemetry.renderInputs).toHaveLength(3);
  });

  it("rejects known invalid time without state, notification or work", async () => {
    const { controller } = harness();
    await ready(controller);
    const before = controller.getSnapshot();
    const listener = vi.fn();
    controller.subscribe(listener);
    const renders = telemetry.renderInputs.length;

    const result = controller.requestRenderAtTime(1_001);

    expect(result).toMatchObject({
      ok: false,
      diagnostic: { domain: "controller_input", code: "invalid_time" },
    });
    expect(controller.getSnapshot()).toBe(before);
    expect(listener).not.toHaveBeenCalled();
    expect(telemetry.renderInputs).toHaveLength(renders);
  });

  it("accepts an unknown upper bound then publishes controller_input without rendering", async () => {
    const { controller, getScopeCount } = harness();

    expect(controller.requestRenderAtTime(1_001)).toEqual({ ok: true });
    await vi.waitFor(() =>
      expect(controller.getSnapshot().status).toBe("error"),
    );

    expect(controller.getSnapshot().diagnostic).toMatchObject({
      domain: "controller_input",
      code: "invalid_time",
    });
    expect(telemetry.renderInputs).toHaveLength(0);
    expect(getScopeCount()).toBe(0);

    expect(controller.retry()).toEqual({ ok: true });
    await vi.waitFor(() =>
      expect(controller.getSnapshot().status).toBe("error"),
    );
    expect(controller.getSnapshot().diagnostic).toMatchObject({
      domain: "controller_input",
      code: "invalid_time",
    });
    expect(telemetry.compileCalls).toBe(1);
    expect(telemetry.renderInputs).toHaveLength(0);
    expect(getScopeCount()).toBe(0);
  });

  it("preserves replacement time provisionally and clamps only a shorter document", async () => {
    const { controller } = harness();
    await ready(controller);
    controller.requestRenderAtTime(750);
    await vi.waitFor(() =>
      expect(controller.getSnapshot().lastRenderedFrame?.timeMs).toBe(750),
    );
    const oldFrame = controller.getSnapshot().lastRenderedFrame;

    expect(
      controller.setDocument(template(500), {
        inputValues: {},
        themeOverrides: {},
        fontSelections: {},
      }),
    ).toEqual({ ok: true });
    expect(controller.getSnapshot()).toMatchObject({
      status: "updating",
      documentRevision: 2,
      intendedTimeMs: 750,
      totalDurationMs: null,
      lastRenderedFrame: oldFrame,
    });

    const snapshot = await ready(controller);
    expect(snapshot.intendedTimeMs).toBe(500);
    expect(snapshot.lastRenderedFrame).toMatchObject({
      documentRevision: 2,
      timeMs: 500,
    });
    expect(telemetry.compileCalls).toBe(2);
  });

  it("keeps the old frame on compile failure and recovers only from new valid inputs", async () => {
    const { controller, getScopeCount } = harness();
    const initial = await ready(controller);
    const oldFrame = initial.lastRenderedFrame;

    controller.setDocument(template(), {
      inputValues: { unknown: { type: "text", value: "invalid" } },
      themeOverrides: {},
      fontSelections: {},
    });
    await vi.waitFor(() =>
      expect(controller.getSnapshot().status).toBe("error"),
    );
    expect(controller.getSnapshot()).toMatchObject({
      documentRevision: 2,
      totalDurationMs: null,
      lastRenderedFrame: oldFrame,
      diagnostic: {
        domain: "engine_compile",
        code: "unknown_runtime_input",
      },
    });
    expect(getScopeCount()).toBe(1);

    controller.setDocument(template(), {
      inputValues: {},
      themeOverrides: {},
      fontSelections: {},
    });
    const recovered = await ready(controller);
    expect(recovered.lastRenderedFrame?.documentRevision).toBe(3);
    expect(telemetry.compileCalls).toBe(3);
    expect(getScopeCount()).toBe(2);
  });

  it("coalesces to the newest pending intent and suppresses a stale active result", async () => {
    let releaseFirst!: (
      result: SceneRendererResultV1<SceneRendererRenderReceiptV1>,
    ) => void;
    telemetry.renderHook = () =>
      new Promise((resolve) => {
        releaseFirst = resolve;
        telemetry.renderHook = async (nextInput) => ({
          ok: true,
          value: {
            sceneGraphVersion: "1.1",
            renderedTimeMs: nextInput.graph.timeMs,
            width: nextInput.graph.canvas.width,
            height: nextInput.graph.canvas.height,
          },
        });
      });
    const { controller, settled } = harness();
    await vi.waitFor(() => expect(telemetry.renderInputs).toHaveLength(1));

    controller.requestRenderAtTime(100);
    controller.requestRenderAtTime(200);
    controller.requestRenderAtTime(300);
    expect(telemetry.renderInputs[0]?.signal?.aborted).toBe(true);
    expect(controller.getSnapshot().intendedTimeMs).toBe(300);

    releaseFirst({
      ok: true,
      value: {
        sceneGraphVersion: "1.1",
        renderedTimeMs: 0,
        width: 320,
        height: 180,
      },
    });
    await vi.waitFor(() => expect(telemetry.renderInputs).toHaveLength(2));
    const snapshot = await ready(controller);

    expect(snapshot.lastRenderedFrame?.timeMs).toBe(300);
    expect(telemetry.renderInputs.map((input) => input.graph.timeMs)).toEqual([
      0, 300,
    ]);
    expect(settled).toEqual([1, 2]);
  });

  it("bounds a deterministic render-intent burst to active plus newest pending", async () => {
    let releaseFirst!: (
      result: SceneRendererResultV1<SceneRendererRenderReceiptV1>,
    ) => void;
    let first = true;
    telemetry.renderHook = (input) => {
      if (first) {
        first = false;
        return new Promise((resolve) => {
          releaseFirst = resolve;
        });
      }
      return Promise.resolve({
        ok: true as const,
        value: {
          sceneGraphVersion: "1.1" as const,
          renderedTimeMs: input.graph.timeMs,
          width: input.graph.canvas.width,
          height: input.graph.canvas.height,
        },
      });
    };
    const { controller, getScopeCount, settled } = harness();
    await vi.waitFor(() => expect(telemetry.renderInputs).toHaveLength(1));

    for (let timeMs = 10; timeMs <= 640; timeMs += 10) {
      expect(controller.requestRenderAtTime(timeMs)).toEqual({ ok: true });
    }
    expect(telemetry.renderInputs).toHaveLength(1);
    expect(controller.getSnapshot().intendedTimeMs).toBe(640);

    releaseFirst({
      ok: true,
      value: {
        sceneGraphVersion: "1.1",
        renderedTimeMs: 0,
        width: 320,
        height: 180,
      },
    });
    await ready(controller);

    expect(telemetry.renderInputs.map((input) => input.graph.timeMs)).toEqual([
      0, 640,
    ]);
    expect(getScopeCount()).toBe(2);
    expect(settled).toEqual([1, 2]);
  });

  it("publishes only the newest revision after a deterministic document burst", async () => {
    let releaseFirst!: (
      result: SceneRendererResultV1<SceneRendererRenderReceiptV1>,
    ) => void;
    let first = true;
    telemetry.renderHook = (input) => {
      if (first) {
        first = false;
        return new Promise((resolve) => {
          releaseFirst = resolve;
        });
      }
      return Promise.resolve({
        ok: true as const,
        value: {
          sceneGraphVersion: "1.1" as const,
          renderedTimeMs: input.graph.timeMs,
          width: input.graph.canvas.width,
          height: input.graph.canvas.height,
        },
      });
    };
    const { controller } = harness();
    await vi.waitFor(() => expect(telemetry.renderInputs).toHaveLength(1));

    for (let revision = 2; revision <= 33; revision += 1) {
      expect(
        controller.setDocument(template(1_000, 320 + revision, 180), {
          inputValues: {},
          themeOverrides: {},
          fontSelections: {},
        }),
      ).toEqual({ ok: true });
    }
    expect(controller.getSnapshot().documentRevision).toBe(33);

    releaseFirst({
      ok: true,
      value: {
        sceneGraphVersion: "1.1",
        renderedTimeMs: 0,
        width: 320,
        height: 180,
      },
    });
    const snapshot = await ready(controller);

    expect(snapshot.documentRevision).toBe(33);
    expect(snapshot.lastRenderedFrame?.documentRevision).toBe(33);
    expect(telemetry.renderInputs).toHaveLength(2);
    expect(telemetry.compileCalls).toBe(2);
  });

  it("keeps subscriber order, contains listener errors and supports re-entrant intent", async () => {
    const { controller } = harness();
    await ready(controller);
    const calls: string[] = [];
    controller.subscribe(() => {
      calls.push("first");
      if (controller.getSnapshot().intendedTimeMs === 100) {
        controller.requestRenderAtTime(200);
      }
    });
    controller.subscribe(() => {
      calls.push("throwing");
      throw new Error("consumer failure");
    });
    controller.subscribe(() => calls.push("last"));

    controller.requestRenderAtTime(100);
    await vi.waitFor(() =>
      expect(controller.getSnapshot().lastRenderedFrame?.timeMs).toBe(200),
    );

    expect(calls.slice(0, 3)).toEqual(["first", "throwing", "last"]);
    expect(controller.getSnapshot().intendedTimeMs).toBe(200);
  });

  it("publishes terminal disposal once and rejects later commands out of band", async () => {
    const { controller, getDisposed } = harness();
    await ready(controller);
    const listener = vi.fn();
    controller.subscribe(listener);

    expect(controller.dispose()).toEqual({ ok: true });
    const terminal = controller.getSnapshot();
    expect(terminal.status).toBe("disposed");
    expect(terminal.diagnostic).toBeNull();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(getDisposed()).toBe(1);

    expect(controller.dispose()).toEqual({ ok: true });
    expect(controller.retry()).toMatchObject({
      ok: false,
      diagnostic: { domain: "disposed", code: "controller_disposed" },
    });
    expect(controller.getSnapshot()).toBe(terminal);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(getDisposed()).toBe(1);
    const unsubscribe = controller.subscribe(listener);
    unsubscribe();
    unsubscribe();
  });

  it("aborts an active renderer on disposal and still settles its scope once", async () => {
    let release!: (
      result: SceneRendererResultV1<SceneRendererRenderReceiptV1>,
    ) => void;
    telemetry.renderHook = () =>
      new Promise((resolve) => {
        release = resolve;
      });
    const { controller, getDisposed, settled } = harness();
    await vi.waitFor(() => expect(telemetry.renderInputs).toHaveLength(1));

    expect(controller.dispose()).toEqual({ ok: true });
    expect(telemetry.renderInputs[0]?.signal?.aborted).toBe(true);
    expect(controller.getSnapshot().status).toBe("disposed");
    expect(getDisposed()).toBe(1);

    release({
      ok: false,
      error: { code: "render_cancelled", path: null, message: "cancelled" },
    });
    await vi.waitFor(() => expect(settled).toEqual([1]));
    expect(controller.getSnapshot().status).toBe("disposed");
  });

  it("maps renderer errors and clears frame metadata for an invariant failure", async () => {
    const { controller } = harness();
    await ready(controller);
    telemetry.renderHook = async () => ({
      ok: false,
      error: {
        code: "renderer_invariant_violation",
        path: ["nodes", 0],
        message: "safe renderer failure",
      },
    });

    controller.requestRenderAtTime(100);
    await vi.waitFor(() =>
      expect(controller.getSnapshot().status).toBe("error"),
    );

    expect(controller.getSnapshot()).toMatchObject({
      lastRenderedFrame: null,
      diagnostic: {
        domain: "renderer",
        code: "renderer_invariant_violation",
        path: ["nodes", 0],
        message: "safe renderer failure",
      },
    });
  });

  it("maps every persistent renderer error code to its canonical diagnostic domain", async () => {
    const cases = [
      ["invalid_scene_graph", "renderer"],
      ["invalid_render_target", "capability"],
      ["resource_unavailable", "browser_resource"],
      ["resource_type_mismatch", "browser_resource"],
      ["font_unavailable", "browser_resource"],
      ["video_frame_unavailable", "browser_resource"],
      ["unsafe_canvas_resource", "browser_resource"],
      ["unsupported_canvas_environment", "capability"],
      ["effect_complexity_exceeded", "renderer"],
      ["renderer_invariant_violation", "renderer"],
    ] as const;

    for (const [code, domain] of cases) {
      telemetry.renderHook = async () => ({
        ok: false,
        error: { code, path: null, message: "safe failure" },
      });
      const { controller } = harness();
      await vi.waitFor(() =>
        expect(controller.getSnapshot().status).toBe("error"),
      );
      expect(controller.getSnapshot().diagnostic).toMatchObject({
        code,
        domain,
      });
      controller.dispose();
    }
  });
});

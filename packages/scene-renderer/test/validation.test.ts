import { describe, expect, it } from "vitest";

import {
  acquireTemporarySurfaceV1,
  validateCanvasTargetV1,
  validateSceneGraphV1,
} from "../src/internal/validation.js";
import { createFakeSurface } from "./canvas-fixtures.js";

function validGraph(): unknown {
  return {
    sceneGraphVersion: "1.1",
    templateId: "template-main",
    templateVersion: "1.0.0",
    timeMs: 0,
    totalDurationMs: 1_000,
    canvas: { width: 100, height: 50 },
    activeScenes: [
      {
        sceneId: "scene-main",
        localTimeMs: 0,
        globalStartMs: 0,
        durationMs: 1_000,
        layers: [],
      },
    ],
    transition: null,
    audio: [],
  };
}

describe("Scene Graph 1.1 validation foundation", () => {
  it("reuses the engine schema and rejects Scene Graph 1.0", () => {
    expect(validateSceneGraphV1(validGraph())).toMatchObject({ ok: true });
    expect(
      validateSceneGraphV1({ ...validGraph(), sceneGraphVersion: "1.0" }),
    ).toEqual({
      ok: false,
      error: {
        code: "invalid_scene_graph",
        path: ["sceneGraphVersion"],
        message: "Scene graph is invalid.",
      },
    });
  });

  it("contains hostile Scene Graph proxy access", () => {
    const hostile = new Proxy(validGraph() as object, {
      get(target, property, receiver) {
        if (property === "sceneGraphVersion") throw new Error("private");
        return Reflect.get(target, property, receiver);
      },
    });
    expect(validateSceneGraphV1(hostile)).toMatchObject({
      ok: false,
      error: { code: "invalid_scene_graph", path: null },
    });
  });
});

describe("Canvas target validation", () => {
  it("accepts an exact target and does not read devicePixelRatio", () => {
    const { surface } = createFakeSurface();
    Object.defineProperty(globalThis, "devicePixelRatio", {
      configurable: true,
      get() {
        throw new Error("DPR must not be read");
      },
    });
    try {
      expect(validateCanvasTargetV1(surface, 100, 50)).toMatchObject({
        ok: true,
      });
    } finally {
      Reflect.deleteProperty(globalThis, "devicePixelRatio");
    }
  });

  it.each([
    ["width", 99, "invalid_render_target"],
    ["height", 49, "invalid_render_target"],
  ])("rejects wrong %s", (field, value, code) => {
    const { surface } = createFakeSurface();
    Object.assign(surface.canvas, { [field]: value });
    expect(validateCanvasTargetV1(surface, 100, 50)).toMatchObject({
      ok: false,
      error: { code, path: null },
    });
  });

  it("rejects a context/canvas mismatch", () => {
    const { surface } = createFakeSurface();
    const result = validateCanvasTargetV1(
      { ...surface, context: { ...surface.context, canvas: {} } },
      100,
      50,
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "invalid_render_target", path: null },
    });
  });

  it("maps a missing required Canvas API to unsupported environment", () => {
    const { surface } = createFakeSurface();
    Object.assign(surface.context, { drawImage: undefined });
    expect(validateCanvasTargetV1(surface, 100, 50)).toMatchObject({
      ok: false,
      error: { code: "unsupported_canvas_environment", path: null },
    });
  });

  it("contains hostile target and Canvas method getters", () => {
    const hostileTarget = new Proxy(
      {},
      {
        has() {
          throw new Error("private target detail");
        },
      },
    );
    const { surface } = createFakeSurface();
    const hostileContext = new Proxy(surface.context, {
      get(target, property, receiver) {
        if (property === "drawImage") throw new Error("private method detail");
        return Reflect.get(target, property, receiver);
      },
    });
    expect(validateCanvasTargetV1(hostileTarget, 100, 50)).toMatchObject({
      error: { code: "invalid_render_target", path: null },
    });
    expect(
      validateCanvasTargetV1(
        { canvas: surface.canvas, context: hostileContext },
        100,
        50,
      ),
    ).toMatchObject({
      error: { code: "unsupported_canvas_environment", path: null },
    });
  });

  it("snapshots the validated target surface fields", () => {
    const first = createFakeSurface().surface;
    const second = createFakeSurface().surface;
    let canvasReads = 0;
    let contextReads = 0;
    const target = {
      get canvas() {
        canvasReads += 1;
        return canvasReads === 1 ? first.canvas : second.canvas;
      },
      get context() {
        contextReads += 1;
        return contextReads === 1 ? first.context : second.context;
      },
    };
    const result = validateCanvasTargetV1(target, 100, 50);
    expect(result).toMatchObject({ ok: true });
    if (!result.ok) throw new Error("expected target");
    expect(result.value).toEqual({
      canvas: first.canvas,
      context: first.context,
    });
    expect(canvasReads).toBe(1);
    expect(contextReads).toBe(1);
  });
});

describe("temporary surface validation", () => {
  it("accepts a valid synchronous factory result", () => {
    const { surface } = createFakeSurface();
    const result = acquireTemporarySurfaceV1(
      { create: () => surface },
      100,
      50,
    );
    expect(result).toMatchObject({ ok: true });
    if (!result.ok) throw new Error("expected temporary surface");
    expect(result.value.canvas).toBe(surface.canvas);
    expect(result.value.context).toBe(surface.context);
  });

  it.each([
    ["wrong dimensions", () => createFakeSurface(99, 50).surface],
    [
      "context mismatch",
      () => {
        const { surface } = createFakeSurface();
        return { ...surface, context: { ...surface.context, canvas: {} } };
      },
    ],
    ["missing context", () => ({ canvas: { width: 100, height: 50 } })],
    [
      "non-callable release",
      () => ({ ...createFakeSurface().surface, release: true }),
    ],
  ])("rejects %s", (_name, create) => {
    expect(acquireTemporarySurfaceV1({ create }, 100, 50)).toMatchObject({
      ok: false,
      error: { code: "unsupported_canvas_environment", path: null },
    });
  });

  it("contains factory throws without exposing the exception", () => {
    const result = acquireTemporarySurfaceV1(
      {
        create() {
          throw new Error("private path C:/secret");
        },
      },
      100,
      50,
    );
    expect(result).toEqual({
      ok: false,
      error: {
        code: "unsupported_canvas_environment",
        path: null,
        message: "The Canvas environment is unsupported.",
      },
    });
  });

  it("contains a hostile factory method getter", () => {
    const factory = Object.create(null) as Record<string, unknown>;
    Object.defineProperty(factory, "create", {
      get() {
        throw new Error("private factory getter");
      },
    });
    expect(acquireTemporarySurfaceV1(factory, 100, 50)).toEqual({
      ok: false,
      error: {
        code: "unsupported_canvas_environment",
        path: null,
        message: "The Canvas environment is unsupported.",
      },
    });
  });

  it("rejects and safely consumes a thenable result", async () => {
    const result = acquireTemporarySurfaceV1(
      { create: () => Promise.reject(new Error("private")) },
      100,
      50,
    );
    expect(result).toMatchObject({
      ok: false,
      error: { code: "unsupported_canvas_environment", path: null },
    });
    await Promise.resolve();
  });

  it("contains hostile surface, context, and release getters", () => {
    for (const property of ["canvas", "context", "release"] as const) {
      const { surface } = createFakeSurface();
      const hostile = new Proxy(surface, {
        get(target, candidate, receiver) {
          if (candidate === property) throw new Error("private surface detail");
          return Reflect.get(target, candidate, receiver);
        },
      });
      expect(
        acquireTemporarySurfaceV1({ create: () => hostile }, 100, 50),
      ).toMatchObject({
        error: { code: "unsupported_canvas_environment", path: null },
      });
    }
  });

  it("snapshots validated temporary-surface fields and release", () => {
    const first = createFakeSurface().surface;
    const second = createFakeSurface().surface;
    let canvasReads = 0;
    let contextReads = 0;
    let releaseReads = 0;
    let firstReleases = 0;
    let secondReleases = 0;
    const surface = {
      get canvas() {
        canvasReads += 1;
        return canvasReads === 1 ? first.canvas : second.canvas;
      },
      get context() {
        contextReads += 1;
        return contextReads === 1 ? first.context : second.context;
      },
      get release() {
        releaseReads += 1;
        return releaseReads === 1
          ? () => {
              firstReleases += 1;
            }
          : () => {
              secondReleases += 1;
            };
      },
    };
    const result = acquireTemporarySurfaceV1(
      { create: () => surface },
      100,
      50,
    );
    expect(result).toMatchObject({ ok: true });
    if (!result.ok) throw new Error("expected temporary surface");
    expect(result.value.canvas).toBe(first.canvas);
    expect(result.value.context).toBe(first.context);
    result.value.release();
    expect({ canvasReads, contextReads, releaseReads }).toEqual({
      canvasReads: 1,
      contextReads: 1,
      releaseReads: 1,
    });
    expect(firstReleases).toBe(1);
    expect(secondReleases).toBe(0);
  });
});

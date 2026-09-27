import { describe, expect, expectTypeOf, it } from "vitest";

import * as publicRenderer from "../src/index.js";
import type {
  SceneRendererCanvasSurfaceV1,
  SceneRendererErrorCodeV1,
  SceneRendererErrorV1,
  SceneRendererRenderReceiptV1,
  SceneRendererResultV1,
  SceneRendererSurfaceFactoryV1,
  SceneRendererTemporarySurfaceV1,
} from "../src/index.js";
import { createRendererErrorV1 } from "../src/internal/errors.js";
import { createFakeSurface } from "./canvas-fixtures.js";

describe("public contracts", () => {
  it("exports only the Task 9 runtime operation and no internal helper", () => {
    expect(Object.keys(publicRenderer)).toEqual(["renderSceneGraphToCanvasV1"]);
    for (const name of [
      "SceneRendererResourceProviderV1",
      "SceneRendererRenderInputV1",
      "validateCanvasTargetV1",
      "acquireTemporarySurfaceV1",
      "clearCanvasToTransparentV1",
      "withCanvasStateV1",
    ]) {
      expect(publicRenderer).not.toHaveProperty(name);
    }
  });

  it("keeps the exact stable error-code union assignable", () => {
    expectTypeOf<SceneRendererErrorCodeV1>().toEqualTypeOf<
      | "invalid_scene_graph"
      | "invalid_render_target"
      | "resource_unavailable"
      | "resource_type_mismatch"
      | "font_unavailable"
      | "video_frame_unavailable"
      | "unsafe_canvas_resource"
      | "unsupported_canvas_environment"
      | "render_cancelled"
      | "effect_complexity_exceeded"
      | "renderer_invariant_violation"
    >();
  });

  it("models exact result, receipt, target, and factory contracts", () => {
    const { surface } = createFakeSurface();
    const target: SceneRendererCanvasSurfaceV1 = surface;
    const temporary: SceneRendererTemporarySurfaceV1 = surface;
    const factory: SceneRendererSurfaceFactoryV1 = {
      create: () => temporary,
    };
    const receipt: SceneRendererRenderReceiptV1 = {
      sceneGraphVersion: "1.1",
      renderedTimeMs: 12.5,
      width: 100,
      height: 50,
    };
    const result: SceneRendererResultV1<SceneRendererRenderReceiptV1> = {
      ok: true,
      value: receipt,
    };

    expect(target).toBe(temporary);
    expect(factory.create(100, 50)).toBe(temporary);
    expect(JSON.parse(JSON.stringify(result))).toEqual(result);
    expect(Object.keys(receipt)).toEqual([
      "sceneGraphVersion",
      "renderedTimeMs",
      "width",
      "height",
    ]);
  });

  it("creates safe errors with only canonical enumerable fields", () => {
    const error: SceneRendererErrorV1 = createRendererErrorV1(
      "invalid_scene_graph",
      ["activeScenes", 0],
    );
    expect(error).toEqual({
      code: "invalid_scene_graph",
      path: ["activeScenes", 0],
      message: "Scene graph is invalid.",
    });
    expect(Object.keys(error)).toEqual(["code", "path", "message"]);
    expect(error).not.toHaveProperty("stack");
    expect(error).not.toHaveProperty("cause");
  });

  it("creates the stable effect complexity error without changing its shape", () => {
    const error: SceneRendererErrorV1 = createRendererErrorV1(
      "effect_complexity_exceeded",
      ["activeScenes", 0, "layers", 2],
    );

    expect(error).toEqual({
      code: "effect_complexity_exceeded",
      path: ["activeScenes", 0, "layers", 2],
      message: "Effect complexity exceeds the renderer limit.",
    });
    expect(Object.keys(error)).toEqual(["code", "path", "message"]);
    expect(error).not.toHaveProperty("stack");
    expect(error).not.toHaveProperty("cause");
  });
});

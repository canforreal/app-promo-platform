import { describe, expect, it } from "vitest";

import {
  createBrowserCanvasSurfaceFactoryV1,
  createDocumentCanvasEnvironmentV1,
  inspectBrowserCanvasCapabilityV1,
} from "../src/index.js";
import { createFakeCanvas } from "./canvas-fixtures.js";

describe("browser temporary-surface factory", () => {
  it("creates a fresh detached exact-size surface with a stable no-op release", () => {
    const created = [createFakeCanvas(), createFakeCanvas()];
    let index = 0;
    const factory = createBrowserCanvasSurfaceFactoryV1({
      createCanvas: () => created[index++]!.canvas,
    });

    const first = factory.create(640, 360);
    const second = factory.create(640, 360);

    expect(first.canvas).toBe(created[0]!.canvas);
    expect(first.context).toBe(created[0]!.context);
    expect(second.canvas).toBe(created[1]!.canvas);
    expect(second.canvas).not.toBe(first.canvas);
    expect(first.canvas.width).toBe(640);
    expect(first.canvas.height).toBe(360);
    expect(() => first.release()).not.toThrow();
    expect(() => first.release()).not.toThrow();
  });

  it("constructs ordinary canvas elements through the injected document boundary", () => {
    const fake = createFakeCanvas();
    const calls: string[] = [];
    const environment = createDocumentCanvasEnvironmentV1({
      createElement: ((tagName: string) => {
        calls.push(tagName);
        return fake.canvas;
      }) as Document["createElement"],
    });

    expect(environment.createCanvas()).toBe(fake.canvas);
    expect(calls).toEqual(["canvas"]);
  });

  it("sanitizes construction and Canvas failures", () => {
    const factory = createBrowserCanvasSurfaceFactoryV1({
      createCanvas: () => {
        throw new Error("C:\\private\\canvas-failure");
      },
    });

    expect(() => factory.create(100, 100)).toThrow(
      "The browser Canvas operation failed.",
    );
    try {
      factory.create(100, 100);
    } catch (error: unknown) {
      expect(String(error)).not.toContain("private");
    }
  });

  it("reports foundational capability without UA or global browser inspection", () => {
    const supported = inspectBrowserCanvasCapabilityV1({
      createCanvas: () => createFakeCanvas().canvas,
    });
    const unsupported = inspectBrowserCanvasCapabilityV1({
      createCanvas: () => ({ getContext: () => null }) as HTMLCanvasElement,
    });

    expect(supported).toEqual({ ok: true, value: { supported: true } });
    expect(unsupported).toMatchObject({
      ok: false,
      error: { code: "unsupported_canvas_environment" },
    });
  });
});

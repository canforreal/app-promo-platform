import { describe, expect, it } from "vitest";

import {
  createBrowserDisplayCanvasTargetV1,
  ensureBrowserCanvasBackingSizeV1,
} from "../src/index.js";
import { createFakeCanvas } from "./canvas-fixtures.js";

describe("browser display Canvas adapter", () => {
  it("uses the caller-owned Canvas and requests exactly one 2d context", () => {
    const fake = createFakeCanvas();

    const result = createBrowserDisplayCanvasTargetV1(fake.canvas);

    expect(result).toEqual({
      ok: true,
      value: { canvas: fake.canvas, context: fake.context },
    });
    expect(fake.getContextCalls).toEqual([["2d"]]);
  });

  it("rejects a missing or mismatched context without leaking host details", () => {
    const nullContext = createFakeCanvas();
    Object.defineProperty(nullContext.canvas, "getContext", {
      value: () => null,
    });
    const mismatched = createFakeCanvas();
    Object.defineProperty(mismatched.context, "canvas", { value: {} });

    expect(createBrowserDisplayCanvasTargetV1(nullContext.canvas)).toEqual({
      ok: false,
      error: {
        code: "unsupported_canvas_environment",
        message: "The browser Canvas environment is unsupported.",
      },
    });
    expect(createBrowserDisplayCanvasTargetV1(mismatched.canvas)).toEqual({
      ok: false,
      error: {
        code: "unsupported_canvas_environment",
        message: "The browser Canvas environment is unsupported.",
      },
    });
  });

  it("contains hostile getContext access and calls", () => {
    for (const canvas of [
      Object.defineProperty({}, "getContext", {
        get: () => {
          throw new Error("private getter detail");
        },
      }),
      {
        getContext: () =>
          void (() => {
            throw new Error("private call detail");
          })(),
      },
    ]) {
      const result = createBrowserDisplayCanvasTargetV1(
        canvas as HTMLCanvasElement,
      );
      expect(result).toEqual({
        ok: false,
        error: {
          code: "canvas_operation_failed",
          message: "The browser Canvas operation failed.",
        },
      });
      expect(JSON.stringify(result)).not.toContain("private");
    }
  });
});

describe("browser Canvas backing dimensions", () => {
  it("sets exact logical dimensions once and never applies DPR scaling", () => {
    const fake = createFakeCanvas(300, 150);

    const result = ensureBrowserCanvasBackingSizeV1(fake.canvas, 1080, 1920);

    expect(result).toEqual({
      ok: true,
      value: { resized: true, widthChanged: true, heightChanged: true },
    });
    expect(fake.canvas.width).toBe(1080);
    expect(fake.canvas.height).toBe(1920);
    expect(fake.widthAssignments).toBe(1);
    expect(fake.heightAssignments).toBe(1);
  });

  it("does not assign dimensions when the backing store already matches", () => {
    const fake = createFakeCanvas(1080, 1920);

    expect(ensureBrowserCanvasBackingSizeV1(fake.canvas, 1080, 1920)).toEqual({
      ok: true,
      value: { resized: false, widthChanged: false, heightChanged: false },
    });
    expect(fake.widthAssignments).toBe(0);
    expect(fake.heightAssignments).toBe(0);
  });

  it("keeps backing dimensions independent from ambient DPR", () => {
    const globalRecord = globalThis as unknown as Record<string, unknown>;
    const original = Object.getOwnPropertyDescriptor(
      globalRecord,
      "devicePixelRatio",
    );
    try {
      Object.defineProperty(globalRecord, "devicePixelRatio", {
        configurable: true,
        value: 1,
      });
      const first = createFakeCanvas();
      expect(ensureBrowserCanvasBackingSizeV1(first.canvas, 640, 360).ok).toBe(
        true,
      );

      Object.defineProperty(globalRecord, "devicePixelRatio", {
        configurable: true,
        value: 4,
      });
      const second = createFakeCanvas();
      expect(ensureBrowserCanvasBackingSizeV1(second.canvas, 640, 360).ok).toBe(
        true,
      );

      expect([first.canvas.width, first.canvas.height]).toEqual([640, 360]);
      expect([second.canvas.width, second.canvas.height]).toEqual([640, 360]);
    } finally {
      if (original === undefined) {
        Reflect.deleteProperty(globalRecord, "devicePixelRatio");
      } else {
        Object.defineProperty(globalRecord, "devicePixelRatio", original);
      }
    }
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 16_385])(
    "rejects unsafe width %s before mutation",
    (width) => {
      const fake = createFakeCanvas();
      expect(
        ensureBrowserCanvasBackingSizeV1(fake.canvas, width, 100),
      ).toMatchObject({
        ok: false,
        error: { code: "invalid_canvas_dimensions" },
      });
      expect(fake.widthAssignments).toBe(0);
      expect(fake.heightAssignments).toBe(0);
    },
  );

  it("returns a safe failure if a setter fails after partial mutation", () => {
    const fake = createFakeCanvas();
    Object.defineProperty(fake.canvas, "height", {
      get: () => 150,
      set: () => {
        throw new Error("private setter detail");
      },
    });

    const result = ensureBrowserCanvasBackingSizeV1(fake.canvas, 1080, 1920);

    expect(result).toMatchObject({
      ok: false,
      error: { code: "canvas_operation_failed" },
    });
    expect(fake.canvas.width).toBe(1080);
    expect(JSON.stringify(result)).not.toContain("private");
  });

  it("contains a hostile backing-size getter before mutation", () => {
    const fake = createFakeCanvas();
    Object.defineProperty(fake.canvas, "width", {
      get: () => {
        throw new Error("private getter detail");
      },
    });

    const result = ensureBrowserCanvasBackingSizeV1(fake.canvas, 1080, 1920);

    expect(result).toMatchObject({
      ok: false,
      error: { code: "canvas_operation_failed" },
    });
    expect(fake.heightAssignments).toBe(0);
    expect(JSON.stringify(result)).not.toContain("private");
  });
});

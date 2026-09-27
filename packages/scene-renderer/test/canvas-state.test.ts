import { describe, expect, it } from "vitest";

import {
  clearCanvasToTransparentV1,
  withCanvasStateV1,
} from "../src/internal/canvas-state.js";
import { createFakeSurface } from "./canvas-fixtures.js";

describe("transparent clear foundation", () => {
  it("clears the full backing store at identity and restores prior state", () => {
    const { context, surface } = createFakeSurface(100, 50);
    const priorState = {
      filter: context.filter,
      globalAlpha: context.globalAlpha,
      globalCompositeOperation: context.globalCompositeOperation,
      transform: [...context.transform],
    };

    expect(clearCanvasToTransparentV1(surface)).toEqual({
      ok: true,
      value: undefined,
    });
    expect(context.commands).toEqual([
      { name: "save", args: [] },
      { name: "setTransform", args: [1, 0, 0, 1, 0, 0] },
      { name: "clearRect", args: [0, 0, 100, 50] },
      { name: "restore", args: [] },
    ]);
    expect({
      filter: context.filter,
      globalAlpha: context.globalAlpha,
      globalCompositeOperation: context.globalCompositeOperation,
      transform: context.transform,
    }).toEqual(priorState);
  });
});

describe("Canvas state isolation", () => {
  it("restores state and returns a safe invariant error when work throws", () => {
    const { context, surface } = createFakeSurface();
    const result = withCanvasStateV1(surface.context, () => {
      surface.context.setTransform(3, 0, 0, 3, 4, 5);
      surface.context.globalAlpha = 0.25;
      surface.context.filter = "blur(9px)";
      throw new Error("raw Canvas failure");
    });
    expect(result).toEqual({
      ok: false,
      error: {
        code: "renderer_invariant_violation",
        path: null,
        message: "The renderer could not complete safely.",
      },
    });
    expect(context.transform).toEqual([2, 0, 0, 2, 10, 20]);
    expect(context.globalAlpha).toBe(0.5);
    expect(context.filter).toBe("blur(2px)");
  });

  it("maps restore failure to the same safe invariant error", () => {
    const { surface } = createFakeSurface();
    surface.context.restore = () => {
      throw new Error("private restore failure");
    };
    expect(withCanvasStateV1(surface.context, () => "value")).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation", path: null },
    });
  });
});

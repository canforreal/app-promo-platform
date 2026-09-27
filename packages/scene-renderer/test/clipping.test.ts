import { describe, expect, it } from "vitest";

import {
  clipLocalRectV1,
  clipRoundedRectV1,
} from "../src/internal/clipping.js";
import { withCanvasStateV1 } from "../src/internal/canvas-state.js";
import { createFakeSurface } from "./canvas-fixtures.js";

describe("generic clipping primitives", () => {
  it("starts a fresh rectangular path before clipping", () => {
    const { context, surface } = createFakeSurface();
    expect(clipLocalRectV1(surface.context, 80, 40, ["layers", 0])).toEqual({
      ok: true,
      value: undefined,
    });
    expect(context.commands).toEqual([
      { name: "beginPath", args: [] },
      { name: "rect", args: [0, 0, 80, 40] },
      { name: "clip", args: [] },
    ]);
  });

  it("creates deterministic zero and nonzero rounded rectangle clips", () => {
    const zero = createFakeSurface();
    expect(
      clipRoundedRectV1(zero.surface.context, 2, 3, 20, 10, 0, ["screen"]),
    ).toEqual({ ok: true, value: undefined });
    expect(zero.context.commands).toEqual([
      { name: "beginPath", args: [] },
      { name: "rect", args: [2, 3, 20, 10] },
      { name: "clip", args: [] },
    ]);

    const rounded = createFakeSurface();
    expect(
      clipRoundedRectV1(rounded.surface.context, 2, 3, 20, 10, 5, ["screen"]),
    ).toEqual({ ok: true, value: undefined });
    expect(rounded.context.commands).toEqual([
      { name: "beginPath", args: [] },
      { name: "moveTo", args: [7, 3] },
      { name: "lineTo", args: [17, 3] },
      { name: "quadraticCurveTo", args: [22, 3, 22, 8] },
      { name: "lineTo", args: [22, 8] },
      { name: "quadraticCurveTo", args: [22, 13, 17, 13] },
      { name: "lineTo", args: [7, 13] },
      { name: "quadraticCurveTo", args: [2, 13, 2, 8] },
      { name: "lineTo", args: [2, 8] },
      { name: "quadraticCurveTo", args: [2, 3, 7, 3] },
      { name: "closePath", args: [] },
      { name: "clip", args: [] },
    ]);
  });

  it("normalizes an oversized radius to half the smaller dimension", () => {
    const { context, surface } = createFakeSurface();
    expect(
      clipRoundedRectV1(surface.context, 0, 0, 20, 8, 100, ["shape"]),
    ).toEqual({ ok: true, value: undefined });
    expect(context.commands.slice(0, 3)).toEqual([
      { name: "beginPath", args: [] },
      { name: "moveTo", args: [4, 0] },
      { name: "lineTo", args: [16, 0] },
    ]);
  });

  it.each([
    [
      "rectangle width",
      () => clipLocalRectV1(createFakeSurface().surface.context, 0, 10, []),
    ],
    [
      "rounded x",
      () =>
        clipRoundedRectV1(
          createFakeSurface().surface.context,
          NaN,
          0,
          10,
          10,
          1,
          [],
        ),
    ],
    [
      "rounded extent overflow",
      () =>
        clipRoundedRectV1(
          createFakeSurface().surface.context,
          Number.MAX_VALUE,
          0,
          Number.MAX_VALUE,
          8,
          1,
          [],
        ),
    ],
  ])("rejects invalid %s geometry", (_name, invoke) => {
    expect(invoke()).toMatchObject({
      ok: false,
      error: { code: "renderer_invariant_violation" },
    });
  });

  it("contains clipping inside the caller's isolated state scope", () => {
    const { context, surface } = createFakeSurface();
    expect(
      withCanvasStateV1(surface.context, () =>
        clipLocalRectV1(surface.context, 10, 10, ["layers", 0]),
      ),
    ).toEqual({ ok: true, value: { ok: true, value: undefined } });
    expect(context.commands.map(({ name }) => name)).toEqual([
      "save",
      "beginPath",
      "rect",
      "clip",
      "restore",
    ]);
  });

  it("maps Canvas path failures without exposing raw details", () => {
    const { context, surface } = createFakeSurface();
    surface.context.clip = () => {
      throw new Error("private-path-detail");
    };
    const result = clipLocalRectV1(surface.context, 10, 10, ["layers", 2]);
    expect(result).toMatchObject({
      ok: false,
      error: {
        code: "renderer_invariant_violation",
        path: ["layers", 2],
      },
    });
    expect(JSON.stringify(result)).not.toContain("private-path-detail");
    expect(context.commands[0]).toEqual({ name: "beginPath", args: [] });
  });
});

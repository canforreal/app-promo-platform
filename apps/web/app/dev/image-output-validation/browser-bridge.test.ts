import { describe, expect, it } from "vitest";

import { imageValidationBridgeTestV1 } from "./browser-bridge";

const requestId = "0123456789abcdef0123456789abcdef";

describe("private Browser Bridge V1 mechanics", () => {
  it("rejects invalid request IDs, generations, and comparison shapes", () => {
    expect(() =>
      imageValidationBridgeTestV1.validateRequest({
        version: 1,
        requestId: "bad",
        op: "dispose_fixture",
        generation: 1,
        fixtureId: "fixture",
      }),
    ).toThrow();
    expect(() =>
      imageValidationBridgeTestV1.validateRequest({
        version: 1,
        requestId,
        op: "render_frame",
        generation: 0.5,
        fixtureId: "fixture",
        timeMs: 0,
        comparison: { kind: "none" },
      }),
    ).toThrow();
    expect(() =>
      imageValidationBridgeTestV1.validateRequest({
        version: 1,
        requestId,
        op: "render_frame",
        generation: 1,
        fixtureId: "fixture",
        timeMs: 0,
        comparison: { kind: "none", unexpected: true },
      }),
    ).toThrow();
  });

  it("accepts none and golden comparison discriminants", () => {
    const base = {
      version: 1,
      requestId,
      op: "render_frame",
      generation: 1,
      fixtureId: "fixture",
      timeMs: 0,
    } as const;
    expect(
      imageValidationBridgeTestV1.validateRequest({
        ...base,
        comparison: { kind: "none" },
      }).op,
    ).toBe("render_frame");
    expect(
      imageValidationBridgeTestV1.validateRequest({
        ...base,
        comparison: {
          kind: "golden",
          expectedPngBase64: "iVBORw==",
          returnDiffPng: false,
        },
      }).op,
    ).toBe("render_frame");
  });

  it("counts pixels once and creates transparent/magenta diff RGBA", () => {
    const match = imageValidationBridgeTestV1.compareRgbaV1(
      Uint8Array.of(1, 2, 3, 4),
      Uint8Array.of(1, 2, 3, 4),
    );
    expect(match.mismatchPixelCount).toBe(0);
    expect([...match.diff]).toEqual([0, 0, 0, 0]);
    const mismatch = imageValidationBridgeTestV1.compareRgbaV1(
      Uint8Array.of(1, 2, 3, 4, 9, 9, 9, 9),
      Uint8Array.of(1, 2, 3, 5, 9, 9, 9, 9),
    );
    expect(mismatch.mismatchPixelCount).toBe(1);
    expect([...mismatch.diff]).toEqual([255, 0, 255, 255, 0, 0, 0, 0]);
  });

  it("keeps tracked work pending until it settles", async () => {
    const tracker = imageValidationBridgeTestV1.createQuiescenceTracker();
    let settle!: () => void;
    const work = new Promise<void>((resolve) => {
      settle = resolve;
    });
    tracker.track(work);
    let quiescent = false;
    const waiting = tracker.wait().then(() => {
      quiescent = true;
    });
    await Promise.resolve();
    expect(quiescent).toBe(false);
    settle();
    await waiting;
    expect(quiescent).toBe(true);
  });
});

import type { CompiledStaticTimelineV1 } from "../src/compilation/contracts.js";
import { resolveTimelineAtTimeV1 } from "../src/timeline/resolve-at-time.js";
import { describe, expect, it } from "vitest";
import {
  oneSceneTimeline,
  touchingTransitionTimeline,
  twoSceneTimeline,
} from "./per-time-fixtures.js";

function clone(compiled: CompiledStaticTimelineV1): CompiledStaticTimelineV1 {
  return JSON.parse(JSON.stringify(compiled)) as CompiledStaticTimelineV1;
}

function expectInvariant(compiled: CompiledStaticTimelineV1, timeMs = 0) {
  const result = resolveTimelineAtTimeV1(compiled, timeMs);
  expect(result.ok).toBe(false);
  if (!result.ok)
    expect(result.errors[0]?.code).toBe("engine_invariant_violation");
}

describe("Task 7 compiled timeline invariants", () => {
  it("returns invalid_time before inspecting malformed compiled metadata", () => {
    const invalid = clone(oneSceneTimeline());
    (invalid as { sceneTimings: unknown[] }).sceneTimings = [];
    const result = resolveTimelineAtTimeV1(invalid, Number.NaN);
    expect(result).toEqual({
      ok: false,
      errors: [
        expect.objectContaining({ code: "invalid_time", path: ["timeMs"] }),
      ],
    });
  });

  it("rejects missing scene timings", () => {
    const invalid = clone(oneSceneTimeline());
    (invalid as { sceneTimings: unknown[] }).sceneTimings = [];
    expectInvariant(invalid);
  });

  it.each([
    { globalStartMs: -1 },
    { globalEndMs: 999 },
    { durationMs: Number.POSITIVE_INFINITY },
  ])("rejects malformed scene boundary %#", (change) => {
    const invalid = clone(oneSceneTimeline());
    Object.assign(invalid.sceneTimings[0] as object, change);
    expectInvariant(invalid);
  });

  it("rejects an unknown transition scene reference", () => {
    const invalid = clone(twoSceneTimeline());
    Object.assign(invalid.transitionTimings[0] as object, {
      toSceneId: "missing-scene",
    });
    expectInvariant(invalid, 800);
  });

  it("rejects a transition window/duration mismatch", () => {
    const invalid = clone(twoSceneTimeline());
    Object.assign(invalid.transitionTimings[0] as object, { durationMs: 199 });
    expectInvariant(invalid, 800);
  });

  it("rejects non-adjacent transition metadata", () => {
    const invalid = clone(touchingTransitionTimeline());
    Object.assign(invalid.transitionTimings[0] as object, {
      toSceneId: "next",
    });
    expectInvariant(invalid, 800);
  });

  it("rejects overlapping transition windows without choosing one", () => {
    const invalid = clone(touchingTransitionTimeline());
    Object.assign(invalid.sceneTimings[1] as object, {
      durationMs: 300,
      globalEndMs: 1100,
    });
    Object.assign(invalid.sceneTimings[2] as object, {
      globalStartMs: 900,
      globalEndMs: 1900,
    });
    Object.assign(invalid.transitionTimings[1] as object, {
      startMs: 900,
      endMs: 1100,
    });
    (invalid as { totalDurationMs: number }).totalDurationMs = 1900;
    expectInvariant(invalid, 950);
  });

  it("rejects a total-duration mismatch without recomputing", () => {
    const invalid = clone(twoSceneTimeline());
    (invalid as { totalDurationMs: number }).totalDurationMs = 1799;
    expectInvariant(invalid, 500);
  });

  it("rejects an impossible gap with no active scene", () => {
    const invalid = clone(twoSceneTimeline());
    (invalid as { transitionTimings: unknown[] }).transitionTimings = [];
    expectInvariant(invalid, 700);
  });
});

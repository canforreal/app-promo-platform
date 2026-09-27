import { parseTemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { compileStaticTimelineV1 } from "../src/compilation/timeline.js";
import { emptyRuntimeContext } from "./runtime-fixtures.js";
import {
  timelineContext,
  timelineTemplate,
  timelineTemplateInput,
} from "./timeline-fixtures.js";

describe("Task 3 static timeline compilation", () => {
  it("preserves array order and compiles three overlapping scene windows", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext(),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.sceneTimings).toEqual([
      {
        sceneId: "scene-z",
        sceneIndex: 0,
        globalStartMs: 0,
        durationMs: 1000,
        globalEndMs: 1000,
      },
      {
        sceneId: "scene-a",
        sceneIndex: 1,
        globalStartMs: 800,
        durationMs: 2000,
        globalEndMs: 2800,
      },
      {
        sceneId: "scene-m",
        sceneIndex: 2,
        globalStartMs: 2500,
        durationMs: 1500,
        globalEndMs: 4000,
      },
    ]);
    expect(result.value.sceneIndexById).toEqual({
      "scene-z": 0,
      "scene-a": 1,
      "scene-m": 2,
    });
    expect(result.value.layerLocationById).toEqual({
      "headline-layer": { sceneIndex: 0, layerIndex: 0 },
    });
    expect(result.value.totalDurationMs).toBe(4000);
  });

  it("compiles exact transition windows and preserves transition metadata", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext(),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.transitionTimings).toEqual([
      {
        transitionIndex: 0,
        fromSceneId: "scene-z",
        toSceneId: "scene-a",
        startMs: 800,
        endMs: 1000,
        durationMs: 200,
        type: "fade",
        easing: "easeInOut",
      },
      {
        transitionIndex: 1,
        fromSceneId: "scene-a",
        toSceneId: "scene-m",
        startMs: 2500,
        endMs: 2800,
        durationMs: 300,
        type: "slide",
        easing: "easeOut",
      },
    ]);
    for (const transition of result.value.transitionTimings) {
      const from = result.value.sceneTimings.find(
        (scene) => scene.sceneId === transition.fromSceneId,
      );
      const to = result.value.sceneTimings.find(
        (scene) => scene.sceneId === transition.toSceneId,
      );
      expect(transition.endMs - transition.startMs).toBe(transition.durationMs);
      expect(transition.startMs).toBe(to?.globalStartMs);
      expect(transition.endMs).toBe(from?.globalEndMs);
    }
  });

  it("proves both canonical total-duration formulas are equal", () => {
    const template = timelineTemplate();
    const result = compileStaticTimelineV1(template, timelineContext());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const sumFormula =
      result.value.sceneTimings.reduce(
        (total, scene) => total + scene.durationMs,
        0,
      ) -
      result.value.transitionTimings.reduce(
        (total, transition) => total + transition.durationMs,
        0,
      );
    const last = result.value.sceneTimings.at(-1);
    expect(sumFormula).toBe(4000);
    expect(last?.globalStartMs + (last?.durationMs ?? 0)).toBe(sumFormula);
    expect(result.value.totalDurationMs).toBe(sumFormula);
  });

  it("compiles selected durations without scaling transition durations", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext({ durationVariantId: "long" }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(
      result.value.sceneTimings.map((scene) => scene.globalStartMs),
    ).toEqual([0, 1000, 2900]);
    expect(
      result.value.transitionTimings.map((transition) => transition.durationMs),
    ).toEqual([200, 300]);
    expect(result.value.totalDurationMs).toBe(4700);
  });

  it("compiles a one-scene template with no synthetic transition", () => {
    const input = timelineTemplateInput();
    input.scenes = [{ id: "only", durationMs: 120000, layers: [] }];
    input.transitions = [];
    input.aspectVariants = [];
    input.durationVariants = [];
    const result = compileStaticTimelineV1(
      parseTemplateV1(input),
      emptyRuntimeContext(),
    );
    expect(result).toMatchObject({
      ok: true,
      value: {
        sceneTimings: [
          {
            sceneId: "only",
            sceneIndex: 0,
            globalStartMs: 0,
            durationMs: 120000,
            globalEndMs: 120000,
          },
        ],
        transitionTimings: [],
        totalDurationMs: 120000,
      },
    });
  });

  it("supports the maximum legal full-overlap transition boundary", () => {
    const input = timelineTemplateInput();
    input.scenes = [
      { id: "first", durationMs: 1000, layers: [] },
      { id: "second", durationMs: 1000, layers: [] },
    ];
    input.transitions = [
      {
        fromSceneId: "first",
        toSceneId: "second",
        type: "fade",
        durationMs: 1000,
        easing: "linear",
      },
    ];
    input.aspectVariants = [];
    input.durationVariants = [];
    const result = compileStaticTimelineV1(
      parseTemplateV1(input),
      emptyRuntimeContext(),
    );
    expect(result).toMatchObject({
      ok: true,
      value: {
        sceneTimings: [
          { globalStartMs: 0, globalEndMs: 1000 },
          { globalStartMs: 0, globalEndMs: 1000 },
        ],
        transitionTimings: [{ startMs: 0, endMs: 1000 }],
        totalDurationMs: 1000,
      },
    });
  });
});

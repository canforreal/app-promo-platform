import { parseTemplateV1, type TemplateV1 } from "@app-promo/template-schema";
import { describe, expect, it } from "vitest";

import { resolveAspectAdjustedLayerBaseV1 } from "../src/compilation/aspect.js";
import { compileStaticTimelineV1 } from "../src/compilation/timeline.js";
import type { TemplateRuntimeContextV1 } from "../src/runtime/contracts.js";
import { emptyRuntimeContext } from "./runtime-fixtures.js";
import {
  timelineContext,
  timelineTemplate,
  timelineTemplateInput,
} from "./timeline-fixtures.js";

function errors(result: ReturnType<typeof compileStaticTimelineV1>) {
  return result.ok
    ? []
    : result.errors.map(({ code, path }) => ({ code, path }));
}

describe("Task 3 selection errors", () => {
  it("rejects unknown aspect without base fallback", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext({ aspectVariantId: "landscape" }),
    );
    expect(errors(result)).toEqual([
      { code: "unknown_aspect_variant", path: ["aspectVariantId"] },
    ]);
  });

  it("rejects unknown duration without base fallback", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext({ durationVariantId: "missing" }),
    );
    expect(errors(result)).toEqual([
      { code: "unknown_duration_variant", path: ["durationVariantId"] },
    ]);
  });

  it("accumulates both unknown selections in canonical field order", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext({
        aspectVariantId: "landscape",
        durationVariantId: "missing",
      }),
    );
    expect(errors(result)).toEqual([
      { code: "unknown_aspect_variant", path: ["aspectVariantId"] },
      { code: "unknown_duration_variant", path: ["durationVariantId"] },
    ]);
  });
});

describe("Task 3 impossible-state handling", () => {
  it("fails a selected duration map missing a scene as an invariant", () => {
    const template = timelineTemplate();
    const impossible = JSON.parse(JSON.stringify(template)) as TemplateV1;
    delete (
      impossible.durationVariants[0]?.sceneDurationsMs as Record<string, number>
    )["scene-a"];
    const result = compileStaticTimelineV1(
      impossible,
      timelineContext({ durationVariantId: "long" }),
    );
    expect(errors(result)[0]).toMatchObject({
      code: "engine_invariant_violation",
      path: ["durationVariants", "long", "sceneDurationsMs", "scene-a"],
    });
  });

  it("fails a non-adjacent transition instead of repairing it", () => {
    const template = timelineTemplate();
    const impossible = JSON.parse(JSON.stringify(template)) as TemplateV1;
    const transition = impossible.transitions[0];
    if (transition === undefined) throw new Error("Transition fixture failed");
    (transition as { toSceneId: string }).toSceneId = "scene-m";
    const result = compileStaticTimelineV1(impossible, timelineContext());
    expect(errors(result)[0]).toMatchObject({
      code: "engine_invariant_violation",
      path: ["transitions", 0],
    });
  });

  it("fails unsafe middle-scene overlap instead of clamping it", () => {
    const template = timelineTemplate();
    const impossible = JSON.parse(JSON.stringify(template)) as TemplateV1;
    (impossible.scenes[1] as { durationMs: number }).durationMs = 400;
    const result = compileStaticTimelineV1(impossible, timelineContext());
    expect(errors(result)[0]).toMatchObject({
      code: "engine_invariant_violation",
      path: ["scenes", 1, "durationMs"],
    });
  });

  it("rejects text-only aspect fields on a non-text layer as an invariant", () => {
    const template = timelineTemplate();
    const nonTextLayer = {
      ...template.scenes[0]?.layers[0],
      type: "shape",
    } as TemplateV1["scenes"][number]["layers"][number];
    const result = resolveAspectAdjustedLayerBaseV1(nonTextLayer, {
      fontSize: 40,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0]?.code).toBe("engine_invariant_violation");
    }
  });

  it("fails closed when bypassed timing arithmetic exceeds safe integers", () => {
    const template = timelineTemplate();
    const impossible = JSON.parse(JSON.stringify(template)) as TemplateV1;
    (impossible as { transitions: unknown[] }).transitions = [];
    (impossible.scenes[0] as { durationMs: number }).durationMs =
      Number.MAX_SAFE_INTEGER;
    const result = compileStaticTimelineV1(impossible, timelineContext());
    expect(errors(result)[0]).toMatchObject({
      code: "engine_invariant_violation",
      path: ["scenes", 1],
    });
  });
});

describe("Task 3 determinism and limits", () => {
  it("returns repeatable plain JSON metadata without timeMs", () => {
    const template = timelineTemplate();
    const context = timelineContext({
      aspectVariantId: "square",
      durationVariantId: "long",
    });
    const first = compileStaticTimelineV1(template, context);
    const second = compileStaticTimelineV1(template, context);
    expect(first).toEqual(second);
    expect(JSON.parse(JSON.stringify(first))).toEqual(first);
    if (first.ok) {
      expect(Object.hasOwn(first.value, "timeMs")).toBe(false);
      expect(Object.hasOwn(first.value, "activeScenes")).toBe(false);
      expect(Object.hasOwn(first.value, "sceneLocalTimeMs")).toBe(false);
      expect(Object.hasOwn(first.value, "transitionProgress")).toBe(false);
    }
  });

  it("handles maximum scene/aspect/duration-variant counts efficiently", () => {
    const input = timelineTemplateInput();
    const scenes = Array.from({ length: 50 }, (_, index) => ({
      id: `scene-${index}`,
      durationMs: 1,
      layers: [],
    }));
    const sceneDurationsMs = Object.fromEntries(
      scenes.map((scene) => [scene.id, 1]),
    );
    input.scenes = scenes;
    input.transitions = [];
    input.aspectVariants = ["portrait", "square", "landscape"].map((id) => ({
      id,
      canvas: { width: 100, height: 100 },
      layerOverrides: {},
    }));
    input.durationVariants = Array.from({ length: 20 }, (_, index) => ({
      id: `duration-${index}`,
      sceneDurationsMs,
    }));
    const template = parseTemplateV1(input);
    const context = {
      ...emptyRuntimeContext(),
      aspectVariantId: "landscape",
      durationVariantId: "duration-19",
    } as TemplateRuntimeContextV1;
    const result = compileStaticTimelineV1(template, context);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.sceneTimings).toHaveLength(50);
      expect(result.value.totalDurationMs).toBe(50);
    }
  });
});

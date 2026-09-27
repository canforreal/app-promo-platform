import { describe, expect, it } from "vitest";

import { resolveAspectAdjustedLayerBaseV1 } from "../src/compilation/aspect.js";
import { compileStaticTimelineV1 } from "../src/compilation/timeline.js";
import { timelineContext, timelineTemplate } from "./timeline-fixtures.js";

describe("Task 3 aspect selection", () => {
  it("uses the base canvas and no overrides without a selection", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext(),
    );
    expect(result).toMatchObject({
      ok: true,
      value: {
        resolvedCanvas: { width: 1080, height: 1920 },
        selectedAspectVariantId: null,
        aspectLayerOverrides: {},
      },
    });
  });

  it("selects the declared canvas and compiles its layer-ID lookup", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext({ aspectVariantId: "square" }),
    );
    expect(result).toMatchObject({
      ok: true,
      value: {
        resolvedCanvas: { width: 1080, height: 1080 },
        selectedAspectVariantId: "square",
        aspectLayerOverrides: {
          "headline-layer": {
            transform: { x: 100, width: 700 },
            visible: false,
            fontSize: 48,
            maxLines: 2,
            minFontSize: 20,
          },
        },
      },
    });
  });

  it("merges a partial transform and text fields over base state", () => {
    const template = timelineTemplate();
    const layer = template.scenes[0]?.layers[0];
    const override =
      template.aspectVariants[0]?.layerOverrides["headline-layer"];
    if (layer === undefined || override === undefined)
      throw new Error("Aspect fixture failed");

    expect(resolveAspectAdjustedLayerBaseV1(layer, override)).toEqual({
      ok: true,
      value: {
        layerId: "headline-layer",
        layerType: "text",
        transform: {
          x: 100,
          y: 20,
          width: 700,
          height: 200,
          scaleX: 1,
          scaleY: 1,
          rotationDeg: 0,
          anchorX: 0.5,
          anchorY: 0.5,
        },
        visible: false,
        fontSize: 48,
        maxLines: 2,
        minFontSize: 20,
      },
    });
  });

  it("does not mutate the template, context, or nested override", () => {
    const template = timelineTemplate();
    const context = timelineContext({ aspectVariantId: "square" });
    const before = JSON.stringify({ template, context });
    const result = compileStaticTimelineV1(template, context);
    expect(result.ok).toBe(true);
    if (result.ok) {
      const compiledOverride =
        result.value.aspectLayerOverrides["headline-layer"];
      if (compiledOverride?.transform !== undefined) {
        (compiledOverride.transform as { x?: number }).x = 999;
      }
    }
    expect(JSON.stringify({ template, context })).toBe(before);
  });
});

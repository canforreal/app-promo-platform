import { describe, expect, it } from "vitest";

import { compileStaticTimelineV1 } from "../src/compilation/timeline.js";
import { timelineContext, timelineTemplate } from "./timeline-fixtures.js";

describe("Task 3 duration selection", () => {
  it("uses exact base scene durations without a selection", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext(),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.selectedDurationVariantId).toBeNull();
      expect(
        result.value.sceneTimings.map(({ durationMs }) => durationMs),
      ).toEqual([1000, 2000, 1500]);
    }
  });

  it("uses every exact value from the complete selected duration map", () => {
    const result = compileStaticTimelineV1(
      timelineTemplate(),
      timelineContext({ durationVariantId: "long" }),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.selectedDurationVariantId).toBe("long");
      expect(
        result.value.sceneTimings.map(({ durationMs }) => durationMs),
      ).toEqual([1200, 2200, 1800]);
    }
  });

  it("does not mutate base durations or the selected duration map", () => {
    const template = timelineTemplate();
    const context = timelineContext({ durationVariantId: "long" });
    const before = JSON.stringify({ template, context });
    expect(compileStaticTimelineV1(template, context).ok).toBe(true);
    expect(JSON.stringify({ template, context })).toBe(before);
  });
});

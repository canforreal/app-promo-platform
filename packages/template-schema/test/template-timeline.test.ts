import { describe, expect, it } from "vitest";

import { validateTemplateV1 } from "../src/index.ts";
import { validTemplateV1Input } from "./template-v1-fixture.ts";

interface FixtureScene {
  id: string;
  durationMs: number;
  layers: Record<string, unknown>[];
}

function fixtureScenes(template: Record<string, unknown>): FixtureScene[] {
  return template.scenes as FixtureScene[];
}

function fixtureTransitions(
  template: Record<string, unknown>,
): Record<string, unknown>[] {
  return template.transitions as Record<string, unknown>[];
}

function fixtureVariants(
  template: Record<string, unknown>,
): Record<string, unknown>[] {
  return template.durationVariants as Record<string, unknown>[];
}

function fixtureAudio(
  template: Record<string, unknown>,
): Record<string, unknown>[] {
  return template.audioTracks as Record<string, unknown>[];
}

function fixtureLayer(
  template: Record<string, unknown>,
  sceneIndex: number,
  id: string,
): Record<string, unknown> {
  const found = fixtureScenes(template)[sceneIndex]?.layers.find(
    (layer) => layer.id === id,
  );
  if (found === undefined) {
    throw new Error(`Missing layer ${id}`);
  }
  return found;
}

function expectCode(template: unknown, code: string): void {
  const result = validateTemplateV1(template);
  expect(result.valid).toBe(false);
  if (!result.valid) {
    expect(result.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ code })]),
    );
  }
}

describe("final transition context", () => {
  it("accepts a valid adjacent transition with exact overlap duration", () => {
    expect(validateTemplateV1(validTemplateV1Input()).valid).toBe(true);
  });

  it.each([
    ["unknown", "missing", "outro", "transition_scene_not_found"],
    ["self", "intro", "intro", "transition_not_adjacent"],
    ["backward", "outro", "intro", "transition_not_adjacent"],
  ])("rejects %s transitions", (_, fromSceneId, toSceneId, code) => {
    const template = validTemplateV1Input();
    const transition = fixtureTransitions(template)[0];
    if (transition !== undefined) {
      transition.fromSceneId = fromSceneId;
      transition.toSceneId = toSceneId;
    }
    expectCode(template, code);
  });

  it("rejects skipped scenes, duplicate pairs, excessive duration, and middle overlap", () => {
    const skipped = validTemplateV1Input();
    const skippedScenes = fixtureScenes(skipped);
    skippedScenes.splice(1, 0, { id: "middle", durationMs: 1000, layers: [] });
    expectCode(skipped, "transition_not_adjacent");

    const duplicate = validTemplateV1Input();
    fixtureTransitions(duplicate).push({ ...fixtureTransitions(duplicate)[0] });
    expectCode(duplicate, "duplicate_transition_pair");

    const long = validTemplateV1Input();
    const longTransition = fixtureTransitions(long)[0];
    if (longTransition !== undefined) {
      longTransition.durationMs = 2001;
    }
    expectCode(long, "transition_duration_invalid");

    const middleOverlap = validTemplateV1Input();
    const middleScenes = fixtureScenes(middleOverlap);
    middleScenes.splice(1, 0, { id: "middle", durationMs: 700, layers: [] });
    middleOverlap.transitions = [
      {
        fromSceneId: "intro",
        toSceneId: "middle",
        type: "fade",
        durationMs: 400,
        easing: "linear",
      },
      {
        fromSceneId: "middle",
        toSceneId: "outro",
        type: "fade",
        durationMs: 400,
        easing: "linear",
      },
    ];
    middleOverlap.durationVariants = [];
    expectCode(middleOverlap, "transition_duration_invalid");
  });

  it("rejects a base timeline above the canonical total-duration ceiling", () => {
    const template = validTemplateV1Input();
    for (const scene of fixtureScenes(template)) {
      scene.durationMs = 120000;
    }
    expectCode(template, "template_duration_exceeded");
  });
});

describe("aspect override semantics", () => {
  it("accepts existing text and non-text targets", () => {
    expect(validateTemplateV1(validTemplateV1Input()).valid).toBe(true);
  });

  it("rejects missing targets and text-only fields on non-text layers", () => {
    const missing = validTemplateV1Input();
    const aspects = missing.aspectVariants as Array<Record<string, unknown>>;
    const overrides = aspects[0]?.layerOverrides as Record<
      string,
      Record<string, unknown>
    >;
    overrides.missing = { visible: true };
    expectCode(missing, "aspect_layer_not_found");

    const incompatible = validTemplateV1Input();
    const incompatibleAspects = incompatible.aspectVariants as Array<
      Record<string, unknown>
    >;
    const incompatibleOverrides = incompatibleAspects[0]
      ?.layerOverrides as Record<string, Record<string, unknown>>;
    incompatibleOverrides.hero = { fontSize: 40 };
    expectCode(incompatible, "aspect_override_incompatible_layer");
  });

  it("enforces effective text sizing and shrink semantics", () => {
    const tooSmall = validTemplateV1Input();
    const aspects = tooSmall.aspectVariants as Array<Record<string, unknown>>;
    const overrides = aspects[0]?.layerOverrides as Record<
      string,
      Record<string, unknown>
    >;
    overrides.headline = { fontSize: 10 };
    expectCode(tooSmall, "aspect_override_incompatible_layer");

    const nonShrink = validTemplateV1Input();
    const headline = fixtureLayer(nonShrink, 0, "headline");
    headline.overflow = "clip";
    delete headline.minFontSize;
    const nonShrinkAspects = nonShrink.aspectVariants as Array<
      Record<string, unknown>
    >;
    const nonShrinkOverrides = nonShrinkAspects[0]?.layerOverrides as Record<
      string,
      Record<string, unknown>
    >;
    nonShrinkOverrides.headline = { minFontSize: 10 };
    expectCode(nonShrink, "aspect_override_incompatible_layer");
  });
});

describe("duration variant timing", () => {
  it("accepts complete shorter and longer variants without mutating timing", () => {
    const template = validTemplateV1Input();
    template.durationVariants = [
      { id: "shorter", sceneDurationsMs: { intro: 1800, outro: 1800 } },
      { id: "longer", sceneDurationsMs: { intro: 3000, outro: 3000 } },
    ];
    const before = JSON.stringify(template);
    expect(validateTemplateV1(template).valid).toBe(true);
    expect(JSON.stringify(template)).toBe(before);
  });

  it("rejects missing and extra scene keys", () => {
    const missing = validTemplateV1Input();
    fixtureVariants(missing)[0] = {
      id: "missing",
      sceneDurationsMs: { intro: 2000 },
    };
    expectCode(missing, "duration_variant_missing_scene");

    const extra = validTemplateV1Input();
    fixtureVariants(extra)[0] = {
      id: "extra",
      sceneDurationsMs: { intro: 2000, outro: 2000, unknown: 1000 },
    };
    expectCode(extra, "duration_variant_unknown_scene");
  });

  it("rejects transition and total-duration invalidation", () => {
    const transition = validTemplateV1Input();
    fixtureVariants(transition)[0] = {
      id: "too-short",
      sceneDurationsMs: { intro: 400, outro: 2000 },
    };
    expectCode(transition, "duration_variant_timing_invalid");

    const total = validTemplateV1Input();
    fixtureVariants(total)[0] = {
      id: "too-long",
      sceneDurationsMs: { intro: 120000, outro: 120000 },
    };
    expectCode(total, "duration_variant_timing_invalid");
  });

  it("rejects activeRange, keyframe, and textReveal invalidation", () => {
    const activeRange = validTemplateV1Input();
    fixtureLayer(activeRange, 0, "headline").activeRange = {
      startMs: 0,
      endMs: 1800,
    };
    fixtureVariants(activeRange)[0] = {
      id: "short",
      sceneDurationsMs: { intro: 1600, outro: 2000 },
    };
    expectCode(activeRange, "duration_variant_timing_invalid");

    const keyframe = validTemplateV1Input();
    fixtureVariants(keyframe)[0] = {
      id: "short",
      sceneDurationsMs: { intro: 1400, outro: 2000 },
    };
    expectCode(keyframe, "duration_variant_timing_invalid");

    const reveal = validTemplateV1Input();
    fixtureLayer(reveal, 0, "headline").textReveal = {
      type: "typewriter",
      startMs: 1800,
      charactersPerSecond: 20,
      cursor: { enabled: false },
    };
    fixtureVariants(reveal)[0] = {
      id: "short",
      sceneDurationsMs: { intro: 1600, outro: 2000 },
    };
    expectCode(reveal, "duration_variant_timing_invalid");
  });
});

describe("audio timing across base and variants", () => {
  it("accepts compatible base timing and no-end variant truncation", () => {
    const noEnd = validTemplateV1Input();
    const track = fixtureAudio(noEnd)[0];
    if (track !== undefined) {
      delete track.endMs;
    }
    fixtureVariants(noEnd)[0] = {
      id: "short",
      sceneDurationsMs: { intro: 1600, outro: 1600 },
    };
    expect(validateTemplateV1(noEnd).valid).toBe(true);
  });

  it("rejects base start, end, and fade timing", () => {
    for (const change of [
      { startMs: 3500, endMs: undefined },
      { endMs: 3501 },
      { startMs: 3000, endMs: 3400, fadeInMs: 401 },
    ]) {
      const template = validTemplateV1Input();
      Object.assign(fixtureAudio(template)[0] ?? {}, change);
      expectCode(template, "audio_timing_invalid");
    }
  });

  it("rejects explicit end and start invalidated by a shorter variant", () => {
    const explicitEnd = validTemplateV1Input();
    fixtureVariants(explicitEnd)[0] = {
      id: "short",
      sceneDurationsMs: { intro: 1000, outro: 1000 },
    };
    expectCode(explicitEnd, "audio_timing_invalid");

    const lateStart = validTemplateV1Input();
    Object.assign(fixtureAudio(lateStart)[0] ?? {}, {
      startMs: 1600,
      endMs: undefined,
      fadeInMs: 0,
      fadeOutMs: 0,
    });
    fixtureVariants(lateStart)[0] = {
      id: "short",
      sceneDurationsMs: { intro: 1000, outro: 1000 },
    };
    expectCode(lateStart, "audio_timing_invalid");
  });
});

import { parseTemplateV1 } from "@app-promo/template-schema";

import type { CompiledStaticTimelineV1 } from "../src/compilation/contracts.js";
import { compileStaticTimelineV1 } from "../src/compilation/timeline.js";
import { emptyRuntimeContext } from "./runtime-fixtures.js";
import { timelineTemplateInput } from "./timeline-fixtures.js";

function compile(input: Record<string, unknown>): CompiledStaticTimelineV1 {
  input.aspectVariants = [];
  input.durationVariants = [];
  const result = compileStaticTimelineV1(
    parseTemplateV1(input),
    emptyRuntimeContext(),
  );
  if (!result.ok) throw new Error("Per-time timeline fixture failed");
  return result.value;
}

export function oneSceneTimeline(): CompiledStaticTimelineV1 {
  const input = timelineTemplateInput();
  input.scenes = [{ id: "only-scene", durationMs: 1000, layers: [] }];
  input.transitions = [];
  return compile(input);
}

export function twoSceneTimeline(
  easing: "linear" | "easeIn" | "easeOut" | "easeInOut" = "linear",
): CompiledStaticTimelineV1 {
  const input = timelineTemplateInput();
  input.scenes = [
    { id: "z-from", durationMs: 1000, layers: [] },
    { id: "a-to", durationMs: 1000, layers: [] },
  ];
  input.transitions = [
    {
      fromSceneId: "z-from",
      toSceneId: "a-to",
      type: "fade",
      durationMs: 200,
      easing,
    },
  ];
  return compile(input);
}

export function threeSceneTimeline(): CompiledStaticTimelineV1 {
  return compile(timelineTemplateInput());
}

export function touchingTransitionTimeline(): CompiledStaticTimelineV1 {
  const input = timelineTemplateInput();
  input.scenes = [
    { id: "previous", durationMs: 1000, layers: [] },
    { id: "middle", durationMs: 400, layers: [] },
    { id: "next", durationMs: 1000, layers: [] },
  ];
  input.transitions = [
    {
      fromSceneId: "previous",
      toSceneId: "middle",
      type: "fade",
      durationMs: 200,
      easing: "linear",
    },
    {
      fromSceneId: "middle",
      toSceneId: "next",
      type: "slide",
      durationMs: 200,
      easing: "easeInOut",
    },
  ];
  return compile(input);
}

export function fullOverlapTimeline(): CompiledStaticTimelineV1 {
  const input = timelineTemplateInput();
  input.scenes = [
    { id: "first", durationMs: 1000, layers: [] },
    { id: "second", durationMs: 1000, layers: [] },
  ];
  input.transitions = [
    {
      fromSceneId: "first",
      toSceneId: "second",
      type: "wipe",
      durationMs: 1000,
      easing: "linear",
    },
  ];
  return compile(input);
}

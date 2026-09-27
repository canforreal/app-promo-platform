import { evaluateEasingV1 } from "../animation/easing.js";
import type {
  CompiledSceneTimingV1,
  CompiledStaticTimelineV1,
  CompiledTransitionTimingV1,
} from "../compilation/contracts.js";
import type { TemplateEngineResult } from "../errors.js";
import { runtimeError } from "../runtime/errors.js";
import type {
  ActiveSceneTimeV1,
  ResolvedTimelineAtTimeV1,
  ResolvedTimelineTransitionV1,
} from "./contracts.js";
import { validateTimelineTimeMsV1 } from "./validate-time.js";

function invariant(
  path: Array<string | number> | null,
  message: string,
): TemplateEngineResult<never> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", path, message)],
  };
}

function isSafeNonNegativeInteger(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

const TRANSITION_TYPES = new Set<string>([
  "fade",
  "slide",
  "wipe",
  "zoom",
  "blur",
  "push",
]);
const EASINGS = new Set<string>(["linear", "easeIn", "easeOut", "easeInOut"]);

interface ValidatedTimelineV1 {
  readonly sceneById: ReadonlyMap<string, CompiledSceneTimingV1>;
}

function validateCompiledTimelineV1(
  compiled: CompiledStaticTimelineV1,
): TemplateEngineResult<ValidatedTimelineV1> {
  if (compiled.sceneTimings.length === 0) {
    return invariant(["sceneTimings"], "Compiled timeline has no scenes");
  }

  const sceneById = new Map<string, CompiledSceneTimingV1>();
  for (const [index, scene] of compiled.sceneTimings.entries()) {
    if (
      scene.sceneIndex !== index ||
      sceneById.has(scene.sceneId) ||
      !isSafeNonNegativeInteger(scene.globalStartMs) ||
      !Number.isSafeInteger(scene.durationMs) ||
      scene.durationMs <= 0 ||
      !isSafeNonNegativeInteger(scene.globalEndMs) ||
      scene.globalEndMs !== scene.globalStartMs + scene.durationMs
    ) {
      return invariant(
        ["sceneTimings", index],
        "Compiled scene timing invariant failed",
      );
    }
    if (index === 0 && scene.globalStartMs !== 0) {
      return invariant(
        ["sceneTimings", index, "globalStartMs"],
        "First scene start invariant failed",
      );
    }
    sceneById.set(scene.sceneId, scene);
  }

  const transitionByFromSceneId = new Map<string, CompiledTransitionTimingV1>();
  for (const [index, transition] of compiled.transitionTimings.entries()) {
    const from = sceneById.get(transition.fromSceneId);
    const to = sceneById.get(transition.toSceneId);
    if (
      transition.transitionIndex !== index ||
      from === undefined ||
      to === undefined
    ) {
      return invariant(
        ["transitionTimings", index],
        "Compiled transition scene invariant failed",
      );
    }
    if (
      to.sceneIndex !== from.sceneIndex + 1 ||
      transitionByFromSceneId.has(from.sceneId)
    ) {
      return invariant(
        ["transitionTimings", index],
        "Compiled transition adjacency invariant failed",
      );
    }
    if (
      !isSafeNonNegativeInteger(transition.startMs) ||
      !isSafeNonNegativeInteger(transition.endMs) ||
      !Number.isSafeInteger(transition.durationMs) ||
      transition.durationMs <= 0 ||
      transition.endMs <= transition.startMs ||
      transition.endMs - transition.startMs !== transition.durationMs ||
      transition.startMs !== to.globalStartMs ||
      transition.endMs !== from.globalEndMs
    ) {
      return invariant(
        ["transitionTimings", index],
        "Compiled transition window invariant failed",
      );
    }
    if (
      !TRANSITION_TYPES.has(transition.type) ||
      !EASINGS.has(transition.easing)
    ) {
      return invariant(
        ["transitionTimings", index],
        "Compiled transition metadata invariant failed",
      );
    }
    transitionByFromSceneId.set(from.sceneId, transition);
  }

  for (
    let leftIndex = 0;
    leftIndex < compiled.transitionTimings.length;
    leftIndex += 1
  ) {
    const left = compiled.transitionTimings[leftIndex];
    if (left === undefined) continue;
    for (
      let rightIndex = leftIndex + 1;
      rightIndex < compiled.transitionTimings.length;
      rightIndex += 1
    ) {
      const right = compiled.transitionTimings[rightIndex];
      if (right === undefined) continue;
      if (left.startMs < right.endMs && right.startMs < left.endMs) {
        return invariant(
          ["transitionTimings", rightIndex],
          "Compiled transition windows overlap",
        );
      }
    }
  }

  for (let index = 1; index < compiled.sceneTimings.length; index += 1) {
    const previous = compiled.sceneTimings[index - 1];
    const current = compiled.sceneTimings[index];
    if (previous === undefined || current === undefined) {
      return invariant(["sceneTimings", index], "Scene order invariant failed");
    }
    const transition = transitionByFromSceneId.get(previous.sceneId);
    const expectedStart = previous.globalEndMs - (transition?.durationMs ?? 0);
    if (
      current.globalStartMs !== expectedStart ||
      (transition !== undefined && transition.toSceneId !== current.sceneId)
    ) {
      return invariant(
        ["sceneTimings", index, "globalStartMs"],
        "Compiled scene boundary invariant failed",
      );
    }
  }

  const finalScene = compiled.sceneTimings.at(-1);
  const durationSum = compiled.sceneTimings.reduce(
    (total, scene) => total + scene.durationMs,
    0,
  );
  const overlapSum = compiled.transitionTimings.reduce(
    (total, transition) => total + transition.durationMs,
    0,
  );
  if (
    finalScene === undefined ||
    !Number.isSafeInteger(durationSum) ||
    !Number.isSafeInteger(overlapSum) ||
    finalScene.globalEndMs !== compiled.totalDurationMs ||
    durationSum - overlapSum !== compiled.totalDurationMs
  ) {
    return invariant(null, "Compiled total duration mismatch");
  }

  return { ok: true, value: { sceneById } };
}

function activeScene(
  scene: CompiledSceneTimingV1,
  timeMs: number,
): ActiveSceneTimeV1 {
  return {
    sceneId: scene.sceneId,
    sceneIndex: scene.sceneIndex,
    globalStartMs: scene.globalStartMs,
    durationMs: scene.durationMs,
    localTimeMs: timeMs - scene.globalStartMs,
  };
}

function activeTransitionAtTime(
  transitions: readonly CompiledTransitionTimingV1[],
  timeMs: number,
): TemplateEngineResult<CompiledTransitionTimingV1 | null> {
  const active = transitions.filter(
    (transition) => transition.startMs <= timeMs && timeMs < transition.endMs,
  );
  if (active.length > 1) {
    return invariant(
      ["transitionTimings"],
      "Multiple transitions are active at the same time",
    );
  }
  return { ok: true, value: active[0] ?? null };
}

export function resolveTimelineAtTimeV1(
  compiled: CompiledStaticTimelineV1,
  timeMs: number,
): TemplateEngineResult<ResolvedTimelineAtTimeV1> {
  const validatedTime = validateTimelineTimeMsV1(
    timeMs,
    compiled.totalDurationMs,
  );
  if (!validatedTime.ok) return validatedTime;

  const validatedTimeline = validateCompiledTimelineV1(compiled);
  if (!validatedTimeline.ok) return validatedTimeline;

  const finalScene = compiled.sceneTimings.at(-1);
  if (finalScene === undefined) {
    return invariant(["sceneTimings"], "Final scene invariant failed");
  }
  if (timeMs === compiled.totalDurationMs) {
    return {
      ok: true,
      value: {
        timeMs,
        totalDurationMs: compiled.totalDurationMs,
        activeScenes: [
          {
            sceneId: finalScene.sceneId,
            sceneIndex: finalScene.sceneIndex,
            globalStartMs: finalScene.globalStartMs,
            durationMs: finalScene.durationMs,
            localTimeMs: finalScene.durationMs,
          },
        ],
        transition: null,
      },
    };
  }

  const activeTransition = activeTransitionAtTime(
    compiled.transitionTimings,
    timeMs,
  );
  if (!activeTransition.ok) return activeTransition;
  if (activeTransition.value !== null) {
    const timing = activeTransition.value;
    const from = validatedTimeline.value.sceneById.get(timing.fromSceneId);
    const to = validatedTimeline.value.sceneById.get(timing.toSceneId);
    if (from === undefined || to === undefined) {
      return invariant(
        ["transitionTimings", timing.transitionIndex],
        "Active transition scene invariant failed",
      );
    }
    const rawProgress = (timeMs - timing.startMs) / timing.durationMs;
    if (!Number.isFinite(rawProgress) || rawProgress < 0 || rawProgress >= 1) {
      return invariant(
        ["transitionTimings", timing.transitionIndex],
        "Active transition progress invariant failed",
      );
    }
    const easedProgress = evaluateEasingV1(timing.easing, rawProgress);
    if (!easedProgress.ok) return easedProgress;
    const transition: ResolvedTimelineTransitionV1 = {
      type: timing.type,
      fromSceneId: timing.fromSceneId,
      toSceneId: timing.toSceneId,
      rawProgress,
      easedProgress: easedProgress.value,
    };
    return {
      ok: true,
      value: {
        timeMs,
        totalDurationMs: compiled.totalDurationMs,
        activeScenes: [activeScene(from, timeMs), activeScene(to, timeMs)],
        transition,
      },
    };
  }

  const activeScenes = compiled.sceneTimings.filter(
    (scene) => scene.globalStartMs <= timeMs && timeMs < scene.globalEndMs,
  );
  if (activeScenes.length !== 1) {
    return invariant(
      ["sceneTimings"],
      "Non-transition active scene invariant failed",
    );
  }
  const scene = activeScenes[0];
  if (scene === undefined) {
    return invariant(["sceneTimings"], "Active scene invariant failed");
  }
  return {
    ok: true,
    value: {
      timeMs,
      totalDurationMs: compiled.totalDurationMs,
      activeScenes: [activeScene(scene, timeMs)],
      transition: null,
    },
  };
}

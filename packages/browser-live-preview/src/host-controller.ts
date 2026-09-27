import type {
  CompileTemplateV1Input,
  TemplateRuntimeContextV1,
} from "@app-promo/template-engine";

import { resolveBrowserContainSizeV1 } from "./canvas-foundation.js";
import type {
  BrowserLivePreviewCommandResultV1,
  BrowserLivePreviewDiagnosticV1,
} from "./controller.js";
import {
  createBrowserLivePreviewPlaybackControllerV1,
  type BrowserLivePreviewPlaybackControllerV1,
  type BrowserLivePreviewPlaybackSchedulerEnvironmentV1,
  type BrowserLivePreviewPlaybackSnapshotV1,
  type CreateBrowserLivePreviewPlaybackControllerInputV1,
} from "./playback-controller.js";

type TemplateV1 = CompileTemplateV1Input["template"];

export type BrowserLivePreviewQualityV1 = "auto" | "low" | "medium" | "high";

export type BrowserLivePreviewEffectiveQualityV1 = "low" | "medium" | "high";

export type BrowserLivePreviewReducedMotionPreferenceV1 =
  "reduce" | "no-preference";

export interface BrowserLivePreviewViewportV1 {
  readonly width: number;
  readonly height: number;
}

export interface BrowserLivePreviewPresentationV1 {
  readonly viewportWidth: number;
  readonly viewportHeight: number;
  readonly logicalWidth: number | null;
  readonly logicalHeight: number | null;
  readonly displayWidth: number;
  readonly displayHeight: number;
  readonly scale: number;
}

export interface BrowserLivePreviewReducedMotionQueryV1 {
  getPreference(): BrowserLivePreviewReducedMotionPreferenceV1;
  subscribe(
    listener: (preference: BrowserLivePreviewReducedMotionPreferenceV1) => void,
  ): () => void;
}

export interface BrowserLivePreviewHostEnvironmentV1 {
  getHardwareConcurrency(): number | undefined;
  createReducedMotionQuery(): BrowserLivePreviewReducedMotionQueryV1 | null;
}

export interface BrowserLivePreviewHostControllerInputV1 {
  readonly playback: CreateBrowserLivePreviewPlaybackControllerInputV1;
  readonly environment: BrowserLivePreviewHostEnvironmentV1;
  readonly initialViewport: BrowserLivePreviewViewportV1;
  readonly initialQuality?: BrowserLivePreviewQualityV1;
}

export interface BrowserLivePreviewHostSnapshotV1 {
  readonly selectedQuality: BrowserLivePreviewQualityV1;
  readonly effectiveQuality: BrowserLivePreviewEffectiveQualityV1;
  readonly reducedMotion: BrowserLivePreviewReducedMotionPreferenceV1;
  readonly presentation: BrowserLivePreviewPresentationV1;
  readonly playbackSnapshot: BrowserLivePreviewPlaybackSnapshotV1;
}

export interface BrowserLivePreviewHostControllerV1 {
  getSnapshot(): BrowserLivePreviewHostSnapshotV1;
  subscribe(listener: () => void): () => void;
  setDocument(
    template: TemplateV1,
    runtimeContext: TemplateRuntimeContextV1,
  ): BrowserLivePreviewCommandResultV1;
  setQuality(
    quality: BrowserLivePreviewQualityV1,
  ): BrowserLivePreviewCommandResultV1;
  setViewportSize(
    viewport: BrowserLivePreviewViewportV1,
  ): BrowserLivePreviewCommandResultV1;
  play(): BrowserLivePreviewCommandResultV1;
  pause(): BrowserLivePreviewCommandResultV1;
  replay(): BrowserLivePreviewCommandResultV1;
  seek(timeMs: number): BrowserLivePreviewCommandResultV1;
  dispose(): BrowserLivePreviewCommandResultV1;
}

export type BrowserLivePreviewHostCreateResultV1 =
  | {
      readonly ok: true;
      readonly controller: BrowserLivePreviewHostControllerV1;
    }
  | {
      readonly ok: false;
      readonly diagnostic: BrowserLivePreviewDiagnosticV1;
    };

const COMMAND_OK = Object.freeze({ ok: true as const });
const DISPOSED_RESULT: BrowserLivePreviewCommandResultV1 = Object.freeze({
  ok: false as const,
  diagnostic: Object.freeze({
    domain: "disposed" as const,
    code: "controller_disposed",
    path: null,
    message: "The Browser Live Preview controller is disposed.",
  }),
});
const REDUCED_MOTION_CAPABILITY_DIAGNOSTIC = Object.freeze({
  domain: "capability" as const,
  code: "reduced_motion_observation_unavailable",
  path: null,
  message: "Reduced-motion observation is unavailable.",
});

function invalidViewportDiagnostic(
  dimension: "width" | "height",
): BrowserLivePreviewDiagnosticV1 {
  return Object.freeze({
    domain: "controller_input" as const,
    code: "invalid_viewport",
    path: Object.freeze(["viewport", dimension]),
    message: `Preview viewport ${dimension} must be finite.`,
  });
}

function rejected(
  diagnostic: BrowserLivePreviewDiagnosticV1,
): BrowserLivePreviewCommandResultV1 {
  return Object.freeze({ ok: false as const, diagnostic });
}

function creationFailure(
  diagnostic: BrowserLivePreviewDiagnosticV1,
): BrowserLivePreviewHostCreateResultV1 {
  return Object.freeze({ ok: false as const, diagnostic });
}

function validateViewport(
  viewport: BrowserLivePreviewViewportV1,
): BrowserLivePreviewDiagnosticV1 | null {
  if (!Number.isFinite(viewport.width)) {
    return invalidViewportDiagnostic("width");
  }
  if (!Number.isFinite(viewport.height)) {
    return invalidViewportDiagnostic("height");
  }
  return null;
}

function resolveAutoQuality(
  environment: BrowserLivePreviewHostEnvironmentV1,
): BrowserLivePreviewEffectiveQualityV1 {
  let hardwareConcurrency: number | undefined;
  try {
    hardwareConcurrency = environment.getHardwareConcurrency();
  } catch {
    return "medium";
  }
  if (
    hardwareConcurrency === undefined ||
    !Number.isFinite(hardwareConcurrency) ||
    !Number.isInteger(hardwareConcurrency) ||
    hardwareConcurrency <= 0
  ) {
    return "medium";
  }
  if (hardwareConcurrency <= 4) return "low";
  if (hardwareConcurrency <= 7) return "medium";
  return "high";
}

function resolveEffectiveQuality(
  selectedQuality: BrowserLivePreviewQualityV1,
  environment: BrowserLivePreviewHostEnvironmentV1,
): BrowserLivePreviewEffectiveQualityV1 {
  return selectedQuality === "auto"
    ? resolveAutoQuality(environment)
    : selectedQuality;
}

interface CadenceSchedulerDecoratorV1 {
  readonly environment: BrowserLivePreviewPlaybackSchedulerEnvironmentV1;
  reset(): void;
  deactivate(): void;
}

function createCadenceSchedulerDecorator(
  source: BrowserLivePreviewPlaybackSchedulerEnvironmentV1,
  getEffectiveQuality: () => BrowserLivePreviewEffectiveQualityV1,
): CadenceSchedulerDecoratorV1 {
  let active = true;
  let nextLogicalHandle = 1;
  let nextArmToken = 1;
  let lastContinuousSampleTimestampMs: number | null = null;
  const pending = new Map<
    number,
    Readonly<{ nativeHandle: number; armToken: number }>
  >();

  const intervalFor = (
    quality: BrowserLivePreviewEffectiveQualityV1,
  ): number | null => {
    if (quality === "low") return 1000 / 15;
    if (quality === "medium") return 1000 / 30;
    return null;
  };

  const arm = (
    logicalHandle: number,
    callback: (timestampMs: number) => void,
  ): void => {
    const armToken = nextArmToken++;
    const nativeHandle = source.requestAnimationFrame((timestampMs) => {
      const current = pending.get(logicalHandle);
      if (!active || current === undefined || current.armToken !== armToken) {
        return;
      }

      const interval = intervalFor(getEffectiveQuality());
      const eligible =
        interval === null ||
        lastContinuousSampleTimestampMs === null ||
        timestampMs - lastContinuousSampleTimestampMs >= interval;
      if (!eligible) {
        arm(logicalHandle, callback);
        return;
      }

      pending.delete(logicalHandle);
      lastContinuousSampleTimestampMs = timestampMs;
      callback(timestampMs);
    });
    pending.set(logicalHandle, Object.freeze({ nativeHandle, armToken }));
  };

  const environment: BrowserLivePreviewPlaybackSchedulerEnvironmentV1 =
    Object.freeze({
      nowMonotonicMs: () => source.nowMonotonicMs(),
      requestAnimationFrame(callback: (timestampMs: number) => void) {
        const logicalHandle = nextLogicalHandle++;
        arm(logicalHandle, callback);
        return logicalHandle;
      },
      cancelAnimationFrame(logicalHandle: number) {
        const current = pending.get(logicalHandle);
        if (current !== undefined) {
          pending.delete(logicalHandle);
          source.cancelAnimationFrame(current.nativeHandle);
        }
        lastContinuousSampleTimestampMs = null;
      },
      getVisibilityState: () => source.getVisibilityState(),
      subscribeVisibilityChange: (
        listener: Parameters<
          BrowserLivePreviewPlaybackSchedulerEnvironmentV1["subscribeVisibilityChange"]
        >[0],
      ) => source.subscribeVisibilityChange(listener),
    });

  return {
    environment,
    reset() {
      lastContinuousSampleTimestampMs = null;
    },
    deactivate() {
      active = false;
      lastContinuousSampleTimestampMs = null;
    },
  };
}

function freezePresentation(
  viewport: BrowserLivePreviewViewportV1,
  playbackSnapshot: BrowserLivePreviewPlaybackSnapshotV1,
): BrowserLivePreviewPresentationV1 {
  const receipt = playbackSnapshot.renderSnapshot.lastRenderedFrame?.receipt;
  if (receipt === undefined) {
    return Object.freeze({
      viewportWidth: viewport.width,
      viewportHeight: viewport.height,
      logicalWidth: null,
      logicalHeight: null,
      displayWidth: 0,
      displayHeight: 0,
      scale: 0,
    });
  }

  const contain = resolveBrowserContainSizeV1(
    receipt.width,
    receipt.height,
    viewport.width,
    viewport.height,
  );
  const display = contain.ok
    ? contain.value
    : { displayWidth: 0, displayHeight: 0, scale: 0 };
  return Object.freeze({
    viewportWidth: viewport.width,
    viewportHeight: viewport.height,
    logicalWidth: receipt.width,
    logicalHeight: receipt.height,
    displayWidth: display.displayWidth,
    displayHeight: display.displayHeight,
    scale: display.scale,
  });
}

function samePresentation(
  left: BrowserLivePreviewPresentationV1,
  right: BrowserLivePreviewPresentationV1,
): boolean {
  return (
    left.viewportWidth === right.viewportWidth &&
    left.viewportHeight === right.viewportHeight &&
    left.logicalWidth === right.logicalWidth &&
    left.logicalHeight === right.logicalHeight &&
    left.displayWidth === right.displayWidth &&
    left.displayHeight === right.displayHeight &&
    left.scale === right.scale
  );
}

function freezeHostSnapshot(
  selectedQuality: BrowserLivePreviewQualityV1,
  effectiveQuality: BrowserLivePreviewEffectiveQualityV1,
  reducedMotion: BrowserLivePreviewReducedMotionPreferenceV1,
  presentation: BrowserLivePreviewPresentationV1,
  playbackSnapshot: BrowserLivePreviewPlaybackSnapshotV1,
): BrowserLivePreviewHostSnapshotV1 {
  return Object.freeze({
    selectedQuality,
    effectiveQuality,
    reducedMotion,
    presentation,
    playbackSnapshot,
  });
}

export function createBrowserLivePreviewHostControllerV1(
  input: BrowserLivePreviewHostControllerInputV1,
): BrowserLivePreviewHostCreateResultV1 {
  const viewportDiagnostic = validateViewport(input.initialViewport);
  if (viewportDiagnostic !== null) {
    return creationFailure(viewportDiagnostic);
  }

  let reducedMotionQuery: BrowserLivePreviewReducedMotionQueryV1;
  let unsubscribeReducedMotion: () => void = () => undefined;
  let reducedMotion: BrowserLivePreviewReducedMotionPreferenceV1;
  let handleReducedMotion:
    ((preference: BrowserLivePreviewReducedMotionPreferenceV1) => void) | null =
    null;
  try {
    const candidate = input.environment.createReducedMotionQuery();
    if (
      candidate === null ||
      typeof candidate.getPreference !== "function" ||
      typeof candidate.subscribe !== "function"
    ) {
      return creationFailure(REDUCED_MOTION_CAPABILITY_DIAGNOSTIC);
    }
    reducedMotionQuery = candidate;
    const cleanup = reducedMotionQuery.subscribe((preference) => {
      handleReducedMotion?.(preference);
    });
    if (typeof cleanup !== "function") {
      return creationFailure(REDUCED_MOTION_CAPABILITY_DIAGNOSTIC);
    }
    unsubscribeReducedMotion = cleanup;
    reducedMotion = reducedMotionQuery.getPreference();
    if (reducedMotion !== "reduce" && reducedMotion !== "no-preference") {
      unsubscribeReducedMotion();
      return creationFailure(REDUCED_MOTION_CAPABILITY_DIAGNOSTIC);
    }
  } catch {
    try {
      unsubscribeReducedMotion();
    } catch {
      // Capability failure remains the primary safe result.
    }
    return creationFailure(REDUCED_MOTION_CAPABILITY_DIAGNOSTIC);
  }

  let selectedQuality = input.initialQuality ?? "auto";
  let effectiveQuality = resolveEffectiveQuality(
    selectedQuality,
    input.environment,
  );
  let viewport = Object.freeze({
    width: input.initialViewport.width,
    height: input.initialViewport.height,
  });
  const cadence = createCadenceSchedulerDecorator(
    input.playback.schedulerEnvironment,
    () => effectiveQuality,
  );

  let playbackController: BrowserLivePreviewPlaybackControllerV1;
  try {
    playbackController = createBrowserLivePreviewPlaybackControllerV1({
      ...input.playback,
      schedulerEnvironment: cadence.environment,
    });
  } catch (error: unknown) {
    cadence.deactivate();
    try {
      unsubscribeReducedMotion();
    } catch {
      // Preserve the completed lower-layer failure as the primary error.
    }
    throw error;
  }

  let disposed = false;
  let unsubscribePlayback: () => void = () => undefined;
  const listeners = new Set<() => void>();
  const notificationQueue: Array<readonly (() => void)[]> = [];
  let notifying = false;
  let snapshot!: BrowserLivePreviewHostSnapshotV1;

  const notify = (): void => {
    notificationQueue.push(Array.from(listeners));
    if (notifying) return;
    notifying = true;
    try {
      let batch = notificationQueue.shift();
      while (batch !== undefined) {
        for (const listener of batch) {
          try {
            listener();
          } catch {
            // Consumer failures cannot corrupt host state or stop the batch.
          }
        }
        batch = notificationQueue.shift();
      }
    } finally {
      notifying = false;
    }
  };

  const compose = (
    playbackSnapshot = playbackController.getSnapshot(),
  ): boolean => {
    const candidatePresentation = freezePresentation(
      viewport,
      playbackSnapshot,
    );
    const presentation = samePresentation(
      snapshot.presentation,
      candidatePresentation,
    )
      ? snapshot.presentation
      : candidatePresentation;
    if (
      snapshot.selectedQuality === selectedQuality &&
      snapshot.effectiveQuality === effectiveQuality &&
      snapshot.reducedMotion === reducedMotion &&
      snapshot.presentation === presentation &&
      snapshot.playbackSnapshot === playbackSnapshot
    ) {
      return false;
    }
    snapshot = freezeHostSnapshot(
      selectedQuality,
      effectiveQuality,
      reducedMotion,
      presentation,
      playbackSnapshot,
    );
    notify();
    return true;
  };

  const finalizeDisposal = (): void => {
    if (disposed) return;
    disposed = true;
    cadence.deactivate();
    try {
      unsubscribeReducedMotion();
    } catch {
      // Disposal remains terminal even if a host listener misbehaves.
    }
    unsubscribeReducedMotion = () => undefined;
    try {
      unsubscribePlayback();
    } catch {
      // Disposal continues to the owned controller.
    }
    unsubscribePlayback = () => undefined;
    playbackController.dispose();
    compose(playbackController.getSnapshot());
    listeners.clear();
  };

  unsubscribePlayback = playbackController.subscribe(() => {
    if (disposed) return;
    const playbackSnapshot = playbackController.getSnapshot();
    if (playbackSnapshot.renderSnapshot.status === "disposed") {
      finalizeDisposal();
      return;
    }
    if (playbackSnapshot.playbackState === "ended") cadence.reset();
    compose(playbackSnapshot);
  });

  const initialPlaybackSnapshot = playbackController.getSnapshot();
  snapshot = freezeHostSnapshot(
    selectedQuality,
    effectiveQuality,
    reducedMotion,
    freezePresentation(viewport, initialPlaybackSnapshot),
    initialPlaybackSnapshot,
  );

  handleReducedMotion = (preference) => {
    if (disposed || preference === reducedMotion) return;
    if (preference !== "reduce" && preference !== "no-preference") return;
    reducedMotion = preference;
    if (
      preference === "reduce" &&
      playbackController.getSnapshot().playbackState === "playing"
    ) {
      const result = playbackController.pause();
      if (!result.ok && result.diagnostic.domain === "disposed") {
        finalizeDisposal();
        return;
      }
      if (!result.ok) {
        compose();
        throw new Error("Task 6 rejected the reduced-motion pause invariant.");
      }
    }
    compose();
  };

  const controller: BrowserLivePreviewHostControllerV1 = Object.freeze({
    getSnapshot() {
      return snapshot;
    },

    subscribe(listener: () => void) {
      if (disposed) return () => undefined;
      listeners.add(listener);
      let subscribed = true;
      return () => {
        if (!subscribed) return;
        subscribed = false;
        listeners.delete(listener);
      };
    },

    setDocument(
      template: TemplateV1,
      runtimeContext: TemplateRuntimeContextV1,
    ) {
      if (disposed) return DISPOSED_RESULT;
      return playbackController.setDocument(template, runtimeContext);
    },

    setQuality(quality: BrowserLivePreviewQualityV1) {
      if (disposed) return DISPOSED_RESULT;
      const nextEffective = resolveEffectiveQuality(quality, input.environment);
      if (selectedQuality === quality && effectiveQuality === nextEffective) {
        return COMMAND_OK;
      }
      selectedQuality = quality;
      effectiveQuality = nextEffective;
      cadence.reset();
      compose();
      return COMMAND_OK;
    },

    setViewportSize(nextViewport: BrowserLivePreviewViewportV1) {
      if (disposed) return DISPOSED_RESULT;
      const diagnostic = validateViewport(nextViewport);
      if (diagnostic !== null) return rejected(diagnostic);
      if (
        viewport.width === nextViewport.width &&
        viewport.height === nextViewport.height
      ) {
        return COMMAND_OK;
      }
      viewport = Object.freeze({
        width: nextViewport.width,
        height: nextViewport.height,
      });
      compose();
      return COMMAND_OK;
    },

    play() {
      if (disposed) return DISPOSED_RESULT;
      return playbackController.play();
    },

    pause() {
      if (disposed) return DISPOSED_RESULT;
      return playbackController.pause();
    },

    replay() {
      if (disposed) return DISPOSED_RESULT;
      return playbackController.replay();
    },

    seek(timeMs: number) {
      if (disposed) return DISPOSED_RESULT;
      return playbackController.seek(timeMs);
    },

    dispose() {
      if (disposed) return COMMAND_OK;
      finalizeDisposal();
      return COMMAND_OK;
    },
  });

  return Object.freeze({ ok: true as const, controller });
}

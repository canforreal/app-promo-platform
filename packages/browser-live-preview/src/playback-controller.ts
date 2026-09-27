import type {
  CompileTemplateV1Input,
  TemplateRuntimeContextV1,
} from "@app-promo/template-engine";

import {
  createBrowserLivePreviewControllerV1,
  type BrowserLivePreviewCommandResultV1,
  type BrowserLivePreviewControllerV1,
  type BrowserLivePreviewRenderSnapshotV1,
  type CreateBrowserLivePreviewControllerInputV1,
} from "./controller.js";

type TemplateV1 = CompileTemplateV1Input["template"];

export type BrowserLivePreviewPlaybackStateV1 = "paused" | "playing" | "ended";

export type BrowserLivePreviewVisibilityStateV1 = "visible" | "hidden";

export interface BrowserLivePreviewPlaybackSnapshotV1 {
  readonly playbackState: BrowserLivePreviewPlaybackStateV1;
  readonly visibilityState: BrowserLivePreviewVisibilityStateV1;
  readonly renderSnapshot: BrowserLivePreviewRenderSnapshotV1;
}

export interface BrowserLivePreviewPlaybackSchedulerEnvironmentV1 {
  nowMonotonicMs(): number;
  requestAnimationFrame(callback: (timestampMs: number) => void): number;
  cancelAnimationFrame(handle: number): void;
  getVisibilityState(): BrowserLivePreviewVisibilityStateV1;
  subscribeVisibilityChange(
    listener: (
      change: Readonly<{
        visibilityState: BrowserLivePreviewVisibilityStateV1;
        timestampMs: number;
      }>,
    ) => void,
  ): () => void;
}

export interface BrowserLivePreviewPlaybackControllerV1 {
  getSnapshot(): BrowserLivePreviewPlaybackSnapshotV1;
  subscribe(listener: () => void): () => void;
  setDocument(
    template: TemplateV1,
    runtimeContext: TemplateRuntimeContextV1,
  ): BrowserLivePreviewCommandResultV1;
  play(): BrowserLivePreviewCommandResultV1;
  pause(): BrowserLivePreviewCommandResultV1;
  replay(): BrowserLivePreviewCommandResultV1;
  seek(timeMs: number): BrowserLivePreviewCommandResultV1;
  dispose(): BrowserLivePreviewCommandResultV1;
}

export type CreateBrowserLivePreviewPlaybackControllerInputV1 = Readonly<
  CreateBrowserLivePreviewControllerInputV1 & {
    readonly schedulerEnvironment: BrowserLivePreviewPlaybackSchedulerEnvironmentV1;
  }
>;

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

function freezeSnapshot(
  playbackState: BrowserLivePreviewPlaybackStateV1,
  visibilityState: BrowserLivePreviewVisibilityStateV1,
  renderSnapshot: BrowserLivePreviewRenderSnapshotV1,
): BrowserLivePreviewPlaybackSnapshotV1 {
  return Object.freeze({ playbackState, visibilityState, renderSnapshot });
}

function isDisposedResult(result: BrowserLivePreviewCommandResultV1): boolean {
  return !result.ok && result.diagnostic.domain === "disposed";
}

export function createBrowserLivePreviewPlaybackControllerV1(
  input: CreateBrowserLivePreviewPlaybackControllerInputV1,
): BrowserLivePreviewPlaybackControllerV1 {
  const scheduler = input.schedulerEnvironment;
  let renderController: BrowserLivePreviewControllerV1 | null =
    createBrowserLivePreviewControllerV1(input);
  let playbackState: BrowserLivePreviewPlaybackStateV1 = "paused";
  let visibilityState = scheduler.getVisibilityState();
  let disposed = false;
  let commandEpoch = 0;
  let schedulerGeneration = 0;
  let rafHandle: number | null = null;
  let anchorLogicalTimeMs: number | null = null;
  let anchorMonotonicMs: number | null = null;
  let hiddenExplicitIntentTimestampMs: number | null = null;
  let replacementPending = false;
  let replacementContinuesPlaying = false;
  const listeners = new Set<() => void>();
  const notificationQueue: Array<readonly (() => void)[]> = [];
  let notifying = false;

  let snapshot = freezeSnapshot(
    playbackState,
    visibilityState,
    renderController.getSnapshot(),
  );

  const publish = (): void => {
    const currentRenderSnapshot =
      renderController?.getSnapshot() ?? snapshot.renderSnapshot;
    if (
      snapshot.playbackState === playbackState &&
      snapshot.visibilityState === visibilityState &&
      snapshot.renderSnapshot === currentRenderSnapshot
    ) {
      return;
    }
    snapshot = freezeSnapshot(
      playbackState,
      visibilityState,
      currentRenderSnapshot,
    );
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
            // Consumer failures cannot corrupt playback state or stop the batch.
          }
        }
        batch = notificationQueue.shift();
      }
    } finally {
      notifying = false;
    }
  };

  const cancelRaf = (): void => {
    if (rafHandle === null) return;
    scheduler.cancelAnimationFrame(rafHandle);
    rafHandle = null;
  };

  const invalidateAnchor = (): void => {
    schedulerGeneration += 1;
    cancelRaf();
    anchorLogicalTimeMs = null;
    anchorMonotonicMs = null;
  };

  const endpoint = (): number | null =>
    renderController?.getSnapshot().totalDurationMs ?? null;

  const isAtEndpoint = (timeMs: number): boolean => {
    const durationMs = endpoint();
    return durationMs !== null && timeMs >= durationMs;
  };

  const normalizeToEndpoint = (timeMs: number): number => {
    const durationMs = endpoint();
    return durationMs === null ? timeMs : Math.min(timeMs, durationMs);
  };

  const currentAnchoredTime = (sampleTimestampMs: number): number => {
    if (anchorLogicalTimeMs === null || anchorMonotonicMs === null) {
      return snapshot.renderSnapshot.intendedTimeMs;
    }
    return normalizeToEndpoint(
      anchorLogicalTimeMs + Math.max(0, sampleTimestampMs - anchorMonotonicMs),
    );
  };

  const scheduleRaf = (): void => {
    if (
      disposed ||
      rafHandle !== null ||
      playbackState !== "playing" ||
      visibilityState !== "visible" ||
      anchorLogicalTimeMs === null ||
      anchorMonotonicMs === null
    ) {
      return;
    }
    const generation = schedulerGeneration;
    rafHandle = scheduler.requestAnimationFrame((timestampMs) => {
      if (
        disposed ||
        generation !== schedulerGeneration ||
        playbackState !== "playing" ||
        visibilityState !== "visible" ||
        anchorLogicalTimeMs === null ||
        anchorMonotonicMs === null
      ) {
        return;
      }
      rafHandle = null;
      const controller = renderController;
      if (controller === null) return;
      const candidateTimeMs = currentAnchoredTime(timestampMs);
      const durationMs = endpoint();
      const reachesEndpoint =
        durationMs !== null && candidateTimeMs >= durationMs;
      const operationEpoch = commandEpoch;
      const result = controller.requestRenderAtTime(candidateTimeMs);
      if (isDisposedResult(result)) {
        finalizeDisposal(false);
        return;
      }
      if (!result.ok || operationEpoch !== commandEpoch || disposed) return;
      if (reachesEndpoint) {
        commandEpoch += 1;
        playbackState = "ended";
        replacementContinuesPlaying = false;
        invalidateAnchor();
        publish();
        return;
      }
      scheduleRaf();
    });
  };

  const createVisibleAnchor = (
    logicalTimeMs: number,
    timestampMs: number,
  ): void => {
    invalidateAnchor();
    anchorLogicalTimeMs = logicalTimeMs;
    anchorMonotonicMs = timestampMs;
    hiddenExplicitIntentTimestampMs = null;
    scheduleRaf();
  };

  const recordHiddenIntent = (timestampMs: number): void => {
    hiddenExplicitIntentTimestampMs = timestampMs;
    invalidateAnchor();
  };

  const settleAcceptedPlayingIntent = (logicalTimeMs: number): void => {
    playbackState = "playing";
    replacementContinuesPlaying = true;
    const durationMs = endpoint();
    if (visibilityState === "hidden") {
      recordHiddenIntent(scheduler.nowMonotonicMs());
      return;
    }
    if (durationMs === null || logicalTimeMs >= durationMs) {
      invalidateAnchor();
      if (durationMs !== null && logicalTimeMs >= durationMs) {
        playbackState = "ended";
        replacementContinuesPlaying = false;
      }
      return;
    }
    createVisibleAnchor(logicalTimeMs, scheduler.nowMonotonicMs());
  };

  const reactToRenderSnapshot = (): void => {
    const renderSnapshot = renderController?.getSnapshot();
    if (renderSnapshot === undefined) return;
    if (renderSnapshot.status === "disposed") {
      finalizeDisposal(false);
      return;
    }
    if (renderSnapshot.status === "error") {
      if (replacementPending) {
        replacementPending = false;
        replacementContinuesPlaying = false;
        playbackState = "paused";
        invalidateAnchor();
      } else if (playbackState === "playing") {
        playbackState = "paused";
        replacementContinuesPlaying = false;
        invalidateAnchor();
      }
      publish();
      return;
    }
    if (renderSnapshot.status === "ready") {
      const durationMs = renderSnapshot.totalDurationMs;
      if (replacementPending) {
        replacementPending = false;
        const atEndpoint =
          durationMs !== null && renderSnapshot.intendedTimeMs >= durationMs;
        if (replacementContinuesPlaying && !atEndpoint) {
          playbackState = "playing";
          if (visibilityState === "visible" && durationMs !== null) {
            createVisibleAnchor(
              renderSnapshot.intendedTimeMs,
              scheduler.nowMonotonicMs(),
            );
          } else {
            invalidateAnchor();
          }
        } else {
          playbackState = atEndpoint ? "ended" : "paused";
          replacementContinuesPlaying = false;
          invalidateAnchor();
        }
      } else if (playbackState === "playing") {
        if (
          durationMs !== null &&
          renderSnapshot.intendedTimeMs >= durationMs
        ) {
          playbackState = "ended";
          replacementContinuesPlaying = false;
          invalidateAnchor();
        } else if (
          visibilityState === "visible" &&
          durationMs !== null &&
          anchorLogicalTimeMs === null
        ) {
          createVisibleAnchor(
            renderSnapshot.intendedTimeMs,
            scheduler.nowMonotonicMs(),
          );
        }
      }
    }
    publish();
  };

  let unsubscribeRender = renderController.subscribe(reactToRenderSnapshot);

  const handleVisibility = (
    change: Readonly<{
      visibilityState: BrowserLivePreviewVisibilityStateV1;
      timestampMs: number;
    }>,
  ): void => {
    if (disposed || change.visibilityState === visibilityState) return;
    if (change.visibilityState === "hidden") {
      const wasAnchoredPlaying =
        playbackState === "playing" &&
        anchorLogicalTimeMs !== null &&
        anchorMonotonicMs !== null;
      const capturedTimeMs = wasAnchoredPlaying
        ? currentAnchoredTime(change.timestampMs)
        : null;
      visibilityState = "hidden";
      if (wasAnchoredPlaying && capturedTimeMs !== null) {
        const operationEpoch = commandEpoch;
        invalidateAnchor();
        if (isAtEndpoint(capturedTimeMs)) {
          playbackState = "ended";
          replacementContinuesPlaying = false;
        }
        publish();
        if (operationEpoch !== commandEpoch || disposed) return;
        const result = renderController?.requestRenderAtTime(capturedTimeMs);
        if (result !== undefined && isDisposedResult(result)) {
          finalizeDisposal(false);
        }
        return;
      }
      publish();
      return;
    }

    visibilityState = "visible";
    if (playbackState === "playing") {
      const renderSnapshot = renderController?.getSnapshot();
      const durationMs = renderSnapshot?.totalDurationMs ?? null;
      if (
        renderSnapshot !== undefined &&
        renderSnapshot.status !== "error" &&
        renderSnapshot.status !== "disposed" &&
        durationMs !== null &&
        renderSnapshot.intendedTimeMs < durationMs
      ) {
        createVisibleAnchor(
          renderSnapshot.intendedTimeMs,
          Math.max(
            change.timestampMs,
            hiddenExplicitIntentTimestampMs ?? change.timestampMs,
          ),
        );
      } else if (
        durationMs !== null &&
        renderSnapshot !== undefined &&
        renderSnapshot.intendedTimeMs >= durationMs
      ) {
        playbackState = "ended";
        replacementContinuesPlaying = false;
        invalidateAnchor();
      } else {
        invalidateAnchor();
      }
    }
    publish();
  };

  let unsubscribeVisibility =
    scheduler.subscribeVisibilityChange(handleVisibility);

  const beginAcceptedMutation = (): void => {
    commandEpoch += 1;
  };

  const afterAcceptedRenderIntent = (
    operationEpoch: number,
    apply: () => void,
  ): BrowserLivePreviewCommandResultV1 => {
    if (operationEpoch !== commandEpoch || disposed) return COMMAND_OK;
    beginAcceptedMutation();
    apply();
    publish();
    return COMMAND_OK;
  };

  function finalizeDisposal(disposeRenderController: boolean): void {
    if (disposed) return;
    disposed = true;
    commandEpoch += 1;
    replacementPending = false;
    replacementContinuesPlaying = false;
    invalidateAnchor();
    hiddenExplicitIntentTimestampMs = null;
    unsubscribeVisibility();
    unsubscribeVisibility = () => undefined;
    unsubscribeRender();
    unsubscribeRender = () => undefined;
    const controller = renderController;
    if (disposeRenderController) controller?.dispose();
    const terminalRenderSnapshot = controller?.getSnapshot();
    renderController = null;
    if (playbackState === "playing") playbackState = "paused";
    if (terminalRenderSnapshot !== undefined) {
      snapshot = freezeSnapshot(
        playbackState,
        visibilityState,
        terminalRenderSnapshot,
      );
      notificationQueue.push(Array.from(listeners));
      if (!notifying) {
        notifying = true;
        try {
          let batch = notificationQueue.shift();
          while (batch !== undefined) {
            for (const listener of batch) {
              try {
                listener();
              } catch {
                // Disposal still reaches every listener in the captured batch.
              }
            }
            batch = notificationQueue.shift();
          }
        } finally {
          notifying = false;
        }
      }
    }
    listeners.clear();
    notificationQueue.length = 0;
  }

  return {
    getSnapshot() {
      return snapshot;
    },

    subscribe(listener) {
      if (disposed) return () => undefined;
      listeners.add(listener);
      let subscribed = true;
      return () => {
        if (!subscribed) return;
        subscribed = false;
        listeners.delete(listener);
      };
    },

    setDocument(template, runtimeContext) {
      if (disposed || renderController === null) return DISPOSED_RESULT;
      const controller = renderController;
      const wasPlaying = playbackState === "playing";
      const wasVisibleAnchored =
        wasPlaying &&
        visibilityState === "visible" &&
        anchorLogicalTimeMs !== null &&
        anchorMonotonicMs !== null;
      const operationEpoch = commandEpoch;
      let capturedTimeMs: number | null = null;
      let captureTimestampMs: number | null = null;

      if (wasVisibleAnchored) {
        captureTimestampMs = scheduler.nowMonotonicMs();
        capturedTimeMs = currentAnchoredTime(captureTimestampMs);
        const synchronization = controller.requestRenderAtTime(capturedTimeMs);
        if (!synchronization.ok) return synchronization;
        if (operationEpoch !== commandEpoch || disposed) return COMMAND_OK;
      }

      const previousReplacementPending = replacementPending;
      const previousContinuation = replacementContinuesPlaying;
      replacementPending = true;
      replacementContinuesPlaying =
        wasPlaying &&
        (capturedTimeMs === null || !isAtEndpoint(capturedTimeMs));
      const replacement = controller.setDocument(template, runtimeContext);
      if (!replacement.ok) {
        replacementPending = previousReplacementPending;
        replacementContinuesPlaying = previousContinuation;
        if (capturedTimeMs !== null && captureTimestampMs !== null) {
          beginAcceptedMutation();
          if (isAtEndpoint(capturedTimeMs)) {
            playbackState = "ended";
            replacementContinuesPlaying = false;
            invalidateAnchor();
          } else {
            playbackState = "playing";
            createVisibleAnchor(capturedTimeMs, captureTimestampMs);
          }
          publish();
        }
        return replacement;
      }
      if (operationEpoch !== commandEpoch || disposed) return COMMAND_OK;
      beginAcceptedMutation();
      invalidateAnchor();
      if (capturedTimeMs !== null && isAtEndpoint(capturedTimeMs)) {
        playbackState = "ended";
        replacementContinuesPlaying = false;
      }
      publish();
      return COMMAND_OK;
    },

    play() {
      if (disposed || renderController === null) return DISPOSED_RESULT;
      if (playbackState === "playing") return COMMAND_OK;
      const controller = renderController;
      const renderSnapshot = controller.getSnapshot();
      const durationMs = renderSnapshot.totalDurationMs;
      const mustReplay =
        playbackState === "ended" ||
        (durationMs !== null && renderSnapshot.intendedTimeMs >= durationMs);
      const mustRecover = renderSnapshot.status === "error";
      if (mustReplay || mustRecover) {
        const operationEpoch = commandEpoch;
        const logicalTimeMs = mustReplay ? 0 : renderSnapshot.intendedTimeMs;
        const result = controller.requestRenderAtTime(logicalTimeMs);
        if (!result.ok) return result;
        return afterAcceptedRenderIntent(operationEpoch, () => {
          settleAcceptedPlayingIntent(logicalTimeMs);
        });
      }
      beginAcceptedMutation();
      playbackState = "playing";
      replacementContinuesPlaying = replacementPending;
      if (visibilityState === "hidden") {
        recordHiddenIntent(scheduler.nowMonotonicMs());
      } else if (durationMs !== null) {
        createVisibleAnchor(
          renderSnapshot.intendedTimeMs,
          scheduler.nowMonotonicMs(),
        );
      } else {
        invalidateAnchor();
      }
      publish();
      return COMMAND_OK;
    },

    pause() {
      if (disposed || renderController === null) return DISPOSED_RESULT;
      if (playbackState !== "playing") return COMMAND_OK;
      if (
        visibilityState === "hidden" ||
        anchorLogicalTimeMs === null ||
        anchorMonotonicMs === null
      ) {
        beginAcceptedMutation();
        const intendedTimeMs = renderController.getSnapshot().intendedTimeMs;
        playbackState = isAtEndpoint(intendedTimeMs) ? "ended" : "paused";
        replacementContinuesPlaying = false;
        invalidateAnchor();
        publish();
        return COMMAND_OK;
      }
      const operationEpoch = commandEpoch;
      const capturedTimeMs = currentAnchoredTime(scheduler.nowMonotonicMs());
      const result = renderController.requestRenderAtTime(capturedTimeMs);
      if (!result.ok) return result;
      return afterAcceptedRenderIntent(operationEpoch, () => {
        playbackState = isAtEndpoint(capturedTimeMs) ? "ended" : "paused";
        replacementContinuesPlaying = false;
        invalidateAnchor();
      });
    },

    replay() {
      if (disposed || renderController === null) return DISPOSED_RESULT;
      const operationEpoch = commandEpoch;
      const result = renderController.requestRenderAtTime(0);
      if (!result.ok) return result;
      return afterAcceptedRenderIntent(operationEpoch, () => {
        settleAcceptedPlayingIntent(0);
      });
    },

    seek(timeMs) {
      if (disposed || renderController === null) return DISPOSED_RESULT;
      const controller = renderController;
      const operationEpoch = commandEpoch;
      const wasPlaying = playbackState === "playing";
      const result = controller.requestRenderAtTime(timeMs);
      if (!result.ok) return result;
      return afterAcceptedRenderIntent(operationEpoch, () => {
        if (isAtEndpoint(timeMs)) {
          playbackState = "ended";
          replacementContinuesPlaying = false;
          invalidateAnchor();
          return;
        }
        if (!wasPlaying) {
          playbackState = "paused";
          replacementContinuesPlaying = false;
          invalidateAnchor();
          if (visibilityState === "hidden") {
            hiddenExplicitIntentTimestampMs = scheduler.nowMonotonicMs();
          }
          return;
        }
        settleAcceptedPlayingIntent(timeMs);
      });
    },

    dispose() {
      if (disposed) return COMMAND_OK;
      finalizeDisposal(true);
      return COMMAND_OK;
    },
  };
}

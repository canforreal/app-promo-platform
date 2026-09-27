import type {
  BrowserLivePreviewCommandResultV1,
  BrowserLivePreviewControllerV1,
  BrowserLivePreviewRenderSnapshotV1,
  CreateBrowserLivePreviewControllerInputV1,
} from "../src/controller.js";
import { beforeEach, describe, expect, it, vi } from "vitest";

const task5 = vi.hoisted(() => ({
  controller: null as BrowserLivePreviewControllerV1 | null,
  factoryCalls: [] as CreateBrowserLivePreviewControllerInputV1[],
}));

vi.mock("../src/controller.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/controller.js")>();
  return {
    ...actual,
    createBrowserLivePreviewControllerV1: (
      input: CreateBrowserLivePreviewControllerInputV1,
    ) => {
      task5.factoryCalls.push(input);
      if (task5.controller === null) throw new Error("Task 5 fake missing");
      return task5.controller;
    },
  };
});

import {
  createBrowserLivePreviewPlaybackControllerV1,
  type BrowserLivePreviewPlaybackSchedulerEnvironmentV1,
  type BrowserLivePreviewPlaybackStateV1,
  type BrowserLivePreviewVisibilityStateV1,
} from "../src/playback-controller.js";

const OK = Object.freeze({ ok: true as const });

function rejection(code = "invalid_time"): BrowserLivePreviewCommandResultV1 {
  return Object.freeze({
    ok: false as const,
    diagnostic: Object.freeze({
      domain: "controller_input" as const,
      code,
      path: null,
      message: "rejected",
    }),
  });
}

class FakeTask5Controller implements BrowserLivePreviewControllerV1 {
  snapshot: BrowserLivePreviewRenderSnapshotV1 = Object.freeze({
    status: "ready",
    documentRevision: 1,
    intendedTimeMs: 20,
    totalDurationMs: 100,
    lastRenderedFrame: null,
    diagnostic: null,
  });
  readonly listeners = new Set<() => void>();
  readonly calls: string[] = [];
  rejectNextRender = false;
  rejectNextDocument = false;
  disposeCalls = 0;
  subscribeCalls = 0;
  unsubscribeCalls = 0;

  getSnapshot() {
    return this.snapshot;
  }

  subscribe(listener: () => void) {
    this.subscribeCalls += 1;
    this.listeners.add(listener);
    return () => {
      this.unsubscribeCalls += 1;
      this.listeners.delete(listener);
    };
  }

  emit(next: Partial<BrowserLivePreviewRenderSnapshotV1>) {
    this.snapshot = Object.freeze({ ...this.snapshot, ...next });
    for (const listener of Array.from(this.listeners)) listener();
  }

  setDocument() {
    this.calls.push("document");
    if (this.rejectNextDocument) {
      this.rejectNextDocument = false;
      return rejection("invalid_controller_input");
    }
    this.emit({
      status: "updating",
      documentRevision: this.snapshot.documentRevision + 1,
      totalDurationMs: null,
      diagnostic: null,
    });
    return OK;
  }

  requestRenderAtTime(timeMs: number) {
    this.calls.push(`render:${timeMs}`);
    if (this.rejectNextRender) {
      this.rejectNextRender = false;
      return rejection();
    }
    if (
      !Number.isFinite(timeMs) ||
      timeMs < 0 ||
      (this.snapshot.totalDurationMs !== null &&
        timeMs > this.snapshot.totalDurationMs)
    ) {
      return rejection();
    }
    this.emit({ status: "updating", intendedTimeMs: timeMs, diagnostic: null });
    return OK;
  }

  retry() {
    this.calls.push("retry");
    this.emit({ status: "updating", diagnostic: null });
    return OK;
  }

  dispose() {
    this.disposeCalls += 1;
    if (this.snapshot.status !== "disposed") {
      this.emit({ status: "disposed", diagnostic: null });
    }
    return OK;
  }
}

class FakeScheduler implements BrowserLivePreviewPlaybackSchedulerEnvironmentV1 {
  nowMs = 10;
  nowReads = 0;
  visibility: BrowserLivePreviewVisibilityStateV1 = "visible";
  readonly callbacks = new Map<number, (timestampMs: number) => void>();
  readonly cancelled: number[] = [];
  private nextHandle = 1;
  private visibilityListener:
    | ((
        change: Readonly<{
          visibilityState: BrowserLivePreviewVisibilityStateV1;
          timestampMs: number;
        }>,
      ) => void)
    | null = null;
  visibilityUnsubscribes = 0;

  nowMonotonicMs() {
    this.nowReads += 1;
    return this.nowMs;
  }

  requestAnimationFrame(callback: (timestampMs: number) => void) {
    const handle = this.nextHandle++;
    this.callbacks.set(handle, callback);
    return handle;
  }

  cancelAnimationFrame(handle: number) {
    this.cancelled.push(handle);
    this.callbacks.delete(handle);
  }

  getVisibilityState() {
    return this.visibility;
  }

  subscribeVisibilityChange(
    listener: (
      change: Readonly<{
        visibilityState: BrowserLivePreviewVisibilityStateV1;
        timestampMs: number;
      }>,
    ) => void,
  ) {
    this.visibilityListener = listener;
    return () => {
      this.visibilityUnsubscribes += 1;
      this.visibilityListener = null;
    };
  }

  fireRaf(timestampMs: number) {
    const entry = this.callbacks.entries().next().value as
      [number, (timestampMs: number) => void] | undefined;
    if (entry === undefined) return;
    this.callbacks.delete(entry[0]);
    entry[1](timestampMs);
  }

  emitVisibility(
    visibilityState: BrowserLivePreviewVisibilityStateV1,
    timestampMs: number,
  ) {
    this.visibility = visibilityState;
    this.visibilityListener?.(Object.freeze({ visibilityState, timestampMs }));
  }
}

function createHarness(
  playbackState: BrowserLivePreviewPlaybackStateV1 = "paused",
  visibilityState: BrowserLivePreviewVisibilityStateV1 = "visible",
  initialTimeMs = 20,
) {
  const lower = new FakeTask5Controller();
  lower.snapshot = Object.freeze({
    ...lower.snapshot,
    intendedTimeMs: initialTimeMs,
  });
  const scheduler = new FakeScheduler();
  scheduler.visibility = visibilityState;
  task5.controller = lower;
  const controller = createBrowserLivePreviewPlaybackControllerV1({
    template: {} as never,
    runtimeContext: {} as never,
    target: {} as never,
    surfaceFactory: {} as never,
    resourceSession: {} as never,
    schedulerEnvironment: scheduler,
  });
  if (playbackState === "playing") controller.play();
  if (playbackState === "ended") controller.seek(100);
  lower.calls.length = 0;
  return { controller, lower, scheduler };
}

beforeEach(() => {
  task5.controller = null;
  task5.factoryCalls.length = 0;
});

describe("Task 6 playback controller", () => {
  it("owns one private Task 5 controller and starts paused without duplicate render", () => {
    const { controller, lower, scheduler } = createHarness(
      "paused",
      "visible",
      0,
    );

    expect(task5.factoryCalls).toHaveLength(1);
    expect(lower.subscribeCalls).toBe(1);
    expect(lower.calls).toEqual([]);
    expect(controller.getSnapshot()).toEqual({
      playbackState: "paused",
      visibilityState: "visible",
      renderSnapshot: lower.getSnapshot(),
    });
    expect(controller.getSnapshot().renderSnapshot.intendedTimeMs).toBe(0);
    expect(scheduler.callbacks.size).toBe(0);
  });

  it("uses command anchors, RAF timestamps and exact endpoint semantics", () => {
    const { controller, lower, scheduler } = createHarness();
    scheduler.nowMs = 40.25;
    controller.play();
    expect(scheduler.callbacks.size).toBe(1);

    scheduler.fireRaf(55.75);
    expect(lower.calls).toEqual(["render:35.5"]);
    expect(scheduler.callbacks.size).toBe(1);

    scheduler.fireRaf(140.25);
    expect(lower.calls.at(-1)).toBe("render:100");
    expect(controller.getSnapshot().playbackState).toBe("ended");
    expect(scheduler.callbacks.size).toBe(0);
  });

  it("captures pause between RAFs once and ignores the stale callback", () => {
    const { controller, lower, scheduler } = createHarness();
    scheduler.nowMs = 10;
    controller.play();
    const stale = Array.from(scheduler.callbacks.values())[0];
    scheduler.nowMs = 17.5;

    controller.pause();

    expect(lower.calls).toEqual(["render:27.5"]);
    expect(controller.getSnapshot().playbackState).toBe("paused");
    stale?.(80);
    expect(lower.calls).toEqual(["render:27.5"]);
  });

  it("uses visibility event time, floors a delayed hide and honors hidden command watermark", () => {
    const { controller, lower, scheduler } = createHarness();
    scheduler.nowMs = 50;
    controller.play();
    scheduler.nowMs = 90;

    const readsBeforeHide = scheduler.nowReads;
    scheduler.emitVisibility("hidden", 40);
    expect(scheduler.nowReads).toBe(readsBeforeHide);
    expect(lower.calls).toEqual(["render:20"]);
    expect(controller.getSnapshot()).toMatchObject({
      playbackState: "playing",
      visibilityState: "hidden",
    });

    scheduler.nowMs = 120;
    controller.seek(30);
    scheduler.nowMs = 500;
    scheduler.emitVisibility("visible", 100);
    expect(scheduler.callbacks.size).toBe(1);
    scheduler.fireRaf(125);
    expect(lower.calls.at(-1)).toBe("render:35");
  });

  it("synchronizes visible replacement and freezes playback through async latency", () => {
    const { controller, lower, scheduler } = createHarness("playing");
    scheduler.nowMs = 25;

    expect(controller.setDocument({} as never, {} as never)).toEqual(OK);
    expect(lower.calls).toEqual(["render:35", "document"]);
    expect(controller.getSnapshot().playbackState).toBe("playing");
    expect(scheduler.callbacks.size).toBe(0);

    scheduler.nowMs = 80;
    lower.emit({ status: "ready", totalDurationMs: 50, intendedTimeMs: 35 });
    expect(controller.getSnapshot().playbackState).toBe("playing");
    expect(scheduler.callbacks.size).toBe(1);
    scheduler.fireRaf(85);
    expect(lower.calls.at(-1)).toBe("render:40");
  });

  it("handles both replacement rejection stages without stale scheduler work", () => {
    const first = createHarness("playing");
    first.lower.rejectNextRender = true;
    const firstSnapshot = first.controller.getSnapshot();
    const firstRaf = Array.from(first.scheduler.callbacks.keys())[0];

    expect(
      first.controller.setDocument({} as never, {} as never),
    ).toMatchObject({ ok: false });
    expect(first.lower.calls).toEqual(["render:20"]);
    expect(first.controller.getSnapshot()).toBe(firstSnapshot);
    expect(first.scheduler.callbacks.has(firstRaf ?? -1)).toBe(true);

    const second = createHarness("playing");
    second.scheduler.nowMs = 25;
    second.lower.rejectNextDocument = true;
    expect(
      second.controller.setDocument({} as never, {} as never),
    ).toMatchObject({ ok: false });
    expect(second.lower.calls).toEqual(["render:35", "document"]);
    expect(second.lower.getSnapshot().intendedTimeMs).toBe(35);
    expect(second.controller.getSnapshot().playbackState).toBe("playing");
    expect(second.scheduler.callbacks.size).toBe(1);
  });

  it("lets a re-entrant newer command supersede remaining replacement work", () => {
    const { controller, lower } = createHarness("playing");
    let reentered = false;
    controller.subscribe(() => {
      if (!reentered && lower.getSnapshot().intendedTimeMs === 20) {
        reentered = true;
        controller.seek(40);
      }
    });

    expect(controller.setDocument({} as never, {} as never)).toEqual(OK);
    expect(lower.calls).toEqual(["render:20", "render:40"]);
    expect(controller.getSnapshot().renderSnapshot.intendedTimeMs).toBe(40);
  });

  it("replaces repeated Wait revisions without another clock capture and lets pause cancel continuation", () => {
    const { controller, lower, scheduler } = createHarness("playing");

    expect(controller.setDocument({} as never, {} as never)).toEqual(OK);
    const readsAfterFirstReplacement = scheduler.nowReads;
    expect(controller.setDocument({} as never, {} as never)).toEqual(OK);
    expect(scheduler.nowReads).toBe(readsAfterFirstReplacement);
    expect(lower.calls).toEqual(["render:20", "document", "document"]);

    expect(controller.pause()).toEqual(OK);
    expect(scheduler.nowReads).toBe(readsAfterFirstReplacement);
    lower.emit({ status: "ready", totalDurationMs: 100, intendedTimeMs: 20 });
    expect(controller.getSnapshot().playbackState).toBe("paused");
    expect(scheduler.callbacks.size).toBe(0);
  });

  it("recovers a current Task 5 error only through an accepted exact-time play intent", () => {
    const { controller, lower, scheduler } = createHarness();
    lower.emit({ status: "error" });
    lower.calls.length = 0;

    expect(controller.play()).toEqual(OK);
    expect(lower.calls).toEqual(["render:20"]);
    expect(controller.getSnapshot().playbackState).toBe("playing");
    expect(scheduler.callbacks.size).toBe(1);
  });

  it("isolates listener exceptions and preserves synchronous notification order", () => {
    const { controller } = createHarness();
    const observed: BrowserLivePreviewPlaybackStateV1[] = [];
    controller.subscribe(() => {
      throw new Error("consumer failure");
    });
    controller.subscribe(() => {
      observed.push(controller.getSnapshot().playbackState);
    });

    expect(controller.play()).toEqual(OK);
    expect(observed).toEqual(["playing"]);
  });

  it("pauses current render errors and preserves endpoint failure", () => {
    const playing = createHarness("playing");
    playing.lower.emit({
      status: "error",
      diagnostic: Object.freeze({
        domain: "renderer",
        code: "failure",
        path: null,
        message: "safe",
      }),
    });
    expect(playing.controller.getSnapshot().playbackState).toBe("paused");
    expect(playing.scheduler.callbacks.size).toBe(0);

    const ended = createHarness("ended");
    ended.lower.emit({ status: "error" });
    expect(ended.controller.getSnapshot().playbackState).toBe("ended");
  });

  it("publishes stable snapshots and disposes listeners, RAF and Task 5 exactly once", () => {
    const { controller, lower, scheduler } = createHarness("playing");
    const before = controller.getSnapshot();
    expect(controller.getSnapshot()).toBe(before);
    const listener = vi.fn();
    controller.subscribe(listener);

    expect(controller.dispose()).toEqual(OK);
    const terminal = controller.getSnapshot();
    expect(terminal).toMatchObject({
      playbackState: "paused",
      renderSnapshot: { status: "disposed" },
    });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(lower.disposeCalls).toBe(1);
    expect(lower.unsubscribeCalls).toBe(1);
    expect(scheduler.visibilityUnsubscribes).toBe(1);
    expect(scheduler.callbacks.size).toBe(0);

    expect(controller.dispose()).toEqual(OK);
    expect(controller.play()).toMatchObject({
      ok: false,
      diagnostic: { domain: "disposed" },
    });
    expect(controller.getSnapshot()).toBe(terminal);
    expect(lower.disposeCalls).toBe(1);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("keeps RAF and visibility churn bounded and deterministic", () => {
    const runSequence = () => {
      const { controller, lower, scheduler } = createHarness();
      const states: string[] = [];
      controller.subscribe(() => {
        const snapshot = controller.getSnapshot();
        states.push(
          `${snapshot.playbackState}:${snapshot.visibilityState}:${snapshot.renderSnapshot.intendedTimeMs}`,
        );
      });

      for (let iteration = 0; iteration < 32; iteration += 1) {
        scheduler.nowMs = iteration * 2;
        expect(controller.play()).toEqual(OK);
        expect(scheduler.callbacks.size).toBeLessThanOrEqual(1);
        scheduler.fireRaf(iteration * 2 + 0.5);
        expect(scheduler.callbacks.size).toBeLessThanOrEqual(1);
        scheduler.emitVisibility("hidden", iteration * 2 + 0.75);
        expect(scheduler.callbacks.size).toBe(0);
        expect(controller.seek(0)).toEqual(OK);
        scheduler.emitVisibility("visible", iteration * 2 + 1);
        expect(scheduler.callbacks.size).toBeLessThanOrEqual(1);
        scheduler.nowMs = iteration * 2 + 1.25;
        expect(controller.pause()).toEqual(OK);
        expect(scheduler.callbacks.size).toBe(0);
      }

      controller.dispose();
      expect(scheduler.callbacks.size).toBe(0);
      expect(scheduler.visibilityUnsubscribes).toBe(1);
      expect(lower.disposeCalls).toBe(1);
      return { calls: lower.calls, states };
    };

    expect(runSequence()).toEqual(runSequence());
  });
});

type MatrixEvent =
  | "CONSTRUCT"
  | "PLAY"
  | "PAUSE"
  | "REPLAY"
  | "SEEK"
  | "SET_DOCUMENT"
  | "RAF"
  | "HIDE"
  | "SHOW"
  | "TASK5_UPDATE"
  | "TASK5_REJECTION"
  | "DISPOSE"
  | "REPEATED_DISPOSE";

const statePairs = [
  ["paused", "visible"],
  ["paused", "hidden"],
  ["playing", "visible"],
  ["playing", "hidden"],
  ["ended", "visible"],
  ["ended", "hidden"],
] as const;

const matrixEvents: readonly MatrixEvent[] = [
  "CONSTRUCT",
  "PLAY",
  "PAUSE",
  "REPLAY",
  "SEEK",
  "SET_DOCUMENT",
  "RAF",
  "HIDE",
  "SHOW",
  "TASK5_UPDATE",
  "TASK5_REJECTION",
  "DISPOSE",
  "REPEATED_DISPOSE",
];

const expectedPlayback: Readonly<
  Record<MatrixEvent, readonly BrowserLivePreviewPlaybackStateV1[]>
> = {
  CONSTRUCT: ["paused", "paused", "playing", "playing", "ended", "ended"],
  PLAY: ["playing", "playing", "playing", "playing", "playing", "playing"],
  PAUSE: ["paused", "paused", "paused", "paused", "ended", "ended"],
  REPLAY: ["playing", "playing", "playing", "playing", "playing", "playing"],
  SEEK: ["paused", "paused", "playing", "playing", "paused", "paused"],
  SET_DOCUMENT: ["paused", "paused", "playing", "playing", "ended", "ended"],
  RAF: ["paused", "paused", "playing", "playing", "ended", "ended"],
  HIDE: ["paused", "paused", "playing", "playing", "ended", "ended"],
  SHOW: ["paused", "paused", "playing", "playing", "ended", "ended"],
  TASK5_UPDATE: ["paused", "paused", "playing", "playing", "ended", "ended"],
  TASK5_REJECTION: ["paused", "paused", "playing", "playing", "ended", "ended"],
  DISPOSE: ["paused", "paused", "paused", "paused", "ended", "ended"],
  REPEATED_DISPOSE: ["paused", "paused", "paused", "paused", "ended", "ended"],
};

describe("Task 6 exhaustive 78-cell event/state matrix", () => {
  const cases = matrixEvents.flatMap((event) =>
    statePairs.map(([playback, visibility], stateIndex) => ({
      event,
      playback,
      visibility,
      stateIndex,
    })),
  );

  it.each(cases)(
    "$event from $playback/$visibility has one canonical result",
    ({ event, playback, visibility, stateIndex }) => {
      const { controller, lower, scheduler } = createHarness(
        playback,
        visibility,
      );
      switch (event) {
        case "CONSTRUCT":
          break;
        case "PLAY":
          controller.play();
          break;
        case "PAUSE":
          controller.pause();
          break;
        case "REPLAY":
          controller.replay();
          break;
        case "SEEK":
          controller.seek(40);
          break;
        case "SET_DOCUMENT":
          controller.setDocument({} as never, {} as never);
          break;
        case "RAF":
          scheduler.fireRaf(20);
          break;
        case "HIDE":
          scheduler.emitVisibility("hidden", 15);
          break;
        case "SHOW":
          scheduler.emitVisibility("visible", 15);
          break;
        case "TASK5_UPDATE":
          lower.emit({ status: "updating" });
          break;
        case "TASK5_REJECTION":
          lower.rejectNextRender = true;
          expect(controller.seek(40)).toMatchObject({ ok: false });
          break;
        case "DISPOSE":
          controller.dispose();
          break;
        case "REPEATED_DISPOSE":
          controller.dispose();
          controller.dispose();
          break;
      }

      expect(controller.getSnapshot().playbackState).toBe(
        expectedPlayback[event][stateIndex],
      );
      const expectedVisibility =
        event === "HIDE" ? "hidden" : event === "SHOW" ? "visible" : visibility;
      expect(controller.getSnapshot().visibilityState).toBe(expectedVisibility);
      expect(scheduler.callbacks.size).toBeLessThanOrEqual(1);
    },
  );
});

describe("Task 6 complete 24-cell Task 5 async-state matrix", () => {
  const statuses = ["updating", "ready", "error", "disposed"] as const;
  const cases = statuses.flatMap((status) =>
    statePairs.map(([playback, visibility]) => ({
      status,
      playback,
      visibility,
    })),
  );

  it.each(cases)(
    "$status while $playback/$visibility is deterministic",
    ({ status, playback, visibility }) => {
      const { controller, lower, scheduler } = createHarness(
        playback,
        visibility,
      );
      lower.emit({
        status,
        totalDurationMs: 100,
        intendedTimeMs: playback === "ended" ? 100 : 20,
        diagnostic:
          status === "error"
            ? Object.freeze({
                domain: "renderer" as const,
                code: "failure",
                path: null,
                message: "safe",
              })
            : null,
      });

      const expected =
        status === "disposed"
          ? playback === "playing"
            ? "paused"
            : playback
          : status === "error" && playback === "playing"
            ? "paused"
            : playback;
      expect(controller.getSnapshot().playbackState).toBe(expected);
      expect(controller.getSnapshot().visibilityState).toBe(visibility);
      expect(scheduler.callbacks.size).toBeLessThanOrEqual(1);
      if (status === "error" || status === "disposed") {
        expect(scheduler.callbacks.size).toBe(0);
      }
    },
  );
});

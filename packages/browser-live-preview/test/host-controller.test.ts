import type {
  BrowserLivePreviewCommandResultV1,
  BrowserLivePreviewDiagnosticV1,
} from "../src/controller.js";
import type {
  BrowserLivePreviewPlaybackControllerV1,
  BrowserLivePreviewPlaybackSchedulerEnvironmentV1,
  BrowserLivePreviewPlaybackSnapshotV1,
  BrowserLivePreviewPlaybackStateV1,
  BrowserLivePreviewVisibilityStateV1,
  CreateBrowserLivePreviewPlaybackControllerInputV1,
} from "../src/playback-controller.js";
import { beforeEach, describe, expect, it, vi } from "vitest";

const task6 = vi.hoisted(() => ({
  controller: null as BrowserLivePreviewPlaybackControllerV1 | null,
  factoryCalls: [] as CreateBrowserLivePreviewPlaybackControllerInputV1[],
  factoryError: null as Error | null,
}));

vi.mock("../src/playback-controller.js", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../src/playback-controller.js")>();
  return {
    ...actual,
    createBrowserLivePreviewPlaybackControllerV1: (
      input: CreateBrowserLivePreviewPlaybackControllerInputV1,
    ) => {
      task6.factoryCalls.push(input);
      if (task6.factoryError !== null) throw task6.factoryError;
      if (task6.controller === null) throw new Error("Task 6 fake missing");
      return task6.controller;
    },
  };
});

import {
  createBrowserLivePreviewHostControllerV1,
  type BrowserLivePreviewHostControllerInputV1,
  type BrowserLivePreviewHostEnvironmentV1,
  type BrowserLivePreviewQualityV1,
  type BrowserLivePreviewReducedMotionPreferenceV1,
  type BrowserLivePreviewReducedMotionQueryV1,
} from "../src/host-controller.js";

const OK = Object.freeze({ ok: true as const });

function rejection(
  domain: BrowserLivePreviewDiagnosticV1["domain"] = "controller_input",
  code = "rejected",
): BrowserLivePreviewCommandResultV1 {
  return Object.freeze({
    ok: false as const,
    diagnostic: Object.freeze({
      domain,
      code,
      path: null,
      message: "rejected",
    }),
  });
}

class FakeTask6Controller implements BrowserLivePreviewPlaybackControllerV1 {
  snapshot: BrowserLivePreviewPlaybackSnapshotV1 = Object.freeze({
    playbackState: "paused",
    visibilityState: "visible",
    renderSnapshot: Object.freeze({
      status: "ready",
      documentRevision: 1,
      intendedTimeMs: 0,
      totalDurationMs: 100,
      lastRenderedFrame: null,
      diagnostic: null,
    }),
  });
  readonly listeners = new Set<() => void>();
  readonly calls: string[] = [];
  subscribeCalls = 0;
  unsubscribeCalls = 0;
  disposeCalls = 0;
  pauseResult: BrowserLivePreviewCommandResultV1 = OK;

  getSnapshot() {
    return this.snapshot;
  }

  subscribe(listener: () => void) {
    this.subscribeCalls += 1;
    this.listeners.add(listener);
    let subscribed = true;
    return () => {
      if (!subscribed) return;
      subscribed = false;
      this.unsubscribeCalls += 1;
      this.listeners.delete(listener);
    };
  }

  emit(
    playbackState: BrowserLivePreviewPlaybackStateV1,
    renderSnapshot: BrowserLivePreviewPlaybackSnapshotV1["renderSnapshot"] = this
      .snapshot.renderSnapshot,
  ) {
    this.snapshot = Object.freeze({
      playbackState,
      visibilityState: this.snapshot.visibilityState,
      renderSnapshot,
    });
    for (const listener of Array.from(this.listeners)) listener();
  }

  emitFrame(width: number, height: number) {
    this.emit(
      this.snapshot.playbackState,
      Object.freeze({
        ...this.snapshot.renderSnapshot,
        lastRenderedFrame: Object.freeze({
          documentRevision: 1,
          timeMs: this.snapshot.renderSnapshot.intendedTimeMs,
          receipt: Object.freeze({
            sceneGraphVersion: "1.1" as const,
            renderedTimeMs: this.snapshot.renderSnapshot.intendedTimeMs,
            width,
            height,
          }),
        }),
      }),
    );
  }

  setDocument() {
    this.calls.push("document");
    this.emit(this.snapshot.playbackState);
    return OK;
  }

  play() {
    this.calls.push("play");
    this.emit("playing");
    return OK;
  }

  pause() {
    this.calls.push("pause");
    if (!this.pauseResult.ok) return this.pauseResult;
    this.emit("paused");
    return OK;
  }

  replay() {
    this.calls.push("replay");
    this.emit("playing");
    return OK;
  }

  seek(timeMs: number) {
    this.calls.push(`seek:${timeMs}`);
    this.emit(
      this.snapshot.playbackState,
      Object.freeze({
        ...this.snapshot.renderSnapshot,
        intendedTimeMs: timeMs,
      }),
    );
    return OK;
  }

  dispose() {
    this.disposeCalls += 1;
    if (this.snapshot.renderSnapshot.status !== "disposed") {
      this.emit(
        this.snapshot.playbackState === "playing"
          ? "paused"
          : this.snapshot.playbackState,
        Object.freeze({
          ...this.snapshot.renderSnapshot,
          status: "disposed" as const,
          diagnostic: null,
        }),
      );
    }
    return OK;
  }
}

class FakeScheduler implements BrowserLivePreviewPlaybackSchedulerEnvironmentV1 {
  nowMs = 0;
  visibility: BrowserLivePreviewVisibilityStateV1 = "visible";
  readonly callbacks = new Map<number, (timestampMs: number) => void>();
  readonly cancelled: number[] = [];
  private nextHandle = 1;

  nowMonotonicMs() {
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

  subscribeVisibilityChange() {
    return () => undefined;
  }

  fire(timestampMs: number) {
    const entry = this.callbacks.entries().next().value as
      [number, (timestampMs: number) => void] | undefined;
    if (entry === undefined) throw new Error("No RAF callback pending");
    this.callbacks.delete(entry[0]);
    entry[1](timestampMs);
  }
}

class FakeReducedMotionQuery implements BrowserLivePreviewReducedMotionQueryV1 {
  preference: BrowserLivePreviewReducedMotionPreferenceV1 = "no-preference";
  listener:
    ((preference: BrowserLivePreviewReducedMotionPreferenceV1) => void) | null =
    null;
  getPreferenceCalls = 0;
  subscribeCalls = 0;
  unsubscribeCalls = 0;

  getPreference() {
    this.getPreferenceCalls += 1;
    return this.preference;
  }

  subscribe(
    listener: (preference: BrowserLivePreviewReducedMotionPreferenceV1) => void,
  ) {
    this.subscribeCalls += 1;
    this.listener = listener;
    let subscribed = true;
    return () => {
      if (!subscribed) return;
      subscribed = false;
      this.unsubscribeCalls += 1;
      this.listener = null;
    };
  }

  emit(preference: BrowserLivePreviewReducedMotionPreferenceV1) {
    this.preference = preference;
    this.listener?.(preference);
  }
}

class FakeHostEnvironment implements BrowserLivePreviewHostEnvironmentV1 {
  hardwareConcurrency: number | undefined = 6;
  hardwareReads = 0;
  queryCreates = 0;

  constructor(readonly query: FakeReducedMotionQuery | null) {}

  getHardwareConcurrency() {
    this.hardwareReads += 1;
    return this.hardwareConcurrency;
  }

  createReducedMotionQuery() {
    this.queryCreates += 1;
    return this.query;
  }
}

function createHarness(
  options: Readonly<{
    quality?: BrowserLivePreviewQualityV1;
    hardwareConcurrency?: number | undefined;
    preference?: BrowserLivePreviewReducedMotionPreferenceV1;
    viewport?: Readonly<{ width: number; height: number }>;
  }> = {},
) {
  const lower = new FakeTask6Controller();
  const scheduler = new FakeScheduler();
  const query = new FakeReducedMotionQuery();
  query.preference = options.preference ?? "no-preference";
  const environment = new FakeHostEnvironment(query);
  environment.hardwareConcurrency = Object.prototype.hasOwnProperty.call(
    options,
    "hardwareConcurrency",
  )
    ? options.hardwareConcurrency
    : 6;
  task6.controller = lower;
  const input: BrowserLivePreviewHostControllerInputV1 = {
    playback: {
      template: {} as never,
      runtimeContext: {} as never,
      target: {} as never,
      surfaceFactory: {} as never,
      resourceSession: {} as never,
      schedulerEnvironment: scheduler,
    },
    environment,
    initialViewport: options.viewport ?? { width: 500, height: 500 },
    initialQuality: options.quality,
  };
  const result = createBrowserLivePreviewHostControllerV1(input);
  if (!result.ok) throw new Error(result.diagnostic.code);
  return {
    controller: result.controller,
    lower,
    scheduler,
    query,
    environment,
    decoratedScheduler: task6.factoryCalls[0]!.schedulerEnvironment,
  };
}

beforeEach(() => {
  task6.controller = null;
  task6.factoryCalls.length = 0;
  task6.factoryError = null;
});

describe("Task 7 host controller", () => {
  it.each([
    [undefined, "medium"],
    [Number.NaN, "medium"],
    [Number.POSITIVE_INFINITY, "medium"],
    [0, "medium"],
    [-1, "medium"],
    [4.5, "medium"],
    [4, "low"],
    [5, "medium"],
    [7, "medium"],
    [8, "high"],
    [256, "high"],
  ] as const)(
    "resolves Auto hardware hint %s to %s",
    (hardwareConcurrency, expected) => {
      const { controller, lower, query, environment } = createHarness({
        hardwareConcurrency,
      });
      const snapshot = controller.getSnapshot();

      expect(snapshot.selectedQuality).toBe("auto");
      expect(snapshot.effectiveQuality).toBe(expected);
      expect(snapshot.reducedMotion).toBe("no-preference");
      expect(Object.isFrozen(snapshot)).toBe(true);
      expect(Object.isFrozen(snapshot.presentation)).toBe(true);
      expect(task6.factoryCalls).toHaveLength(1);
      expect(lower.subscribeCalls).toBe(1);
      expect(query.subscribeCalls).toBe(1);
      expect(query.getPreferenceCalls).toBe(1);
      expect(environment.hardwareReads).toBe(1);
    },
  );

  it("fails Task-7-owned capability and initial viewport checks before Task 6", () => {
    const scheduler = new FakeScheduler();
    const environment = new FakeHostEnvironment(null);
    const base = {
      playback: {
        template: {} as never,
        runtimeContext: {} as never,
        target: {} as never,
        surfaceFactory: {} as never,
        resourceSession: {} as never,
        schedulerEnvironment: scheduler,
      },
      environment,
      initialViewport: { width: 100, height: 100 },
    } satisfies BrowserLivePreviewHostControllerInputV1;

    const invalidWidth = createBrowserLivePreviewHostControllerV1({
      ...base,
      initialViewport: { width: Number.NaN, height: Number.POSITIVE_INFINITY },
    });
    expect(invalidWidth).toEqual({
      ok: false,
      diagnostic: {
        domain: "controller_input",
        code: "invalid_viewport",
        path: ["viewport", "width"],
        message: "Preview viewport width must be finite.",
      },
    });
    expect(environment.queryCreates).toBe(0);

    const missingQuery = createBrowserLivePreviewHostControllerV1(base);
    expect(missingQuery).toMatchObject({
      ok: false,
      diagnostic: {
        domain: "capability",
        code: "reduced_motion_observation_unavailable",
        path: null,
      },
    });
    expect(task6.factoryCalls).toHaveLength(0);
  });

  it("re-reads Auto explicitly, preserves same-value references and resets future cadence only on change", () => {
    const { controller, environment, lower } = createHarness({
      hardwareConcurrency: 8,
    });
    const initial = controller.getSnapshot();
    const lowerCalls = lower.calls.length;

    expect(controller.setQuality("auto")).toEqual(OK);
    expect(environment.hardwareReads).toBe(2);
    expect(controller.getSnapshot()).toBe(initial);

    environment.hardwareConcurrency = 4;
    expect(controller.setQuality("auto")).toEqual(OK);
    expect(controller.getSnapshot()).not.toBe(initial);
    expect(controller.getSnapshot()).toMatchObject({
      selectedQuality: "auto",
      effectiveQuality: "low",
    });
    expect(lower.calls).toHaveLength(lowerCalls);

    const low = controller.getSnapshot();
    expect(controller.setQuality("low")).toEqual(OK);
    expect(controller.getSnapshot()).not.toBe(low);
    const selectedLow = controller.getSnapshot();
    expect(controller.setQuality("low")).toEqual(OK);
    expect(controller.getSnapshot()).toBe(selectedLow);
  });

  it.each([
    ["low", 1000 / 15],
    ["medium", 1000 / 30],
  ] as const)(
    "gates %s RAF samples at the exact fractional interval with one outstanding callback",
    (quality, interval) => {
      const { decoratedScheduler, scheduler } = createHarness({ quality });
      const samples: number[] = [];
      let logicalHandle = 0;
      const callback = (timestampMs: number) => {
        samples.push(timestampMs);
        logicalHandle = decoratedScheduler.requestAnimationFrame(callback);
      };
      logicalHandle = decoratedScheduler.requestAnimationFrame(callback);

      scheduler.fire(0);
      expect(samples).toEqual([0]);
      expect(scheduler.callbacks.size).toBe(1);
      scheduler.fire(interval - 0.001);
      expect(samples).toEqual([0]);
      expect(scheduler.callbacks.size).toBe(1);
      scheduler.fire(interval);
      expect(samples).toEqual([0, interval]);
      expect(scheduler.callbacks.size).toBe(1);

      decoratedScheduler.cancelAnimationFrame(logicalHandle);
      logicalHandle = decoratedScheduler.requestAnimationFrame(callback);
      scheduler.fire(interval + 0.001);
      expect(samples).toEqual([0, interval, interval + 0.001]);
      decoratedScheduler.cancelAnimationFrame(logicalHandle);
    },
  );

  it("passes every High RAF and applies a changed tier to the existing future sample", () => {
    const { controller, decoratedScheduler, scheduler } = createHarness({
      quality: "high",
    });
    const samples: number[] = [];
    let logicalHandle = 0;
    const callback = (timestampMs: number) => {
      samples.push(timestampMs);
      logicalHandle = decoratedScheduler.requestAnimationFrame(callback);
    };
    logicalHandle = decoratedScheduler.requestAnimationFrame(callback);

    scheduler.fire(1);
    scheduler.fire(2);
    expect(samples).toEqual([1, 2]);
    controller.setQuality("low");
    scheduler.fire(2.1);
    expect(samples).toEqual([1, 2, 2.1]);
    scheduler.fire(3);
    expect(samples).toEqual([1, 2, 2.1]);
    decoratedScheduler.cancelAnimationFrame(logicalHandle);
  });

  it("resets cadence when Task 6 reaches the endpoint without a cancellable RAF", () => {
    const { decoratedScheduler, scheduler, lower } = createHarness({
      quality: "low",
    });
    const samples: number[] = [];

    decoratedScheduler.requestAnimationFrame((timestampMs) => {
      samples.push(timestampMs);
    });
    scheduler.fire(100);
    lower.emit("ended");
    decoratedScheduler.requestAnimationFrame((timestampMs) => {
      samples.push(timestampMs);
    });
    scheduler.fire(101);

    expect(samples).toEqual([100, 101]);
  });

  it("uses event-driven reduced motion, pauses only on a real transition and never autoplays", () => {
    const { controller, lower, query } = createHarness();
    const snapshots: BrowserLivePreviewPlaybackStateV1[] = [];
    controller.subscribe(() => {
      snapshots.push(controller.getSnapshot().playbackSnapshot.playbackState);
    });

    controller.play();
    lower.calls.length = 0;
    query.emit("reduce");
    expect(lower.calls).toEqual(["pause"]);
    expect(controller.getSnapshot()).toMatchObject({
      reducedMotion: "reduce",
      playbackSnapshot: { playbackState: "paused" },
    });
    expect(snapshots.at(-1)).toBe("paused");

    query.emit("reduce");
    query.emit("no-preference");
    expect(lower.calls).toEqual(["pause"]);
    expect(controller.getSnapshot().playbackSnapshot.playbackState).toBe(
      "paused",
    );

    controller.play();
    expect(lower.calls).toEqual(["pause", "play"]);
    expect(controller.getSnapshot().playbackSnapshot.playbackState).toBe(
      "playing",
    );
  });

  it("starts paused under an initial reduce preference and still allows explicit commands", () => {
    const { controller, lower } = createHarness({ preference: "reduce" });

    expect(controller.getSnapshot()).toMatchObject({
      reducedMotion: "reduce",
      playbackSnapshot: { playbackState: "paused" },
    });
    expect(lower.calls).toEqual([]);
    expect(controller.play()).toEqual(OK);
    expect(controller.replay()).toEqual(OK);
    expect(controller.seek(12)).toEqual(OK);
    expect(lower.calls).toEqual(["play", "replay", "seek:12"]);
  });

  it("uses only the committed receipt for contain presentation and never delegates viewport changes", () => {
    const { controller, lower } = createHarness({
      viewport: { width: 500, height: 500 },
    });
    expect(controller.getSnapshot().presentation).toEqual({
      viewportWidth: 500,
      viewportHeight: 500,
      logicalWidth: null,
      logicalHeight: null,
      displayWidth: 0,
      displayHeight: 0,
      scale: 0,
    });

    lower.emitFrame(1000, 500);
    expect(controller.getSnapshot().presentation).toEqual({
      viewportWidth: 500,
      viewportHeight: 500,
      logicalWidth: 1000,
      logicalHeight: 500,
      displayWidth: 500,
      displayHeight: 250,
      scale: 0.5,
    });
    lower.calls.length = 0;

    expect(controller.setViewportSize({ width: 250, height: 500 })).toEqual(OK);
    expect(controller.getSnapshot().presentation).toMatchObject({
      displayWidth: 250,
      displayHeight: 125,
      scale: 0.25,
    });
    expect(lower.calls).toEqual([]);

    const zero = controller.setViewportSize({ width: 0, height: -1 });
    expect(zero).toEqual(OK);
    expect(controller.getSnapshot().presentation).toMatchObject({
      logicalWidth: 1000,
      logicalHeight: 500,
      displayWidth: 0,
      displayHeight: 0,
      scale: 0,
    });
  });

  it("rejects non-finite viewport updates width-first without state or notification", () => {
    const { controller } = createHarness();
    const initial = controller.getSnapshot();
    const listener = vi.fn();
    controller.subscribe(listener);

    expect(
      controller.setViewportSize({
        width: Number.POSITIVE_INFINITY,
        height: Number.NaN,
      }),
    ).toEqual({
      ok: false,
      diagnostic: {
        domain: "controller_input",
        code: "invalid_viewport",
        path: ["viewport", "width"],
        message: "Preview viewport width must be finite.",
      },
    });
    expect(controller.getSnapshot()).toBe(initial);
    expect(listener).not.toHaveBeenCalled();

    expect(
      controller.setViewportSize({ width: 1, height: Number.NaN }),
    ).toMatchObject({
      ok: false,
      diagnostic: { path: ["viewport", "height"] },
    });
  });

  it("composes synchronous Task 6 publications once and preserves stable subscriber batches under re-entry", () => {
    const { controller } = createHarness();
    const events: string[] = [];
    let reentered = false;
    controller.subscribe(() => {
      events.push(`a:${controller.getSnapshot().selectedQuality}`);
      if (!reentered) {
        reentered = true;
        controller.setQuality("high");
      }
    });
    controller.subscribe(() => {
      events.push(`b:${controller.getSnapshot().selectedQuality}`);
      throw new Error("consumer");
    });

    controller.play();
    expect(events).toEqual(["a:auto", "b:high", "a:high", "b:high"]);
    expect(controller.getSnapshot().selectedQuality).toBe("high");
  });

  it("forwards document and playback commands exactly once without duplicating lower-layer logic", () => {
    const { controller, lower } = createHarness();

    expect(controller.setDocument({} as never, {} as never)).toEqual(OK);
    expect(controller.play()).toEqual(OK);
    expect(controller.pause()).toEqual(OK);
    expect(controller.replay()).toEqual(OK);
    expect(controller.seek(42)).toEqual(OK);
    expect(lower.calls).toEqual([
      "document",
      "play",
      "pause",
      "replay",
      "seek:42",
    ]);
  });

  it("owns terminal cleanup exactly once and rejects every post-dispose command", () => {
    const { controller, lower, query } = createHarness({ quality: "low" });
    const notifications = vi.fn();
    controller.subscribe(notifications);

    const first = controller.dispose();
    const terminal = controller.getSnapshot();
    expect(first).toEqual(OK);
    expect(terminal.playbackSnapshot.renderSnapshot.status).toBe("disposed");
    expect(query.unsubscribeCalls).toBe(1);
    expect(lower.unsubscribeCalls).toBe(1);
    expect(lower.disposeCalls).toBe(1);
    expect(notifications).toHaveBeenCalledTimes(1);

    expect(controller.dispose()).toEqual(OK);
    expect(lower.disposeCalls).toBe(1);
    expect(controller.getSnapshot()).toBe(terminal);
    expect(controller.play()).toMatchObject({
      ok: false,
      diagnostic: { domain: "disposed", code: "controller_disposed" },
    });
    expect(controller.setQuality("high")).toMatchObject({
      ok: false,
      diagnostic: { domain: "disposed" },
    });
    expect(controller.setViewportSize({ width: 1, height: 1 })).toMatchObject({
      ok: false,
      diagnostic: { domain: "disposed" },
    });
    expect(controller.subscribe(vi.fn())).toEqual(expect.any(Function));
  });

  it("cleans the reduced-motion subscription when lower-layer construction throws", () => {
    const query = new FakeReducedMotionQuery();
    const environment = new FakeHostEnvironment(query);
    task6.factoryError = new Error("lower construction failure");

    expect(() =>
      createBrowserLivePreviewHostControllerV1({
        playback: {
          template: {} as never,
          runtimeContext: {} as never,
          target: {} as never,
          surfaceFactory: {} as never,
          resourceSession: {} as never,
          schedulerEnvironment: new FakeScheduler(),
        },
        environment,
        initialViewport: { width: 1, height: 1 },
      }),
    ).toThrow("lower construction failure");
    expect(query.unsubscribeCalls).toBe(1);
  });

  it("bounds quality cadence over a deterministic RAF stream", () => {
    const { decoratedScheduler, scheduler } = createHarness({ quality: "low" });
    const samples: number[] = [];
    let logicalHandle = 0;
    const callback = (timestampMs: number) => {
      samples.push(timestampMs);
      logicalHandle = decoratedScheduler.requestAnimationFrame(callback);
    };
    logicalHandle = decoratedScheduler.requestAnimationFrame(callback);

    for (let timestampMs = 0; timestampMs < 640; timestampMs += 10) {
      scheduler.fire(timestampMs);
      expect(scheduler.callbacks.size).toBeLessThanOrEqual(1);
    }

    expect(samples).toEqual([0, 70, 140, 210, 280, 350, 420, 490, 560, 630]);
    decoratedScheduler.cancelAnimationFrame(logicalHandle);
    expect(scheduler.callbacks.size).toBe(0);
  });

  it("keeps quality, reduced-motion and viewport churn on existing ownership seams", () => {
    const { controller, lower, query, environment } = createHarness();
    const qualities = ["low", "medium", "high", "auto"] as const;

    for (let iteration = 0; iteration < 32; iteration += 1) {
      environment.hardwareConcurrency = iteration % 2 === 0 ? 4 : 8;
      expect(controller.setQuality(qualities[iteration % 4]!)).toEqual(OK);
      expect(
        controller.setViewportSize({
          width: iteration % 3 === 0 ? 0 : 320.5 + iteration,
          height: iteration % 5 === 0 ? 0 : 180.25 + iteration,
        }),
      ).toEqual(OK);
      expect(controller.play()).toEqual(OK);
      query.emit("reduce");
      query.emit("no-preference");
    }

    expect(lower.calls.filter((call) => call === "pause")).toHaveLength(32);
    expect(lower.calls.filter((call) => call === "play")).toHaveLength(32);
    expect(lower.calls.some((call) => call.startsWith("viewport"))).toBe(false);
    controller.dispose();
    expect(query.unsubscribeCalls).toBe(1);
    expect(lower.unsubscribeCalls).toBe(1);
    expect(lower.disposeCalls).toBe(1);
  });

  it("publishes a real preference before surfacing a non-disposed pause invariant", () => {
    const { controller, lower, query } = createHarness();
    controller.play();
    lower.pauseResult = rejection("controller_input", "unexpected_pause");

    expect(() => query.emit("reduce")).toThrow(
      "Task 6 rejected the reduced-motion pause invariant.",
    );
    expect(controller.getSnapshot().reducedMotion).toBe("reduce");
    expect(controller.getSnapshot().playbackSnapshot.playbackState).toBe(
      "playing",
    );
  });
});

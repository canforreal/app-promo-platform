import type {
  BrowserLivePreviewHostControllerInputV1,
  BrowserLivePreviewHostControllerV1,
  BrowserLivePreviewHostSnapshotV1,
} from "@app-promo/browser-live-preview";
import { describe, expect, it, vi } from "vitest";

import {
  DEFAULT_LIVE_PREVIEW_FIXTURE,
  LIVE_PREVIEW_FIXTURES,
} from "./live-preview-fixtures";
import {
  createLivePreviewExternalStoreBridgeV1,
  measurePreviewContentBoxV1,
  mountLivePreviewV1,
  readPreviewContentBoxEntryV1,
  type LivePreviewMountDependenciesV1,
  type PreviewContentBoxStyleV1,
  type PreviewResizeObserverEntryV1,
} from "./live-preview-integration";

const HOST_SNAPSHOT = Object.freeze({}) as BrowserLivePreviewHostSnapshotV1;

function contentStyle(
  overrides: Partial<PreviewContentBoxStyleV1> = {},
): PreviewContentBoxStyleV1 {
  return {
    borderLeftWidth: "1px",
    borderRightWidth: "1px",
    borderTopWidth: "2px",
    borderBottomWidth: "2px",
    paddingLeft: "10px",
    paddingRight: "10px",
    paddingTop: "8px",
    paddingBottom: "8px",
    ...overrides,
  };
}

function createFakeHost() {
  const listeners = new Set<() => void>();
  const host: BrowserLivePreviewHostControllerV1 = {
    getSnapshot: vi.fn(() => HOST_SNAPSHOT),
    subscribe: vi.fn((listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }),
    setDocument: vi.fn(() => ({ ok: true as const })),
    setQuality: vi.fn(() => ({ ok: true as const })),
    setViewportSize: vi.fn(() => ({ ok: true as const })),
    play: vi.fn(() => ({ ok: true as const })),
    pause: vi.fn(() => ({ ok: true as const })),
    replay: vi.fn(() => ({ ok: true as const })),
    seek: vi.fn(() => ({ ok: true as const })),
    dispose: vi.fn(() => ({ ok: true as const })),
  };
  return { host, listeners };
}

function createHarness() {
  const view = {} as Window;
  const document = { defaultView: view } as Document;
  const container = { ownerDocument: document } as HTMLElement;
  const canvas = { ownerDocument: document } as HTMLCanvasElement;
  const hostRecord = createFakeHost();
  let observerCallback:
    ((entries: readonly PreviewResizeObserverEntryV1[]) => void) | null = null;
  const observer = {
    observe: vi.fn(),
    disconnect: vi.fn(),
  };
  const createHostInput = vi.fn(
    () => ({}) as BrowserLivePreviewHostControllerInputV1,
  );
  const dependencies: LivePreviewMountDependenciesV1 = {
    measureContentBox: vi.fn(() => ({ width: 640.5, height: 360.25 })),
    createResizeObserver: vi.fn((_window, callback) => {
      observerCallback = callback;
      return observer;
    }),
    createHostInput,
    createHostController: vi.fn(() => ({
      ok: true as const,
      controller: hostRecord.host,
    })),
  };
  const bridge = createLivePreviewExternalStoreBridgeV1();
  return {
    view,
    document,
    container,
    canvas,
    hostRecord,
    observer,
    dependencies,
    createHostInput,
    bridge,
    emit(entries: readonly PreviewResizeObserverEntryV1[]) {
      if (observerCallback === null) throw new Error("Observer not created.");
      observerCallback(entries);
    },
  };
}

describe("Task 8 content-box measurement", () => {
  it("subtracts border and padding while preserving fractional CSS pixels", () => {
    const viewport = measurePreviewContentBoxV1(
      { getBoundingClientRect: () => ({ width: 800.75, height: 600.5 }) },
      () => contentStyle(),
    );

    expect(viewport).toEqual({ width: 778.75, height: 580.5 });
  });

  it("clamps finite subtraction noise to zero", () => {
    const viewport = measurePreviewContentBoxV1(
      { getBoundingClientRect: () => ({ width: 1, height: 1 }) },
      () => contentStyle(),
    );

    expect(viewport).toEqual({ width: 0, height: 0 });
  });

  it("rejects non-finite rect and CSS values", () => {
    expect(() =>
      measurePreviewContentBoxV1(
        { getBoundingClientRect: () => ({ width: Number.NaN, height: 1 }) },
        () => contentStyle(),
      ),
    ).toThrow();
    expect(() =>
      measurePreviewContentBoxV1(
        { getBoundingClientRect: () => ({ width: 10, height: 10 }) },
        () => contentStyle({ paddingLeft: "auto" }),
      ),
    ).toThrow();
  });

  it("normalizes array, legacy-object, fallback and zero observations", () => {
    const target = {} as Element;
    expect(
      readPreviewContentBoxEntryV1({
        target,
        contentBoxSize: [{ inlineSize: 10.5, blockSize: 20.25 }],
        contentRect: { width: 1, height: 2 },
      }),
    ).toEqual({ width: 10.5, height: 20.25 });
    expect(
      readPreviewContentBoxEntryV1({
        target,
        contentBoxSize: { inlineSize: 30, blockSize: 40 },
        contentRect: { width: 1, height: 2 },
      }),
    ).toEqual({ width: 30, height: 40 });
    expect(
      readPreviewContentBoxEntryV1({
        target,
        contentRect: { width: 0, height: 0 },
      }),
    ).toEqual({ width: 0, height: 0 });
  });
});

describe("Task 8 lifecycle harness", () => {
  it("creates one host and observer after initial measurement", () => {
    const harness = createHarness();
    const mounted = mountLivePreviewV1({
      container: harness.container,
      canvas: harness.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: harness.bridge,
      dependencies: harness.dependencies,
    });

    expect(mounted.ok).toBe(true);
    expect(harness.dependencies.measureContentBox).toHaveBeenCalledOnce();
    expect(harness.dependencies.createHostController).toHaveBeenCalledOnce();
    expect(harness.dependencies.createResizeObserver).toHaveBeenCalledOnce();
    expect(harness.observer.observe).toHaveBeenCalledWith(harness.container, {
      box: "content-box",
    });
    expect(harness.bridge.getSnapshot()).toEqual({
      status: "ready",
      hostSnapshot: HOST_SNAPSHOT,
    });
  });

  it("deduplicates equal viewport, forwards zero and ignores stale callbacks", () => {
    const harness = createHarness();
    const mounted = mountLivePreviewV1({
      container: harness.container,
      canvas: harness.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: harness.bridge,
      dependencies: harness.dependencies,
    });
    if (!mounted.ok) throw new Error("Mount failed.");

    harness.emit([
      {
        target: harness.container,
        contentBoxSize: [{ inlineSize: 640.5, blockSize: 360.25 }],
        contentRect: { width: 0, height: 0 },
      },
    ]);
    expect(harness.hostRecord.host.setViewportSize).not.toHaveBeenCalled();

    harness.emit([
      {
        target: harness.container,
        contentRect: { width: 0, height: 0 },
      },
    ]);
    expect(harness.hostRecord.host.setViewportSize).toHaveBeenCalledWith({
      width: 0,
      height: 0,
    });

    mounted.handle.cleanup();
    harness.emit([
      {
        target: harness.container,
        contentRect: { width: 100, height: 100 },
      },
    ]);
    expect(harness.hostRecord.host.setViewportSize).toHaveBeenCalledTimes(1);
    expect(harness.observer.disconnect).toHaveBeenCalledOnce();
    expect(harness.hostRecord.host.dispose).toHaveBeenCalledOnce();
  });

  it("delegates document, quality and playback commands", () => {
    const harness = createHarness();
    const mounted = mountLivePreviewV1({
      container: harness.container,
      canvas: harness.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: harness.bridge,
      dependencies: harness.dependencies,
    });
    if (!mounted.ok) throw new Error("Mount failed.");

    mounted.handle.setDocument(
      DEFAULT_LIVE_PREVIEW_FIXTURE.template,
      DEFAULT_LIVE_PREVIEW_FIXTURE.runtimeContext,
    );
    mounted.handle.setQuality("low");
    mounted.handle.play();
    mounted.handle.pause();
    mounted.handle.replay();
    mounted.handle.seek(500);

    expect(harness.hostRecord.host.setDocument).toHaveBeenCalledOnce();
    expect(harness.hostRecord.host.setQuality).toHaveBeenCalledWith("low");
    expect(harness.hostRecord.host.play).toHaveBeenCalledOnce();
    expect(harness.hostRecord.host.pause).toHaveBeenCalledOnce();
    expect(harness.hostRecord.host.replay).toHaveBeenCalledOnce();
    expect(harness.hostRecord.host.seek).toHaveBeenCalledWith(500);
  });

  it("cleans a host when observer setup fails", () => {
    const harness = createHarness();
    const dependencies: LivePreviewMountDependenciesV1 = {
      ...harness.dependencies,
      createResizeObserver: () => {
        throw new Error("Unavailable");
      },
    };
    const mounted = mountLivePreviewV1({
      container: harness.container,
      canvas: harness.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: harness.bridge,
      dependencies,
    });

    expect(mounted).toMatchObject({
      ok: false,
      diagnostic: { code: "resize_observer_unavailable" },
    });
    expect(harness.hostRecord.host.dispose).toHaveBeenCalledOnce();
    expect(harness.bridge.getSnapshot()).toMatchObject({
      status: "error",
      diagnostic: { code: "resize_observer_unavailable" },
    });
  });

  it("unwinds the mounted host when observation throws", () => {
    const harness = createHarness();
    harness.observer.observe.mockImplementation(() => {
      throw new Error("Observe failed");
    });
    const mounted = mountLivePreviewV1({
      container: harness.container,
      canvas: harness.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: harness.bridge,
      dependencies: harness.dependencies,
    });

    expect(mounted).toMatchObject({
      ok: false,
      diagnostic: { code: "resize_observer_unavailable" },
    });
    expect(harness.observer.disconnect).toHaveBeenCalledOnce();
    expect(harness.hostRecord.host.dispose).toHaveBeenCalledOnce();
  });

  it("terminates the mount after a non-finite observer measurement", () => {
    const harness = createHarness();
    const mounted = mountLivePreviewV1({
      container: harness.container,
      canvas: harness.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: harness.bridge,
      dependencies: harness.dependencies,
    });
    if (!mounted.ok) throw new Error("Mount failed.");

    harness.emit([
      {
        target: harness.container,
        contentRect: { width: Number.NaN, height: 100 },
      },
    ]);

    expect(harness.bridge.getSnapshot()).toMatchObject({
      status: "error",
      diagnostic: { code: "viewport_measurement_failed" },
    });
    expect(harness.observer.disconnect).toHaveBeenCalledOnce();
    expect(harness.hostRecord.host.dispose).toHaveBeenCalledOnce();
  });

  it("cleans a host when subscription setup fails", () => {
    const harness = createHarness();
    harness.hostRecord.host.subscribe = vi.fn(() => {
      throw new Error("Subscription failed");
    });
    const mounted = mountLivePreviewV1({
      container: harness.container,
      canvas: harness.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: harness.bridge,
      dependencies: harness.dependencies,
    });

    expect(mounted).toMatchObject({
      ok: false,
      diagnostic: { code: "host_controller_creation_failed" },
    });
    expect(harness.hostRecord.host.dispose).toHaveBeenCalledOnce();
    expect(harness.dependencies.createResizeObserver).not.toHaveBeenCalled();
  });

  it("maps measurement and same-realm failures without creating a host", () => {
    const measurementHarness = createHarness();
    const measurementResult = mountLivePreviewV1({
      container: measurementHarness.container,
      canvas: measurementHarness.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: measurementHarness.bridge,
      dependencies: {
        ...measurementHarness.dependencies,
        measureContentBox: () => {
          throw new Error("Invalid");
        },
      },
    });
    expect(measurementResult).toMatchObject({
      ok: false,
      diagnostic: { code: "viewport_measurement_failed" },
    });
    expect(
      measurementHarness.dependencies.createHostController,
    ).not.toHaveBeenCalled();

    const realmHarness = createHarness();
    const otherDocument = {} as Document;
    const realmResult = mountLivePreviewV1({
      container: { ownerDocument: otherDocument } as HTMLElement,
      canvas: realmHarness.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: realmHarness.bridge,
      dependencies: realmHarness.dependencies,
    });
    expect(realmResult).toMatchObject({
      ok: false,
      diagnostic: { code: "host_controller_creation_failed" },
    });
  });

  it("sanitizes hostile ownerDocument access as a same-realm creation failure", () => {
    const harness = createHarness();
    const canvas = Object.create(null) as HTMLCanvasElement;
    Object.defineProperty(canvas, "ownerDocument", {
      get() {
        throw new Error("private realm detail");
      },
    });

    const mounted = mountLivePreviewV1({
      container: harness.container,
      canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: harness.bridge,
      dependencies: harness.dependencies,
    });

    expect(mounted).toEqual({
      ok: false,
      diagnostic: {
        domain: "integration",
        code: "host_controller_creation_failed",
        path: null,
        message: "Preview controller creation failed.",
      },
    });
    expect(JSON.stringify(mounted)).not.toContain("private realm detail");
    expect(harness.dependencies.createHostController).not.toHaveBeenCalled();
  });

  it("proves Strict Mode-equivalent mount A cleanup A mount B", () => {
    const mountA = createHarness();
    const resultA = mountLivePreviewV1({
      container: mountA.container,
      canvas: mountA.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: mountA.bridge,
      dependencies: mountA.dependencies,
    });
    if (!resultA.ok) throw new Error("Mount A failed.");
    resultA.handle.cleanup();

    const mountB = createHarness();
    const resultB = mountLivePreviewV1({
      container: mountB.container,
      canvas: mountB.canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge: mountB.bridge,
      dependencies: mountB.dependencies,
    });
    if (!resultB.ok) throw new Error("Mount B failed.");

    mountA.emit([
      {
        target: mountA.container,
        contentRect: { width: 111, height: 222 },
      },
    ]);
    expect(mountA.hostRecord.host.setViewportSize).not.toHaveBeenCalled();
    expect(mountB.hostRecord.host.setViewportSize).not.toHaveBeenCalled();
    expect(mountA.hostRecord.host.dispose).toHaveBeenCalledOnce();
    expect(mountB.hostRecord.host.dispose).not.toHaveBeenCalled();

    resultB.handle.cleanup();
  });

  it("detaches bridge publications from an old host", () => {
    const bridge = createLivePreviewExternalStoreBridgeV1();
    const first = createFakeHost();
    const second = createFakeHost();
    const listener = vi.fn();
    bridge.subscribe(listener);

    bridge.attachHost(first.host);
    bridge.detachHost();
    bridge.attachHost(second.host);
    for (const notify of first.listeners) notify();

    expect(bridge.getSnapshot()).toEqual({
      status: "ready",
      hostSnapshot: HOST_SNAPSHOT,
    });
    expect(first.listeners.size).toBe(0);
    expect(second.listeners.size).toBe(1);
  });

  it("keeps repeated mount, resize and fixture churn bounded", () => {
    for (let mountIndex = 0; mountIndex < 32; mountIndex += 1) {
      const harness = createHarness();
      const mounted = mountLivePreviewV1({
        container: harness.container,
        canvas: harness.canvas,
        fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
        bridge: harness.bridge,
        dependencies: harness.dependencies,
      });
      if (!mounted.ok) throw new Error("Mount failed.");

      for (let iteration = 0; iteration < 32; iteration += 1) {
        const fixture = LIVE_PREVIEW_FIXTURES[iteration % 3]!;
        expect(
          mounted.handle.setDocument(fixture.template, fixture.runtimeContext),
        ).toEqual({ ok: true });
        harness.emit([
          {
            target: harness.container,
            contentBoxSize: {
              inlineSize: iteration % 4 === 0 ? 0 : 400 + iteration,
              blockSize: iteration % 5 === 0 ? 0 : 300 + iteration,
            },
            contentRect: { width: 1, height: 1 },
          },
        ]);
      }

      expect(harness.dependencies.createHostController).toHaveBeenCalledOnce();
      expect(harness.dependencies.createResizeObserver).toHaveBeenCalledOnce();
      expect(harness.hostRecord.host.setDocument).toHaveBeenCalledTimes(32);
      expect(harness.hostRecord.host.setViewportSize).toHaveBeenCalledTimes(32);
      mounted.handle.cleanup();
      mounted.handle.cleanup();
      expect(harness.observer.disconnect).toHaveBeenCalledOnce();
      expect(harness.hostRecord.host.dispose).toHaveBeenCalledOnce();
    }
  });
});

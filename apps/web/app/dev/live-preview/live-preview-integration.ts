import {
  createBrowserCanvasSurfaceFactoryV1,
  createBrowserDisplayCanvasTargetV1,
  createBrowserLivePreviewHostControllerV1,
  createBrowserPreviewResourceSessionV1,
  createDocumentBrowserResourceEnvironmentV1,
  createDocumentCanvasEnvironmentV1,
  type BrowserLivePreviewCommandResultV1,
  type BrowserLivePreviewDiagnosticV1,
  type BrowserLivePreviewHostControllerInputV1,
  type BrowserLivePreviewHostControllerV1,
  type BrowserLivePreviewHostCreateResultV1,
  type BrowserLivePreviewHostSnapshotV1,
  type BrowserLivePreviewQualityV1,
  type BrowserLivePreviewViewportV1,
} from "@app-promo/browser-live-preview";
import type { TemplateRuntimeContextV1 } from "@app-promo/template-engine";
import type { TemplateV1 } from "@app-promo/template-schema";

import type { LivePreviewFixtureDefinitionV1 } from "./live-preview-fixtures";

type PreviewTemplateV1 = TemplateV1;
type PreviewRuntimeContextV1 = TemplateRuntimeContextV1;

export type LivePreviewIntegrationDiagnosticCodeV1 =
  | "resize_observer_unavailable"
  | "viewport_measurement_failed"
  | "host_controller_creation_failed";

export interface LivePreviewIntegrationDiagnosticV1 {
  readonly domain: "integration";
  readonly code: LivePreviewIntegrationDiagnosticCodeV1;
  readonly path: null;
  readonly message: string;
}

export type LivePreviewDisplayDiagnosticV1 =
  LivePreviewIntegrationDiagnosticV1 | BrowserLivePreviewDiagnosticV1;

export type LivePreviewIntegrationSnapshotV1 =
  | { readonly status: "initializing" }
  | {
      readonly status: "ready";
      readonly hostSnapshot: BrowserLivePreviewHostSnapshotV1;
    }
  | {
      readonly status: "error";
      readonly diagnostic: LivePreviewDisplayDiagnosticV1;
    };

const INITIALIZING_SNAPSHOT = Object.freeze({
  status: "initializing" as const,
});

function integrationDiagnostic(
  code: LivePreviewIntegrationDiagnosticCodeV1,
): LivePreviewIntegrationDiagnosticV1 {
  const messages: Readonly<
    Record<LivePreviewIntegrationDiagnosticCodeV1, string>
  > = {
    resize_observer_unavailable: "Preview viewport observation is unavailable.",
    viewport_measurement_failed: "Preview viewport measurement failed.",
    host_controller_creation_failed: "Preview controller creation failed.",
  };
  return Object.freeze({
    domain: "integration" as const,
    code,
    path: null,
    message: messages[code],
  });
}

export interface LivePreviewExternalStoreBridgeV1 {
  getSnapshot(): LivePreviewIntegrationSnapshotV1;
  getServerSnapshot(): LivePreviewIntegrationSnapshotV1;
  subscribe(listener: () => void): () => void;
  attachHost(controller: BrowserLivePreviewHostControllerV1): void;
  detachHost(): void;
  publishError(diagnostic: LivePreviewDisplayDiagnosticV1): void;
}

export function createLivePreviewExternalStoreBridgeV1(): LivePreviewExternalStoreBridgeV1 {
  let snapshot: LivePreviewIntegrationSnapshotV1 = INITIALIZING_SNAPSHOT;
  let host: BrowserLivePreviewHostControllerV1 | null = null;
  let unsubscribeHost: (() => void) | null = null;
  const listeners = new Set<() => void>();

  const publish = (next: LivePreviewIntegrationSnapshotV1): void => {
    if (snapshot === next) return;
    snapshot = next;
    const currentListeners = Array.from(listeners);
    for (const listener of currentListeners) {
      try {
        listener();
      } catch {
        // A React consumer cannot prevent other subscribers from observing state.
      }
    }
  };

  const publishHostSnapshot = (): void => {
    if (host === null) return;
    publish(
      Object.freeze({
        status: "ready" as const,
        hostSnapshot: host.getSnapshot(),
      }),
    );
  };

  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => INITIALIZING_SNAPSHOT,
    subscribe(listener) {
      listeners.add(listener);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        listeners.delete(listener);
      };
    },
    attachHost(controller) {
      unsubscribeHost?.();
      unsubscribeHost = null;
      host = controller;
      try {
        unsubscribeHost = controller.subscribe(publishHostSnapshot);
        publishHostSnapshot();
      } catch (error: unknown) {
        try {
          unsubscribeHost?.();
        } finally {
          unsubscribeHost = null;
          host = null;
        }
        throw error;
      }
    },
    detachHost() {
      unsubscribeHost?.();
      unsubscribeHost = null;
      host = null;
      publish(INITIALIZING_SNAPSHOT);
    },
    publishError(diagnostic) {
      publish(Object.freeze({ status: "error" as const, diagnostic }));
    },
  };
}

export interface PreviewContentBoxStyleV1 {
  readonly borderLeftWidth: string;
  readonly borderRightWidth: string;
  readonly borderTopWidth: string;
  readonly borderBottomWidth: string;
  readonly paddingLeft: string;
  readonly paddingRight: string;
  readonly paddingTop: string;
  readonly paddingBottom: string;
}

export interface PreviewContentBoxElementV1 {
  getBoundingClientRect(): Pick<DOMRect, "width" | "height">;
}

function parseCssPixels(value: string): number {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) throw new Error("Invalid CSS pixel value.");
  return parsed;
}

export function measurePreviewContentBoxV1(
  element: PreviewContentBoxElementV1,
  getStyle: (element: PreviewContentBoxElementV1) => PreviewContentBoxStyleV1,
): BrowserLivePreviewViewportV1 {
  const rect = element.getBoundingClientRect();
  const style = getStyle(element);
  const horizontal =
    parseCssPixels(style.borderLeftWidth) +
    parseCssPixels(style.borderRightWidth) +
    parseCssPixels(style.paddingLeft) +
    parseCssPixels(style.paddingRight);
  const vertical =
    parseCssPixels(style.borderTopWidth) +
    parseCssPixels(style.borderBottomWidth) +
    parseCssPixels(style.paddingTop) +
    parseCssPixels(style.paddingBottom);
  if (!Number.isFinite(rect.width) || !Number.isFinite(rect.height)) {
    throw new Error("Invalid preview viewport measurement.");
  }
  return Object.freeze({
    width: Math.max(0, rect.width - horizontal),
    height: Math.max(0, rect.height - vertical),
  });
}

export interface PreviewResizeObserverEntryV1 {
  readonly contentBoxSize?:
    | Readonly<{ readonly inlineSize: number; readonly blockSize: number }>
    | readonly Readonly<{
        readonly inlineSize: number;
        readonly blockSize: number;
      }>[];
  readonly contentRect: Readonly<{
    readonly width: number;
    readonly height: number;
  }>;
  readonly target: Element;
}

export function readPreviewContentBoxEntryV1(
  entry: PreviewResizeObserverEntryV1,
): BrowserLivePreviewViewportV1 {
  const contentBox = Array.isArray(entry.contentBoxSize)
    ? entry.contentBoxSize[0]
    : entry.contentBoxSize;
  const width = contentBox?.inlineSize ?? entry.contentRect.width;
  const height = contentBox?.blockSize ?? entry.contentRect.height;
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    throw new Error("Invalid preview viewport observation.");
  }
  return Object.freeze({ width, height });
}

interface PreviewResizeObserverV1 {
  observe(target: Element, options: ResizeObserverOptions): void;
  disconnect(): void;
}

interface CreateHostInputV1 {
  readonly canvas: HTMLCanvasElement;
  readonly document: Document;
  readonly window: Window;
  readonly fixture: LivePreviewFixtureDefinitionV1;
  readonly initialViewport: BrowserLivePreviewViewportV1;
}

export interface LivePreviewMountDependenciesV1 {
  readonly measureContentBox: (
    element: HTMLElement,
    window: Window,
  ) => BrowserLivePreviewViewportV1;
  readonly createResizeObserver: (
    window: Window,
    callback: (entries: readonly PreviewResizeObserverEntryV1[]) => void,
  ) => PreviewResizeObserverV1;
  readonly createHostInput: (
    input: CreateHostInputV1,
  ) => BrowserLivePreviewHostControllerInputV1;
  readonly createHostController: (
    input: BrowserLivePreviewHostControllerInputV1,
  ) => BrowserLivePreviewHostCreateResultV1;
}

function createBrowserSchedulerEnvironment(
  window: Window,
  document: Document,
): BrowserLivePreviewHostControllerInputV1["playback"]["schedulerEnvironment"] {
  return {
    nowMonotonicMs: () => window.performance.now(),
    requestAnimationFrame: (callback) => window.requestAnimationFrame(callback),
    cancelAnimationFrame: (handle) => window.cancelAnimationFrame(handle),
    getVisibilityState: () =>
      document.visibilityState === "hidden" ? "hidden" : "visible",
    subscribeVisibilityChange(listener) {
      const handleVisibility = (event: Event): void => {
        listener({
          visibilityState:
            document.visibilityState === "hidden" ? "hidden" : "visible",
          timestampMs: event.timeStamp,
        });
      };
      document.addEventListener("visibilitychange", handleVisibility);
      return () =>
        document.removeEventListener("visibilitychange", handleVisibility);
    },
  };
}

function createBrowserHostEnvironment(
  window: Window,
): BrowserLivePreviewHostControllerInputV1["environment"] {
  return {
    getHardwareConcurrency() {
      try {
        return window.navigator.hardwareConcurrency;
      } catch {
        return undefined;
      }
    },
    createReducedMotionQuery() {
      let query: MediaQueryList;
      try {
        query = window.matchMedia("(prefers-reduced-motion: reduce)");
      } catch {
        return null;
      }
      if (
        typeof query.addEventListener !== "function" ||
        typeof query.removeEventListener !== "function"
      ) {
        return null;
      }
      return {
        getPreference: () => (query.matches ? "reduce" : "no-preference"),
        subscribe(listener) {
          const handleChange = (event: MediaQueryListEvent): void =>
            listener(event.matches ? "reduce" : "no-preference");
          query.addEventListener("change", handleChange);
          return () => query.removeEventListener("change", handleChange);
        },
      };
    },
  };
}

function createDefaultHostInput(
  input: CreateHostInputV1,
): BrowserLivePreviewHostControllerInputV1 {
  const realm = input.window as Window & typeof globalThis;
  const canvasEnvironment = createDocumentCanvasEnvironmentV1(input.document);
  const targetResult = createBrowserDisplayCanvasTargetV1(input.canvas);
  if (!targetResult.ok) {
    throw new Error("Preview display Canvas is unavailable.");
  }
  const FontFaceConstructor = realm.FontFace as unknown as new (
    family: string,
    source: string | BufferSource,
  ) => FontFace;
  const resourceEnvironment = createDocumentBrowserResourceEnvironmentV1({
    document: input.document,
    objectUrl: realm.URL,
    FontFaceConstructor,
  });
  return {
    initialViewport: input.initialViewport,
    environment: createBrowserHostEnvironment(input.window),
    playback: {
      template: input.fixture.template,
      runtimeContext: input.fixture.runtimeContext,
      target: { ...targetResult.value, canvas: input.canvas },
      surfaceFactory: createBrowserCanvasSurfaceFactoryV1(canvasEnvironment),
      resourceSession:
        createBrowserPreviewResourceSessionV1(resourceEnvironment),
      schedulerEnvironment: createBrowserSchedulerEnvironment(
        input.window,
        input.document,
      ),
    },
  };
}

const DEFAULT_DEPENDENCIES: LivePreviewMountDependenciesV1 = {
  measureContentBox: (element, window) =>
    measurePreviewContentBoxV1(element, (target) =>
      window.getComputedStyle(target as Element),
    ),
  createResizeObserver(window, callback) {
    const Constructor = (window as Window & typeof globalThis).ResizeObserver;
    if (typeof Constructor !== "function") {
      throw new Error("ResizeObserver is unavailable.");
    }
    return new Constructor((entries: ResizeObserverEntry[]) =>
      callback(entries as unknown as readonly PreviewResizeObserverEntryV1[]),
    );
  },
  createHostInput: createDefaultHostInput,
  createHostController: createBrowserLivePreviewHostControllerV1,
};

export interface LivePreviewMountHandleV1 {
  setDocument(
    template: PreviewTemplateV1,
    runtimeContext: PreviewRuntimeContextV1,
  ): BrowserLivePreviewCommandResultV1;
  setQuality(
    quality: BrowserLivePreviewQualityV1,
  ): BrowserLivePreviewCommandResultV1;
  play(): BrowserLivePreviewCommandResultV1;
  pause(): BrowserLivePreviewCommandResultV1;
  replay(): BrowserLivePreviewCommandResultV1;
  seek(timeMs: number): BrowserLivePreviewCommandResultV1;
  cleanup(): void;
}

export type LivePreviewMountResultV1 =
  | { readonly ok: true; readonly handle: LivePreviewMountHandleV1 }
  | { readonly ok: false; readonly diagnostic: LivePreviewDisplayDiagnosticV1 };

export interface MountLivePreviewInputV1 {
  readonly container: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly fixture: LivePreviewFixtureDefinitionV1;
  readonly bridge: LivePreviewExternalStoreBridgeV1;
  readonly dependencies?: LivePreviewMountDependenciesV1;
}

export function mountLivePreviewV1(
  input: MountLivePreviewInputV1,
): LivePreviewMountResultV1 {
  const dependencies = input.dependencies ?? DEFAULT_DEPENDENCIES;
  let active = true;
  let observer: PreviewResizeObserverV1 | null = null;
  let controller: BrowserLivePreviewHostControllerV1 | null = null;
  let bridgeAttached = false;
  let lastViewport: BrowserLivePreviewViewportV1 | null = null;

  const cleanup = (): void => {
    if (!active) return;
    active = false;
    try {
      observer?.disconnect();
    } catch {
      // Cleanup is best-effort and must continue to the owned host.
    }
    observer = null;
    if (bridgeAttached) {
      input.bridge.detachHost();
      bridgeAttached = false;
    }
    controller?.dispose();
    controller = null;
  };

  const fail = (
    diagnostic: LivePreviewDisplayDiagnosticV1,
  ): LivePreviewMountResultV1 => {
    cleanup();
    input.bridge.publishError(diagnostic);
    return Object.freeze({ ok: false as const, diagnostic });
  };

  let document: Document;
  let window: Window | null;
  let sameRealm: boolean;
  try {
    document = input.canvas.ownerDocument;
    window = document.defaultView;
    sameRealm = input.container.ownerDocument === document;
  } catch {
    return fail(integrationDiagnostic("host_controller_creation_failed"));
  }
  if (window === null || !sameRealm) {
    return fail(integrationDiagnostic("host_controller_creation_failed"));
  }

  let initialViewport: BrowserLivePreviewViewportV1;
  try {
    initialViewport = dependencies.measureContentBox(input.container, window);
    if (
      !Number.isFinite(initialViewport.width) ||
      !Number.isFinite(initialViewport.height)
    ) {
      return fail(integrationDiagnostic("viewport_measurement_failed"));
    }
  } catch {
    return fail(integrationDiagnostic("viewport_measurement_failed"));
  }
  lastViewport = initialViewport;

  let hostInput: BrowserLivePreviewHostControllerInputV1;
  try {
    hostInput = dependencies.createHostInput({
      canvas: input.canvas,
      document,
      window,
      fixture: input.fixture,
      initialViewport,
    });
  } catch {
    return fail(integrationDiagnostic("host_controller_creation_failed"));
  }

  let hostResult: BrowserLivePreviewHostCreateResultV1;
  try {
    hostResult = dependencies.createHostController(hostInput);
  } catch {
    hostInput.playback.resourceSession.dispose();
    return fail(integrationDiagnostic("host_controller_creation_failed"));
  }
  if (!hostResult.ok) {
    hostInput.playback.resourceSession.dispose();
    return fail(hostResult.diagnostic);
  }
  controller = hostResult.controller;
  try {
    input.bridge.attachHost(controller);
    bridgeAttached = true;
  } catch {
    return fail(integrationDiagnostic("host_controller_creation_failed"));
  }

  const failAfterMount = (
    diagnostic: LivePreviewIntegrationDiagnosticV1,
  ): void => {
    cleanup();
    input.bridge.publishError(diagnostic);
  };

  try {
    observer = dependencies.createResizeObserver(window, (entries) => {
      if (!active || controller === null) return;
      const entry = entries.find(
        (candidate) => candidate.target === input.container,
      );
      if (entry === undefined) return;
      let viewport: BrowserLivePreviewViewportV1;
      try {
        viewport = readPreviewContentBoxEntryV1(entry);
      } catch {
        failAfterMount(integrationDiagnostic("viewport_measurement_failed"));
        return;
      }
      if (
        lastViewport?.width === viewport.width &&
        lastViewport.height === viewport.height
      ) {
        return;
      }
      lastViewport = viewport;
      const result = controller.setViewportSize(viewport);
      if (!result.ok) {
        cleanup();
        input.bridge.publishError(result.diagnostic);
      }
    });
    observer.observe(input.container, { box: "content-box" });
  } catch {
    return fail(integrationDiagnostic("resize_observer_unavailable"));
  }

  const requireController = (): BrowserLivePreviewHostControllerV1 | null =>
    active ? controller : null;
  const disposedResult = (): BrowserLivePreviewCommandResultV1 => ({
    ok: false,
    diagnostic: {
      domain: "disposed",
      code: "controller_disposed",
      path: null,
      message: "The Browser Live Preview controller is disposed.",
    },
  });

  const handle: LivePreviewMountHandleV1 = {
    setDocument(template, runtimeContext) {
      return (
        requireController()?.setDocument(template, runtimeContext) ??
        disposedResult()
      );
    },
    setQuality(quality) {
      return requireController()?.setQuality(quality) ?? disposedResult();
    },
    play() {
      return requireController()?.play() ?? disposedResult();
    },
    pause() {
      return requireController()?.pause() ?? disposedResult();
    },
    replay() {
      return requireController()?.replay() ?? disposedResult();
    },
    seek(timeMs) {
      return requireController()?.seek(timeMs) ?? disposedResult();
    },
    cleanup,
  };

  return Object.freeze({ ok: true as const, handle });
}

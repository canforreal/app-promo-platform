import {
  compileTemplateV1,
  getCompiledTemplateDurationMsV1,
  resolveSceneGraphAtTime,
  type CompiledTemplateV1,
  type CompileTemplateV1Input,
  type TemplateEngineError,
  type TemplateRuntimeContextV1,
} from "@app-promo/template-engine";
import {
  renderSceneGraphToCanvasV1,
  type SceneRendererErrorCodeV1,
  type SceneRendererErrorV1,
  type SceneRendererRenderInputV1,
  type SceneRendererRenderReceiptV1,
  type SceneRendererSurfaceFactoryV1,
} from "@app-promo/scene-renderer";

import { ensureBrowserCanvasBackingSizeV1 } from "./canvas-foundation.js";
import type { BrowserPreviewDisplayTargetV1 } from "./contracts.js";
import type { BrowserPreviewResourceSessionV1 } from "./resource-contracts.js";

type TemplateV1 = CompileTemplateV1Input["template"];

export type BrowserLivePreviewDiagnosticDomainV1 =
  | "engine_compile"
  | "engine_resolve"
  | "renderer"
  | "browser_resource"
  | "capability"
  | "controller_input"
  | "disposed";

export interface BrowserLivePreviewDiagnosticV1 {
  readonly domain: BrowserLivePreviewDiagnosticDomainV1;
  readonly code: string;
  readonly path: readonly (string | number)[] | null;
  readonly message: string;
}

export type BrowserLivePreviewCommandResultV1 =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly diagnostic: BrowserLivePreviewDiagnosticV1;
    };

export type BrowserLivePreviewRenderStatusV1 =
  "updating" | "ready" | "error" | "disposed";

export interface BrowserLivePreviewRenderedFrameV1 {
  readonly documentRevision: number;
  readonly timeMs: number;
  readonly receipt: SceneRendererRenderReceiptV1;
}

export interface BrowserLivePreviewRenderSnapshotV1 {
  readonly status: BrowserLivePreviewRenderStatusV1;
  readonly documentRevision: number;
  readonly intendedTimeMs: number;
  readonly totalDurationMs: number | null;
  readonly lastRenderedFrame: BrowserLivePreviewRenderedFrameV1 | null;
  readonly diagnostic: BrowserLivePreviewDiagnosticV1 | null;
}

export interface BrowserLivePreviewControllerV1 {
  getSnapshot(): BrowserLivePreviewRenderSnapshotV1;
  subscribe(listener: () => void): () => void;
  setDocument(
    template: TemplateV1,
    runtimeContext: TemplateRuntimeContextV1,
  ): BrowserLivePreviewCommandResultV1;
  requestRenderAtTime(timeMs: number): BrowserLivePreviewCommandResultV1;
  retry(): BrowserLivePreviewCommandResultV1;
  dispose(): BrowserLivePreviewCommandResultV1;
}

export interface CreateBrowserLivePreviewControllerInputV1 {
  readonly template: TemplateV1;
  readonly runtimeContext: TemplateRuntimeContextV1;
  readonly target: BrowserPreviewDisplayTargetV1 & {
    readonly canvas: HTMLCanvasElement;
  };
  readonly surfaceFactory: SceneRendererSurfaceFactoryV1;
  readonly resourceSession: BrowserPreviewResourceSessionV1;
}

interface RenderIntentV1 {
  readonly generation: number;
  readonly documentRevision: number;
  readonly timeMs: number;
  readonly normalizeReplacementTime: boolean;
}

interface ActiveIntentV1 {
  readonly generation: number;
  readonly abortController: AbortController;
}

const COMMAND_OK = Object.freeze({ ok: true as const });

const RENDERER_DOMAIN: Readonly<
  Record<
    SceneRendererErrorCodeV1,
    "renderer" | "browser_resource" | "capability" | "control_flow"
  >
> = {
  invalid_scene_graph: "renderer",
  invalid_render_target: "capability",
  resource_unavailable: "browser_resource",
  resource_type_mismatch: "browser_resource",
  font_unavailable: "browser_resource",
  video_frame_unavailable: "browser_resource",
  unsafe_canvas_resource: "browser_resource",
  unsupported_canvas_environment: "capability",
  render_cancelled: "control_flow",
  effect_complexity_exceeded: "renderer",
  renderer_invariant_violation: "renderer",
};

function isObject(value: unknown): value is object {
  return typeof value === "object" && value !== null;
}

function freezeDiagnostic(
  diagnostic: BrowserLivePreviewDiagnosticV1,
): BrowserLivePreviewDiagnosticV1 {
  return Object.freeze({
    domain: diagnostic.domain,
    code: diagnostic.code,
    path:
      diagnostic.path === null
        ? null
        : Object.freeze(Array.from(diagnostic.path)),
    message: diagnostic.message,
  });
}

function controllerDiagnostic(
  domain: "controller_input" | "disposed" | "browser_resource" | "renderer",
  code: string,
  message: string,
  path: readonly (string | number)[] | null = null,
): BrowserLivePreviewDiagnosticV1 {
  return freezeDiagnostic({ domain, code, path, message });
}

function engineDiagnostic(
  domain: "engine_compile" | "engine_resolve",
  errors: readonly TemplateEngineError[],
): BrowserLivePreviewDiagnosticV1 {
  const error = errors[0];
  return freezeDiagnostic({
    domain,
    code: error?.code ?? "engine_invariant_violation",
    path: error?.path ?? null,
    message: error?.message ?? "The Template Engine could not complete safely.",
  });
}

function rendererDiagnostic(
  error: SceneRendererErrorV1,
): BrowserLivePreviewDiagnosticV1 | null {
  const domain = RENDERER_DOMAIN[error.code];
  if (domain === "control_flow") return null;
  return freezeDiagnostic({
    domain,
    code: error.code,
    path: error.path,
    message: error.message,
  });
}

function freezeFrame(
  documentRevision: number,
  timeMs: number,
  receipt: SceneRendererRenderReceiptV1,
): BrowserLivePreviewRenderedFrameV1 {
  return Object.freeze({
    documentRevision,
    timeMs,
    receipt: Object.freeze({ ...receipt }),
  });
}

function freezeSnapshot(
  snapshot: BrowserLivePreviewRenderSnapshotV1,
): BrowserLivePreviewRenderSnapshotV1 {
  return Object.freeze({ ...snapshot });
}

export function createBrowserLivePreviewControllerV1(
  input: CreateBrowserLivePreviewControllerInputV1,
): BrowserLivePreviewControllerV1 {
  let template = input.template;
  let runtimeContext = input.runtimeContext;
  let documentRevision = 1;
  let generation = 0;
  let compiled: CompiledTemplateV1 | null = null;
  let compiledRevision: number | null = null;
  let active: ActiveIntentV1 | null = null;
  let pending: RenderIntentV1 | null = null;
  let drainScheduled = false;
  let disposed = false;
  const listeners = new Set<() => void>();
  const notificationQueue: Array<readonly (() => void)[]> = [];
  let notifying = false;

  let snapshot = freezeSnapshot({
    status: "updating",
    documentRevision,
    intendedTimeMs: 0,
    totalDurationMs: null,
    lastRenderedFrame: null,
    diagnostic: null,
  });

  const publish = (
    next: BrowserLivePreviewRenderSnapshotV1,
  ): BrowserLivePreviewRenderSnapshotV1 => {
    if (
      next.status === snapshot.status &&
      next.documentRevision === snapshot.documentRevision &&
      next.intendedTimeMs === snapshot.intendedTimeMs &&
      next.totalDurationMs === snapshot.totalDurationMs &&
      next.lastRenderedFrame === snapshot.lastRenderedFrame &&
      next.diagnostic === snapshot.diagnostic
    ) {
      return snapshot;
    }
    snapshot = freezeSnapshot(next);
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
              // Consumer failures cannot change controller state or stop the batch.
            }
          }
          batch = notificationQueue.shift();
        }
      } finally {
        notifying = false;
      }
    }
    return snapshot;
  };

  const isCurrent = (intent: RenderIntentV1): boolean =>
    !disposed &&
    intent.generation === generation &&
    intent.documentRevision === documentRevision;

  const publishFailure = (
    intent: RenderIntentV1,
    diagnostic: BrowserLivePreviewDiagnosticV1,
    clearLastFrame = false,
  ): void => {
    if (!isCurrent(intent)) return;
    publish({
      ...snapshot,
      status: "error",
      diagnostic,
      lastRenderedFrame: clearLastFrame ? null : snapshot.lastRenderedFrame,
    });
  };

  const runIntent = async (
    intent: RenderIntentV1,
    abortController: AbortController,
  ): Promise<void> => {
    let currentCompiled =
      compiledRevision === intent.documentRevision ? compiled : null;
    let compiledNow = false;

    if (currentCompiled === null) {
      let compileResult;
      try {
        compileResult = compileTemplateV1({ template, runtimeContext });
      } catch {
        publishFailure(
          intent,
          freezeDiagnostic({
            domain: "engine_compile",
            code: "engine_invariant_violation",
            path: null,
            message: "The Template Engine could not complete safely.",
          }),
        );
        return;
      }
      if (!compileResult.ok) {
        publishFailure(
          intent,
          engineDiagnostic("engine_compile", compileResult.errors),
        );
        return;
      }
      if (!isCurrent(intent)) return;
      currentCompiled = compileResult.value;
      compiled = currentCompiled;
      compiledRevision = intent.documentRevision;
      compiledNow = true;
    }

    const totalDurationMs = getCompiledTemplateDurationMsV1(currentCompiled);
    const normalizedTime = intent.normalizeReplacementTime
      ? Math.min(intent.timeMs, totalDurationMs)
      : intent.timeMs;
    if (compiledNow) {
      publish({
        ...snapshot,
        intendedTimeMs: normalizedTime,
        totalDurationMs,
      });
    }
    if (!isCurrent(intent)) return;
    if (normalizedTime > totalDurationMs) {
      publishFailure(
        intent,
        controllerDiagnostic(
          "controller_input",
          "invalid_time",
          "Preview time exceeds the current document duration.",
          ["timeMs"],
        ),
      );
      return;
    }
    intent = { ...intent, timeMs: normalizedTime };

    let resolved;
    try {
      resolved = resolveSceneGraphAtTime({
        compiled: currentCompiled,
        timeMs: intent.timeMs,
      });
    } catch {
      publishFailure(
        intent,
        freezeDiagnostic({
          domain: "engine_resolve",
          code: "engine_invariant_violation",
          path: null,
          message: "The Template Engine could not resolve the preview safely.",
        }),
      );
      return;
    }
    if (!resolved.ok) {
      publishFailure(
        intent,
        engineDiagnostic("engine_resolve", resolved.errors),
      );
      return;
    }
    if (!isCurrent(intent)) return;

    const backing = ensureBrowserCanvasBackingSizeV1(
      input.target.canvas,
      resolved.value.canvas.width,
      resolved.value.canvas.height,
    );
    if (!backing.ok) {
      publishFailure(
        intent,
        freezeDiagnostic({
          domain: "capability",
          code: backing.error.code,
          path: null,
          message: backing.error.message,
        }),
      );
      return;
    }
    if (backing.value.resized) {
      publish({ ...snapshot, lastRenderedFrame: null });
      if (!isCurrent(intent)) return;
    }

    let scope;
    try {
      scope = input.resourceSession.createRenderResourceScope();
    } catch {
      publishFailure(
        intent,
        controllerDiagnostic(
          "browser_resource",
          "resource_unavailable",
          "Browser preview resources are unavailable.",
        ),
      );
      return;
    }

    let renderResult;
    try {
      const renderInput: SceneRendererRenderInputV1 = Object.freeze({
        graph: resolved.value,
        target: input.target,
        resourceProvider: scope.resourceProvider,
        surfaceFactory: input.surfaceFactory,
        signal: abortController.signal,
      });
      renderResult = await renderSceneGraphToCanvasV1(renderInput);
    } catch {
      renderResult = {
        ok: false as const,
        error: {
          code: "renderer_invariant_violation" as const,
          path: null,
          message: "The renderer could not complete safely.",
        },
      };
    } finally {
      scope.settle();
    }

    if (!isCurrent(intent)) return;
    if (!renderResult.ok) {
      const diagnostic = rendererDiagnostic(renderResult.error);
      if (diagnostic === null) return;
      publishFailure(
        intent,
        diagnostic,
        renderResult.error.code === "renderer_invariant_violation",
      );
      return;
    }

    publish({
      ...snapshot,
      status: "ready",
      diagnostic: null,
      lastRenderedFrame: freezeFrame(
        intent.documentRevision,
        intent.timeMs,
        renderResult.value,
      ),
    });
  };

  const drain = (): void => {
    drainScheduled = false;
    if (disposed || active !== null || pending === null) return;
    const intent = pending;
    pending = null;
    const abortController = new AbortController();
    active = {
      generation: intent.generation,
      abortController,
    };
    void runIntent(intent, abortController).finally(() => {
      if (active?.generation === intent.generation) active = null;
      if (pending !== null && !disposed) scheduleDrain();
    });
  };

  const scheduleDrain = (): void => {
    if (drainScheduled || active !== null || disposed) return;
    drainScheduled = true;
    queueMicrotask(drain);
  };

  const enqueue = (timeMs: number, normalizeReplacementTime: boolean): void => {
    generation += 1;
    const intent: RenderIntentV1 = {
      generation,
      documentRevision,
      timeMs,
      normalizeReplacementTime,
    };
    pending = intent;
    active?.abortController.abort();
    scheduleDrain();
  };

  const reject = (
    diagnostic: BrowserLivePreviewDiagnosticV1,
  ): BrowserLivePreviewCommandResultV1 =>
    Object.freeze({ ok: false as const, diagnostic });

  const disposedResult = (): BrowserLivePreviewCommandResultV1 =>
    reject(
      controllerDiagnostic(
        "disposed",
        "controller_disposed",
        "The Browser Live Preview controller is disposed.",
      ),
    );

  enqueue(0, false);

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

    setDocument(nextTemplate, nextRuntimeContext) {
      if (disposed) return disposedResult();
      if (!isObject(nextTemplate) || !isObject(nextRuntimeContext)) {
        return reject(
          controllerDiagnostic(
            "controller_input",
            "invalid_controller_input",
            "The preview document input is invalid.",
          ),
        );
      }
      template = nextTemplate;
      runtimeContext = nextRuntimeContext;
      documentRevision += 1;
      compiled = null;
      compiledRevision = null;
      const preservedTimeMs = snapshot.intendedTimeMs;
      enqueue(preservedTimeMs, true);
      publish({
        ...snapshot,
        status: "updating",
        documentRevision,
        totalDurationMs: null,
        diagnostic: null,
      });
      return COMMAND_OK;
    },

    requestRenderAtTime(timeMs) {
      if (disposed) return disposedResult();
      if (!Number.isFinite(timeMs) || timeMs < 0) {
        return reject(
          controllerDiagnostic(
            "controller_input",
            "invalid_time",
            "Preview time must be finite and non-negative.",
            ["timeMs"],
          ),
        );
      }
      if (
        snapshot.totalDurationMs !== null &&
        timeMs > snapshot.totalDurationMs
      ) {
        return reject(
          controllerDiagnostic(
            "controller_input",
            "invalid_time",
            "Preview time exceeds the current document duration.",
            ["timeMs"],
          ),
        );
      }
      enqueue(timeMs, false);
      publish({
        ...snapshot,
        status: "updating",
        intendedTimeMs: timeMs,
        diagnostic: null,
      });
      return COMMAND_OK;
    },

    retry() {
      if (disposed) return disposedResult();
      enqueue(snapshot.intendedTimeMs, false);
      publish({ ...snapshot, status: "updating", diagnostic: null });
      return COMMAND_OK;
    },

    dispose() {
      if (disposed) return COMMAND_OK;
      disposed = true;
      generation += 1;
      pending = null;
      active?.abortController.abort();
      input.resourceSession.dispose();
      publish({ ...snapshot, status: "disposed", diagnostic: null });
      listeners.clear();
      return COMMAND_OK;
    },
  };
}

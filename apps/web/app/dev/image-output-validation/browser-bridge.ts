import {
  createBrowserCanvasSurfaceFactoryV1,
  createBrowserDisplayCanvasTargetV1,
  createBrowserLivePreviewControllerV1,
  createBrowserPreviewResourceSessionV1,
  createDocumentBrowserResourceEnvironmentV1,
  createDocumentCanvasEnvironmentV1,
  type BrowserLivePreviewControllerV1,
  type BrowserPreviewFontIdentityV1,
  type BrowserPreviewResourceSessionV1,
  type CreateBrowserLivePreviewControllerInputV1,
} from "@app-promo/browser-live-preview";
import {
  resolvedFontRefV1Schema,
  templateRuntimeContextV1Schema,
} from "@app-promo/template-engine";
import { parseTemplateV1, type TemplateV1 } from "@app-promo/template-schema";

const FRAME_COMMIT_TIMEOUT_MS = 15_000;
const ENCODE_TIMEOUT_MS = 10_000;
const DECODE_TIMEOUT_MS = 10_000;
const RESOURCE_QUIESCENCE_TIMEOUT_MS = 15_000;
const REQUEST_ID = /^[a-f0-9]{32}$/u;
const SAFE_ID = /^[A-Za-z0-9](?:[A-Za-z0-9._-]{0,127})$/u;
const BASE64 =
  /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u;
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10] as const;

type FailureCode =
  | "alpha_mismatch"
  | "browser_resource_failure"
  | "capability_failure"
  | "compile_failure"
  | "controller_state_failure"
  | "decode_failure"
  | "dimension_mismatch"
  | "encode_decode_pixel_mismatch"
  | "encode_failure"
  | "golden_manifest_failure"
  | "mime_mismatch"
  | "operation_timeout"
  | "png_signature_mismatch"
  | "renderer_failure"
  | "resolve_failure"
  | "stale_frame_failure";

type FailureStage =
  | "actual_blob_read"
  | "browser_bridge"
  | "browser_resource"
  | "canvas_adapter"
  | "compile"
  | "decode"
  | "encode"
  | "frame_commit"
  | "pixel_compare"
  | "renderer"
  | "resolve"
  | "resource_quiescence";

interface BridgeFailure {
  code: FailureCode;
  stage: FailureStage;
  message: string;
}

interface BridgeResource {
  resourceId: string;
  bytesBase64: string;
}

interface InitializeRequest {
  version: 1;
  requestId: string;
  op: "initialize_fixture";
  fixtureId: string;
  templateJson: string;
  runtimeJson: string;
  resourceManifestJson: string;
  resources: readonly BridgeResource[];
}

interface RenderRequest {
  version: 1;
  requestId: string;
  op: "render_frame";
  generation: number;
  fixtureId: string;
  timeMs: number;
  comparison:
    | { kind: "none" }
    | { kind: "golden"; expectedPngBase64: string; returnDiffPng: boolean };
}

interface DisposeRequest {
  version: 1;
  requestId: string;
  op: "dispose_fixture";
  generation: number;
  fixtureId: string;
}

type BridgeRequest = InitializeRequest | RenderRequest | DisposeRequest;

interface ResourceEntry {
  resourceId: string;
  relativePath: string;
  sha256: string;
  byteLength: number;
  mimeType: string;
  provenance: string;
  licenseId: string;
  licenseFile: string | null;
  kind: "image" | "device" | "font";
  width?: number;
  height?: number;
  screen?: {
    xRatio: number;
    yRatio: number;
    widthRatio: number;
    heightRatio: number;
    cornerRadiusRatio: number;
  };
  font?: {
    family: string;
    style: string;
    weight: string;
    stretch: string;
    requiredCodePoints: string[];
    requiredCodePointsSha256: string;
    coverageProof: string;
  };
}

interface ActiveFixture {
  fixtureId: string;
  generation: number;
  template: TemplateV1;
  canvas: HTMLCanvasElement;
  session: BrowserPreviewResourceSessionV1;
  controller: BrowserLivePreviewControllerV1;
  finalizers: { expected: number; acknowledged: number };
}

class BridgeError extends Error {
  constructor(readonly failure: BridgeFailure) {
    super(failure.message);
  }
}

function bridgeError(
  code: FailureCode,
  stage: FailureStage,
  message: string,
): BridgeError {
  return new BridgeError({ code, stage, message });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function exactKeys(
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return (
    actual.length === expected.length &&
    actual.every((key, index) => key === expected[index])
  );
}

function parseBase64(value: unknown): Uint8Array<ArrayBuffer> {
  if (
    typeof value !== "string" ||
    value.length % 4 !== 0 ||
    !BASE64.test(value)
  ) {
    throw bridgeError(
      "controller_state_failure",
      "browser_bridge",
      "Bridge base64 payload is invalid.",
    );
  }
  const raw = atob(value);
  const bytes = new Uint8Array(raw.length);
  for (let index = 0; index < raw.length; index += 1)
    bytes[index] = raw.charCodeAt(index);
  return bytes;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunk) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunk));
  }
  return btoa(binary);
}

function validateRequest(value: unknown): BridgeRequest {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    typeof value.requestId !== "string" ||
    !REQUEST_ID.test(value.requestId)
  ) {
    throw bridgeError(
      "controller_state_failure",
      "browser_bridge",
      "Bridge request envelope is invalid.",
    );
  }
  if (value.op === "initialize_fixture") {
    if (
      !exactKeys(value, [
        "version",
        "requestId",
        "op",
        "fixtureId",
        "templateJson",
        "runtimeJson",
        "resourceManifestJson",
        "resources",
      ]) ||
      typeof value.fixtureId !== "string" ||
      typeof value.templateJson !== "string" ||
      typeof value.runtimeJson !== "string" ||
      typeof value.resourceManifestJson !== "string" ||
      !Array.isArray(value.resources)
    ) {
      throw bridgeError(
        "controller_state_failure",
        "browser_bridge",
        "Initialize request is invalid.",
      );
    }
  } else if (value.op === "render_frame") {
    if (
      !exactKeys(value, [
        "version",
        "requestId",
        "op",
        "generation",
        "fixtureId",
        "timeMs",
        "comparison",
      ]) ||
      !Number.isSafeInteger(value.generation) ||
      typeof value.fixtureId !== "string" ||
      typeof value.timeMs !== "number" ||
      !Number.isFinite(value.timeMs) ||
      value.timeMs < 0 ||
      !isRecord(value.comparison)
    ) {
      throw bridgeError(
        "controller_state_failure",
        "browser_bridge",
        "Render request is invalid.",
      );
    }
    if (value.comparison.kind === "none") {
      if (!exactKeys(value.comparison, ["kind"]))
        throw bridgeError(
          "controller_state_failure",
          "browser_bridge",
          "Comparison request is invalid.",
        );
    } else if (value.comparison.kind === "golden") {
      if (
        !exactKeys(value.comparison, [
          "kind",
          "expectedPngBase64",
          "returnDiffPng",
        ]) ||
        typeof value.comparison.expectedPngBase64 !== "string" ||
        typeof value.comparison.returnDiffPng !== "boolean"
      ) {
        throw bridgeError(
          "controller_state_failure",
          "browser_bridge",
          "Golden comparison request is invalid.",
        );
      }
    } else
      throw bridgeError(
        "controller_state_failure",
        "browser_bridge",
        "Comparison discriminant is invalid.",
      );
  } else if (value.op === "dispose_fixture") {
    if (
      !exactKeys(value, [
        "version",
        "requestId",
        "op",
        "generation",
        "fixtureId",
      ]) ||
      !Number.isSafeInteger(value.generation) ||
      typeof value.fixtureId !== "string"
    ) {
      throw bridgeError(
        "controller_state_failure",
        "browser_bridge",
        "Dispose request is invalid.",
      );
    }
  } else
    throw bridgeError(
      "controller_state_failure",
      "browser_bridge",
      "Bridge operation is invalid.",
    );
  return value as unknown as BridgeRequest;
}

function parseResourceManifest(json: string): readonly ResourceEntry[] {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw bridgeError(
      "browser_resource_failure",
      "browser_resource",
      "Resource manifest JSON is invalid.",
    );
  }
  if (
    !isRecord(value) ||
    !exactKeys(value, ["version", "resources"]) ||
    value.version !== 1 ||
    !Array.isArray(value.resources)
  ) {
    throw bridgeError(
      "browser_resource_failure",
      "browser_resource",
      "Resource manifest is invalid.",
    );
  }
  const entries = value.resources;
  const seen = new Set<string>();
  for (const candidate of entries) {
    if (
      !isRecord(candidate) ||
      typeof candidate.resourceId !== "string" ||
      !SAFE_ID.test(candidate.resourceId) ||
      seen.has(candidate.resourceId)
    ) {
      throw bridgeError(
        "browser_resource_failure",
        "browser_resource",
        "Resource manifest entry is invalid.",
      );
    }
    seen.add(candidate.resourceId);
    const common = [
      "resourceId",
      "relativePath",
      "sha256",
      "byteLength",
      "mimeType",
      "provenance",
      "licenseId",
      "licenseFile",
      "kind",
    ];
    const kindKeys =
      candidate.kind === "font"
        ? ["font"]
        : candidate.kind === "device"
          ? ["width", "height", "screen"]
          : candidate.kind === "image"
            ? ["width", "height"]
            : null;
    if (
      kindKeys === null ||
      !exactKeys(candidate, [...common, ...kindKeys]) ||
      typeof candidate.relativePath !== "string" ||
      !/^[a-f0-9]{64}$/u.test(String(candidate.sha256)) ||
      !Number.isSafeInteger(candidate.byteLength) ||
      Number(candidate.byteLength) < 0 ||
      typeof candidate.provenance !== "string" ||
      typeof candidate.licenseId !== "string" ||
      !(
        candidate.licenseFile === null ||
        typeof candidate.licenseFile === "string"
      )
    ) {
      throw bridgeError(
        "browser_resource_failure",
        "browser_resource",
        "Resource manifest schema is invalid.",
      );
    }
    if (
      (candidate.kind === "image" || candidate.kind === "device") &&
      (candidate.mimeType !== "image/png" ||
        !Number.isSafeInteger(candidate.width) ||
        Number(candidate.width) <= 0 ||
        !Number.isSafeInteger(candidate.height) ||
        Number(candidate.height) <= 0)
    ) {
      throw bridgeError(
        "browser_resource_failure",
        "browser_resource",
        "Image resource metadata is invalid.",
      );
    }
    if (
      candidate.kind === "font" &&
      (candidate.mimeType !== "font/woff2" || !isRecord(candidate.font))
    ) {
      throw bridgeError(
        "browser_resource_failure",
        "browser_resource",
        "Font resource metadata is invalid.",
      );
    }
  }
  return entries as ResourceEntry[];
}

class QuiescenceTracker {
  private readonly operations = new Set<Promise<unknown>>();
  track<T>(promise: Promise<T>): Promise<T> {
    this.operations.add(promise);
    void promise.then(
      () => this.operations.delete(promise),
      () => this.operations.delete(promise),
    );
    return promise;
  }
  async wait(): Promise<void> {
    const started = performance.now();
    while (this.operations.size > 0) {
      const remaining =
        RESOURCE_QUIESCENCE_TIMEOUT_MS - (performance.now() - started);
      if (remaining <= 0)
        throw bridgeError(
          "operation_timeout",
          "resource_quiescence",
          "Resource quiescence timed out.",
        );
      await Promise.race([
        Promise.allSettled([...this.operations]),
        new Promise((resolve) => setTimeout(resolve, remaining)),
      ]);
    }
  }
}

function createRetainedFinalizerV1(
  finalizeResource: () => void,
  finalizers: { expected: number; acknowledged: number },
) {
  let owner: "bridge" | "session" | "settled" = "bridge";
  const finalize = () => {
    if (owner === "settled") return;
    const transferred = owner === "session";
    owner = "settled";
    finalizeResource();
    if (transferred) finalizers.acknowledged += 1;
  };
  return Object.freeze({
    finalize,
    transferToSession() {
      if (owner !== "bridge")
        throw bridgeError(
          "controller_state_failure",
          "browser_bridge",
          "Resource finalizer ownership transfer is invalid.",
        );
      owner = "session";
      finalizers.expected += 1;
    },
    cleanupRetained() {
      if (owner === "bridge") finalize();
    },
    owner: () => owner,
  });
}

function registerRetainedMappingV1<T extends { readonly ok: boolean }>(
  obligation: ReturnType<typeof createRetainedFinalizerV1>,
  retained: Set<ReturnType<typeof createRetainedFinalizerV1>>,
  register: () => T,
): T {
  const result = register();
  if (result.ok && obligation.owner() === "bridge") {
    obligation.transferToSession();
    retained.delete(obligation);
  }
  return result;
}

async function waitForFinalizerAcknowledgementsV1(finalizers: {
  expected: number;
  acknowledged: number;
}) {
  const deadline = performance.now() + RESOURCE_QUIESCENCE_TIMEOUT_MS;
  while (finalizers.acknowledged !== finalizers.expected) {
    if (performance.now() >= deadline)
      throw bridgeError(
        "operation_timeout",
        "resource_quiescence",
        "Resource finalizers are not acknowledged.",
      );
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

async function cleanupFailedInitializationV1({
  controller,
  session,
  tracker,
  finalizers,
  retained,
}: {
  controller: { dispose(): void } | null;
  session: { dispose(): void };
  tracker: QuiescenceTracker;
  finalizers: { expected: number; acknowledged: number };
  retained: ReadonlySet<{ cleanupRetained(): void }>;
}) {
  let cleanupError: unknown = null;
  try {
    if (controller !== null) controller.dispose();
    else session.dispose();
  } catch (error) {
    cleanupError = error;
    if (controller !== null) {
      try {
        session.dispose();
      } catch {
        // The original cleanup error remains authoritative.
      }
    }
  }
  for (const obligation of retained) {
    try {
      obligation.cleanupRetained();
    } catch (error) {
      cleanupError ??= error;
    }
  }
  try {
    await tracker.wait();
    await waitForFinalizerAcknowledgementsV1(finalizers);
  } catch (error) {
    cleanupError ??= error;
  }
  if (cleanupError !== null) throw cleanupError;
}

function withDeadline<T>(
  promise: Promise<T>,
  milliseconds: number,
  code: FailureCode,
  stage: FailureStage,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () =>
        reject(
          bridgeError(
            "operation_timeout",
            stage,
            "Browser operation timed out.",
          ),
        ),
      milliseconds,
    );
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(
          error instanceof BridgeError
            ? error
            : bridgeError(code, stage, "Browser operation failed."),
        );
      },
    );
  });
}

async function decodePngToRgbaV1(
  document: Document,
  tracker: QuiescenceTracker,
  pngBytes: Uint8Array,
  width: number,
  height: number,
  golden: boolean,
  deadlineMs = DECODE_TIMEOUT_MS,
) {
  const blob = new Blob([pngBytes.slice().buffer], { type: "image/png" });
  let late = false;
  const decode = createImageBitmap(blob, {
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  }).then((bitmap) => {
    if (late) bitmap.close();
    return bitmap;
  });
  tracker.track(decode);
  let bitmap: ImageBitmap;
  try {
    bitmap = await withDeadline(
      decode,
      deadlineMs,
      golden ? "golden_manifest_failure" : "decode_failure",
      "decode",
    );
  } catch (error) {
    late = true;
    throw error;
  }
  try {
    if (bitmap.width !== width || bitmap.height !== height) {
      throw bridgeError(
        golden ? "golden_manifest_failure" : "dimension_mismatch",
        "decode",
        "PNG intrinsic dimensions are invalid.",
      );
    }
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d", {
      alpha: true,
      willReadFrequently: true,
    });
    if (context === null)
      throw bridgeError(
        "capability_failure",
        "canvas_adapter",
        "Canvas 2D is unavailable.",
      );
    context.clearRect(0, 0, bitmap.width, bitmap.height);
    context.globalAlpha = 1;
    context.globalCompositeOperation = "copy";
    context.filter = "none";
    context.drawImage(bitmap, 0, 0);
    context.globalCompositeOperation = "source-over";
    return new Uint8Array(
      context.getImageData(0, 0, bitmap.width, bitmap.height).data,
    );
  } finally {
    bitmap.close();
  }
}

function canvasToPng(
  document: Document,
  tracker: QuiescenceTracker,
  canvas: HTMLCanvasElement,
  deadlineMs = ENCODE_TIMEOUT_MS,
): Promise<Blob> {
  const operation = new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob === null)
        reject(
          bridgeError(
            "encode_failure",
            "encode",
            "PNG encoding returned no Blob.",
          ),
        );
      else resolve(blob);
    }, "image/png");
  });
  tracker.track(operation);
  return withDeadline(operation, deadlineMs, "encode_failure", "encode");
}

async function blobToBytesV1(
  blob: Pick<Blob, "arrayBuffer">,
  tracker: QuiescenceTracker,
  deadlineMs = ENCODE_TIMEOUT_MS,
) {
  return new Uint8Array(
    await withDeadline(
      tracker.track(blob.arrayBuffer()),
      deadlineMs,
      "encode_failure",
      "actual_blob_read",
    ),
  );
}

function assertPng(bytes: Uint8Array, mime: string) {
  if (mime !== "image/png")
    throw bridgeError("mime_mismatch", "decode", "PNG Blob MIME is invalid.");
  if (
    bytes.length < PNG_SIGNATURE.length ||
    PNG_SIGNATURE.some((value, index) => bytes[index] !== value)
  ) {
    throw bridgeError(
      "png_signature_mismatch",
      "decode",
      "PNG signature is invalid.",
    );
  }
}

function compareRgbaV1(actual: Uint8Array, expected: Uint8Array) {
  if (actual.length !== expected.length || actual.length % 4 !== 0)
    throw bridgeError(
      "dimension_mismatch",
      "pixel_compare",
      "RGBA lengths are incompatible.",
    );
  let mismatchPixelCount = 0;
  const diff = new Uint8ClampedArray(actual.length);
  for (let pixel = 0; pixel < actual.length / 4; pixel += 1) {
    const offset = pixel * 4;
    const mismatch =
      actual[offset] !== expected[offset] ||
      actual[offset + 1] !== expected[offset + 1] ||
      actual[offset + 2] !== expected[offset + 2] ||
      actual[offset + 3] !== expected[offset + 3];
    if (mismatch) {
      mismatchPixelCount += 1;
      diff.set([255, 0, 255, 255], offset);
    }
  }
  return { mismatchPixelCount, diff };
}

function assertAlphaSentinelsV1(bytes: Uint8Array, width: number) {
  const expected = [
    [4, 4, 0, 0, 0, 0],
    [12, 4, 255, 0, 0, 128],
    [20, 4, 0, 255, 0, 255],
  ] as const;
  for (const [x, y, red, green, blue, alpha] of expected) {
    const offset = (y * width + x) * 4;
    if (
      bytes[offset] !== red ||
      bytes[offset + 1] !== green ||
      bytes[offset + 2] !== blue ||
      bytes[offset + 3] !== alpha
    )
      throw bridgeError(
        "alpha_mismatch",
        "pixel_compare",
        "Alpha sentinel pixel is invalid.",
      );
  }
}

function fontIdentityKeyV1(identity: BrowserPreviewFontIdentityV1): string {
  return identity.source === "templateDependency"
    ? JSON.stringify([
        identity.source,
        identity.dependencyId,
        identity.resourceId,
        identity.version,
      ])
    : identity.source === "catalog"
      ? JSON.stringify([identity.source, identity.fontId, identity.version])
      : JSON.stringify([identity.source, identity.fontId, identity.assetId]);
}

function registerFontResourceMappingsV1(
  session: Pick<BrowserPreviewResourceSessionV1, "setFontMapping">,
  dependencies: readonly {
    type: string;
    dependencyId: string;
    resourceId: string;
    version: string;
  }[],
  fontSelections: Readonly<
    Record<
      string,
      | { source: "catalog"; fontId: string; version: string }
      | { source: "projectCustom"; fontId: string; assetId: string }
    >
  >,
  entry: ResourceEntry,
  bytes: Uint8Array,
): number {
  const source = {
    kind: "local_font" as const,
    blob: new Blob([Uint8Array.from(bytes).buffer], { type: entry.mimeType }),
    format: "woff2" as const,
    cssFamily: entry.font!.family,
  };
  const registered = new Set<string>();
  let mappings = 0;
  const register = (identity: BrowserPreviewFontIdentityV1) => {
    const key = fontIdentityKeyV1(identity);
    if (registered.has(key)) return;
    const result = session.setFontMapping(identity, source);
    if (!result.ok)
      throw bridgeError(
        "browser_resource_failure",
        "browser_resource",
        "Font mapping failed.",
      );
    registered.add(key);
    mappings += 1;
  };

  for (const dependency of dependencies) {
    if (
      dependency.type !== "font" ||
      dependency.resourceId !== entry.resourceId
    )
      continue;
    register(
      resolvedFontRefV1Schema.parse({
        source: "templateDependency",
        dependencyId: dependency.dependencyId,
        resourceId: dependency.resourceId,
        version: dependency.version,
      }),
    );
  }
  for (const inputId of Object.keys(fontSelections).sort((left, right) =>
    left < right ? -1 : left > right ? 1 : 0,
  )) {
    const selection = fontSelections[inputId];
    if (
      selection === undefined ||
      selection.source !== "catalog" ||
      selection.fontId !== entry.resourceId
    )
      continue;
    register(
      resolvedFontRefV1Schema.parse({
        source: "catalog",
        fontId: selection.fontId,
        version: selection.version,
      }),
    );
  }
  return mappings;
}

async function waitForReady(
  controller: BrowserLivePreviewControllerV1,
  timeMs: number,
) {
  return withDeadline(
    new Promise<ReturnType<BrowserLivePreviewControllerV1["getSnapshot"]>>(
      (resolve, reject) => {
        const unsubscribe = controller.subscribe(() => {
          const snapshot = controller.getSnapshot();
          if (snapshot.status === "error") {
            unsubscribe();
            try {
              mapControllerDiagnostic(snapshot);
            } catch (error) {
              reject(error);
            }
          }
          if (
            snapshot.status === "ready" &&
            snapshot.intendedTimeMs === timeMs
          ) {
            unsubscribe();
            resolve(snapshot);
          }
        });
        const snapshot = controller.getSnapshot();
        if (snapshot.status === "error") {
          unsubscribe();
          try {
            mapControllerDiagnostic(snapshot);
          } catch (error) {
            reject(error);
          }
        } else if (
          snapshot.status === "ready" &&
          snapshot.intendedTimeMs === timeMs
        ) {
          unsubscribe();
          resolve(snapshot);
        }
      },
    ),
    FRAME_COMMIT_TIMEOUT_MS,
    "operation_timeout",
    "frame_commit",
  );
}

function mapControllerDiagnostic(
  snapshot: ReturnType<BrowserLivePreviewControllerV1["getSnapshot"]>,
): never {
  const domain = snapshot.diagnostic?.domain;
  if (domain === "engine_compile")
    throw bridgeError(
      "compile_failure",
      "compile",
      "Template compilation failed.",
    );
  if (domain === "engine_resolve")
    throw bridgeError("resolve_failure", "resolve", "Scene resolution failed.");
  if (domain === "browser_resource")
    throw bridgeError(
      "browser_resource_failure",
      "browser_resource",
      "Browser resource preparation failed.",
    );
  if (domain === "capability")
    throw bridgeError(
      "capability_failure",
      "canvas_adapter",
      "Canvas capability is unavailable.",
    );
  if (domain === "renderer")
    throw bridgeError(
      "renderer_failure",
      "renderer",
      "Scene rendering failed.",
    );
  throw bridgeError(
    "controller_state_failure",
    "browser_bridge",
    "Preview controller state is invalid.",
  );
}

function assertFixtureRequestStateV1(
  current: Pick<ActiveFixture, "generation" | "fixtureId"> | null,
  request: { generation: number; fixtureId: string },
) {
  if (
    current === null ||
    current.generation !== request.generation ||
    current.fixtureId !== request.fixtureId
  )
    throw bridgeError(
      "controller_state_failure",
      "browser_bridge",
      "Fixture generation is stale.",
    );
}

export function installImageValidationBrowserBridgeV1(
  document: Document,
): () => void {
  const tracker = new QuiescenceTracker();
  let active: ActiveFixture | null = null;
  let generation = 0;
  let busy = false;

  const errorResponse = (
    request: Partial<BridgeRequest> | null,
    error: unknown,
  ) => {
    const failure =
      error instanceof BridgeError
        ? error.failure
        : {
            code: "controller_state_failure" as const,
            stage: "browser_bridge" as const,
            message: "Browser Bridge operation failed.",
          };
    return {
      version: 1,
      requestId:
        typeof request?.requestId === "string"
          ? request.requestId
          : "00000000000000000000000000000000",
      ok: false,
      op: request?.op ?? "initialize_fixture",
      generation:
        request?.op === "initialize_fixture"
          ? null
          : request !== null &&
              "generation" in request &&
              typeof request.generation === "number"
            ? request.generation
            : null,
      error: failure,
    };
  };

  async function disposeActive(): Promise<void> {
    const current = active;
    active = null;
    if (current === null) return;
    current.controller.dispose();
    current.canvas.remove();
    await tracker.wait();
    await waitForFinalizerAcknowledgementsV1(current.finalizers);
  }

  async function initialize(request: InitializeRequest) {
    if (active !== null)
      throw bridgeError(
        "controller_state_failure",
        "browser_bridge",
        "A fixture is already initialized.",
      );
    const template = parseTemplateV1(JSON.parse(request.templateJson));
    const runtime = templateRuntimeContextV1Schema.parse(
      JSON.parse(request.runtimeJson),
    );
    const manifest = parseResourceManifest(request.resourceManifestJson);
    const supplied = new Map<string, Uint8Array>();
    for (const resource of request.resources) {
      if (
        !isRecord(resource) ||
        !exactKeys(resource, ["resourceId", "bytesBase64"]) ||
        typeof resource.resourceId !== "string"
      )
        throw bridgeError(
          "controller_state_failure",
          "browser_bridge",
          "Bridge resource is invalid.",
        );
      if (supplied.has(resource.resourceId))
        throw bridgeError(
          "controller_state_failure",
          "browser_bridge",
          "Bridge resource ID is duplicated.",
        );
      supplied.set(resource.resourceId, parseBase64(resource.bytesBase64));
    }
    const canvas = document.createElement("canvas");
    document.body.append(canvas);
    const target = createBrowserDisplayCanvasTargetV1(canvas);
    if (!target.ok) {
      canvas.remove();
      throw bridgeError(
        "capability_failure",
        "canvas_adapter",
        "Display Canvas target is unavailable.",
      );
    }
    const environment = createDocumentCanvasEnvironmentV1(document);
    const surfaceFactory = createBrowserCanvasSurfaceFactoryV1(environment);
    const resourceEnvironment = createDocumentBrowserResourceEnvironmentV1({
      document,
      objectUrl: document.defaultView!.URL,
      FontFaceConstructor: document.defaultView!.FontFace,
    });
    const session = createBrowserPreviewResourceSessionV1(resourceEnvironment);
    const finalizers = { expected: 0, acknowledged: 0 };
    const retained = new Set<ReturnType<typeof createRetainedFinalizerV1>>();
    let initializingController: ReturnType<
      typeof createBrowserLivePreviewControllerV1
    > | null = null;
    try {
      const selectedManifest = manifest.filter((entry) =>
        supplied.has(entry.resourceId),
      );
      if (
        selectedManifest.length !== supplied.size ||
        [...supplied.keys()].some(
          (resourceId) =>
            !manifest.some((entry) => entry.resourceId === resourceId),
        )
      )
        throw bridgeError(
          "browser_resource_failure",
          "browser_resource",
          "Supplied resources are not declared by the manifest.",
        );
      for (const entry of selectedManifest) {
        const bytes = supplied.get(entry.resourceId);
        if (bytes === undefined || bytes.byteLength !== entry.byteLength)
          throw bridgeError(
            "browser_resource_failure",
            "browser_resource",
            "Resource bytes are missing or invalid.",
          );
        const dependencies = template.dependencies.filter(
          (dependency) => dependency.resourceId === entry.resourceId,
        );
        if (entry.kind === "font") {
          const mappings = registerFontResourceMappingsV1(
            session,
            template.dependencies,
            runtime.fontSelections,
            entry,
            bytes,
          );
          if (mappings === 0)
            throw bridgeError(
              "browser_resource_failure",
              "browser_resource",
              "Font resource has no fixture mapping.",
            );
        } else {
          const bitmap = await tracker.track(
            createImageBitmap(
              new Blob([bytes.slice().buffer], { type: "image/png" }),
              { premultiplyAlpha: "none", colorSpaceConversion: "none" },
            ),
          );
          if (bitmap.width !== entry.width || bitmap.height !== entry.height) {
            bitmap.close();
            throw bridgeError(
              "browser_resource_failure",
              "browser_resource",
              "Resource dimensions are invalid.",
            );
          }
          const obligation = createRetainedFinalizerV1(
            () => bitmap.close(),
            finalizers,
          );
          retained.add(obligation);
          if (entry.kind === "device") {
            let mappings = 0;
            for (const dependency of dependencies.filter(
              (value) => value.type === "device",
            )) {
              const identity = {
                dependencyId: dependency.dependencyId,
                resourceId: dependency.resourceId,
                version: dependency.version,
              } as unknown as Parameters<typeof session.setDeviceMapping>[0];
              const result = registerRetainedMappingV1(
                obligation,
                retained,
                () =>
                  session.setDeviceMapping(identity, {
                    kind: "trusted_device",
                    asset: {
                      frameDrawable: {
                        mediaType: "image",
                        drawable: bitmap,
                        intrinsicWidth: bitmap.width,
                        intrinsicHeight: bitmap.height,
                        originClean: true,
                      },
                      screen: entry.screen!,
                    },
                    finalize: obligation.finalize,
                  }),
              );
              if (!result.ok)
                throw bridgeError(
                  "browser_resource_failure",
                  "browser_resource",
                  "Device mapping failed.",
                );
              mappings += 1;
            }
            if (mappings === 0) {
              obligation.cleanupRetained();
              retained.delete(obligation);
              throw bridgeError(
                "browser_resource_failure",
                "browser_resource",
                "Device resource has no fixture mapping.",
              );
            }
          } else {
            let mappings = 0;
            const imageHandle = {
              state: "ready" as const,
              mimeType: "image/png" as const,
              encodedBytes: bytes.byteLength,
              drawable: bitmap,
              intrinsicWidth: bitmap.width,
              intrinsicHeight: bitmap.height,
              originClean: true as const,
              finalize: obligation.finalize,
            };
            for (const dependency of dependencies.filter(
              (value) => value.type === "asset" && value.mediaType === "image",
            )) {
              const identity = {
                source: "templateAsset",
                dependencyId: dependency.dependencyId,
                resourceId: dependency.resourceId,
                version: dependency.version,
                mediaType: "image",
              } as unknown as Parameters<typeof session.setImageMapping>[0];
              const result = registerRetainedMappingV1(
                obligation,
                retained,
                () =>
                  session.setImageMapping(identity, {
                    kind: "authorized_image",
                    handle: imageHandle,
                  }),
              );
              if (!result.ok)
                throw bridgeError(
                  "browser_resource_failure",
                  "browser_resource",
                  "Image mapping failed.",
                );
              mappings += 1;
            }
            for (const input of Object.values(runtime.inputValues)) {
              if (
                input.type !== "image" ||
                input.media.mediaId !== entry.resourceId
              )
                continue;
              const result = registerRetainedMappingV1(
                obligation,
                retained,
                () =>
                  session.setImageMapping(
                    { source: "runtimeMedia", media: input.media },
                    { kind: "authorized_image", handle: imageHandle },
                  ),
              );
              if (!result.ok)
                throw bridgeError(
                  "browser_resource_failure",
                  "browser_resource",
                  "Runtime image mapping failed.",
                );
              mappings += 1;
            }
            if (mappings === 0) {
              obligation.cleanupRetained();
              retained.delete(obligation);
              throw bridgeError(
                "browser_resource_failure",
                "browser_resource",
                "Image resource has no fixture mapping.",
              );
            }
          }
        }
      }
      generation += 1;
      const controllerInput = {
        template,
        runtimeContext: runtime,
        target: target.value as typeof target.value & {
          canvas: HTMLCanvasElement;
        },
        surfaceFactory,
        resourceSession: session,
      } as CreateBrowserLivePreviewControllerInputV1;
      initializingController =
        createBrowserLivePreviewControllerV1(controllerInput);
      const snapshot = await waitForReady(initializingController, 0);
      if (snapshot.status !== "ready" || snapshot.totalDurationMs === null)
        mapControllerDiagnostic(snapshot);
      if (
        selectedManifest.some((entry) => entry.kind === "font") &&
        !document.fonts.check(
          'normal 400 16px "AppPromoPhase5ValidationV1"',
          "Phase5 AaZz 0123456789",
        )
      )
        throw bridgeError(
          "browser_resource_failure",
          "browser_resource",
          "The deterministic validation font is unavailable.",
        );
      active = {
        fixtureId: request.fixtureId,
        generation,
        template,
        canvas,
        session,
        controller: initializingController,
        finalizers,
      };
      initializingController = null;
      return {
        version: 1,
        requestId: request.requestId,
        ok: true,
        op: "initialize_fixture",
        generation,
        fixtureId: request.fixtureId,
        totalDurationMs: snapshot.totalDurationMs,
      };
    } catch (error) {
      try {
        await cleanupFailedInitializationV1({
          controller: initializingController,
          session,
          tracker,
          finalizers,
          retained,
        });
      } catch {
        // Initialization failure remains primary; cleanup is bounded above.
      }
      canvas.remove();
      active = null;
      throw error;
    }
  }

  async function render(request: RenderRequest) {
    const current = active;
    assertFixtureRequestStateV1(current, request);
    if (current === null) throw new Error("Unreachable fixture state.");
    const command = current.controller.requestRenderAtTime(request.timeMs);
    if (!command.ok) mapControllerDiagnostic(current.controller.getSnapshot());
    const snapshot = await waitForReady(current.controller, request.timeMs);
    if (snapshot.status !== "ready") mapControllerDiagnostic(snapshot);
    const frame = snapshot.lastRenderedFrame;
    if (
      frame === null ||
      frame.documentRevision !== snapshot.documentRevision ||
      frame.timeMs !== request.timeMs ||
      frame.receipt.renderedTimeMs !== request.timeMs ||
      frame.receipt.sceneGraphVersion !== "1.1"
    )
      throw bridgeError(
        "stale_frame_failure",
        "frame_commit",
        "Committed frame identity is stale.",
      );
    const { width, height } = frame.receipt;
    const context = current.canvas.getContext("2d", {
      alpha: true,
      willReadFrequently: true,
    });
    if (context === null)
      throw bridgeError(
        "capability_failure",
        "canvas_adapter",
        "Canvas 2D is unavailable.",
      );
    const preEncode = new Uint8Array(
      context.getImageData(0, 0, width, height).data,
    );
    const blob = await canvasToPng(document, tracker, current.canvas);
    const bytes = await blobToBytesV1(blob, tracker);
    assertPng(bytes, blob.type);
    const decoded = await decodePngToRgbaV1(
      document,
      tracker,
      bytes,
      width,
      height,
      false,
    );
    if (
      decoded.length !== preEncode.length ||
      decoded.some((value, index) => value !== preEncode[index])
    )
      throw bridgeError(
        "encode_decode_pixel_mismatch",
        "pixel_compare",
        "PNG roundtrip changed RGBA pixels.",
      );
    if (current.fixtureId === "static-core") {
      assertAlphaSentinelsV1(preEncode, width);
      assertAlphaSentinelsV1(decoded, width);
    }
    let comparison:
      | { kind: "none" }
      | { kind: "match"; mismatchPixelCount: 0; diffPngBase64: null }
      | {
          kind: "pixel_mismatch";
          mismatchPixelCount: number;
          diffPngBase64: string | null;
        } = { kind: "none" };
    if (request.comparison.kind === "golden") {
      const expectedBytes = parseBase64(request.comparison.expectedPngBase64);
      assertPng(expectedBytes, "image/png");
      const expected = await decodePngToRgbaV1(
        document,
        tracker,
        expectedBytes,
        width,
        height,
        true,
      );
      const { mismatchPixelCount, diff } = compareRgbaV1(decoded, expected);
      if (mismatchPixelCount === 0)
        comparison = {
          kind: "match",
          mismatchPixelCount: 0,
          diffPngBase64: null,
        };
      else {
        let diffPngBase64: string | null = null;
        if (request.comparison.returnDiffPng) {
          const diffCanvas = document.createElement("canvas");
          diffCanvas.width = width;
          diffCanvas.height = height;
          const diffContext = diffCanvas.getContext("2d", {
            alpha: true,
            willReadFrequently: true,
          });
          if (diffContext === null)
            throw bridgeError(
              "capability_failure",
              "canvas_adapter",
              "Diff Canvas is unavailable.",
            );
          diffContext.putImageData(new ImageData(diff, width, height), 0, 0);
          const diffBlob = await canvasToPng(document, tracker, diffCanvas);
          const diffBytes = await blobToBytesV1(diffBlob, tracker);
          assertPng(diffBytes, diffBlob.type);
          diffPngBase64 = toBase64(diffBytes);
        }
        comparison = {
          kind: "pixel_mismatch",
          mismatchPixelCount,
          diffPngBase64,
        };
      }
    }
    return {
      version: 1,
      requestId: request.requestId,
      ok: true,
      op: "render_frame",
      generation: current.generation,
      fixtureId: current.fixtureId,
      timeMs: request.timeMs,
      receipt: {
        sceneGraphVersion: "1.1",
        renderedTimeMs: frame.receipt.renderedTimeMs,
        width,
        height,
      },
      pngBase64: toBase64(bytes),
      preEncodeRgbaBase64: toBase64(preEncode),
      comparison,
    };
  }

  const bridge = Object.freeze({
    version: 1 as const,
    async execute(raw: unknown) {
      let request: BridgeRequest | null = null;
      try {
        request = validateRequest(raw);
        if (busy)
          throw bridgeError(
            "controller_state_failure",
            "browser_bridge",
            "Another bridge request is active.",
          );
        busy = true;
        if (request.op === "initialize_fixture")
          return await initialize(request);
        if (request.op === "render_frame") return await render(request);
        if (
          active === null ||
          active.generation !== request.generation ||
          active.fixtureId !== request.fixtureId
        )
          throw bridgeError(
            "controller_state_failure",
            "browser_bridge",
            "Fixture generation is stale.",
          );
        await disposeActive();
        return {
          version: 1,
          requestId: request.requestId,
          ok: true,
          op: "dispose_fixture",
          generation: request.generation,
          fixtureId: request.fixtureId,
          quiescent: true,
        };
      } catch (error) {
        return errorResponse(request, error);
      } finally {
        busy = false;
      }
    },
  });

  window.__APP_PROMO_IMAGE_VALIDATION_V1__ = bridge;
  return () => {
    delete window.__APP_PROMO_IMAGE_VALIDATION_V1__;
    void disposeActive();
  };
}

export const imageValidationBridgeTestV1 = Object.freeze({
  validateRequest,
  parseResourceManifest,
  assertFixtureRequestStateV1,
  compareRgbaV1,
  createQuiescenceTracker: () => new QuiescenceTracker(),
  withDeadline,
  decodePngToRgbaV1,
  canvasToPng,
  blobToBytesV1,
  createRetainedFinalizerV1,
  registerRetainedMappingV1,
  cleanupFailedInitializationV1,
  registerFontResourceMappingsV1,
});

declare global {
  interface Window {
    __APP_PROMO_IMAGE_VALIDATION_V1__?: {
      readonly version: 1;
      execute(request: unknown): Promise<unknown>;
    };
  }
}

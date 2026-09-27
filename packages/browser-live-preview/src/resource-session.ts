import type {
  PreparedDeviceAssetV1,
  PreparedFontV1,
  PreparedImageV1,
  PreparedVideoFrameRequestV1,
  PreparedVideoFrameV1,
  SceneRendererProviderResultV1,
} from "@app-promo/scene-renderer";

import type {
  BrowserPreviewDeviceIdentityV1,
  BrowserPreviewFontIdentityV1,
  BrowserPreviewFontMimeV1,
  BrowserPreviewFontSourceV1,
  BrowserPreviewImageMimeV1,
  BrowserPreviewImageSourceV1,
  BrowserPreviewMappingResultV1,
  BrowserPreviewMediaIdentityV1,
  BrowserPreviewProviderFailureReasonV1,
  BrowserPreviewResourceEnvironmentV1,
  BrowserPreviewResourceSessionV1,
  BrowserPreviewVideoMimeV1,
  BrowserPreviewVideoSourceV1,
} from "./resource-contracts.js";

const MIB = 1_048_576;
const IMAGE_BYTE_LIMIT = 25 * MIB;
const VIDEO_BYTE_LIMIT = 256 * MIB;
const FONT_BYTE_LIMIT = 10 * MIB;
const AGGREGATE_LOCAL_BYTE_LIMIT = 512 * MIB;
const IMAGE_AXIS_LIMIT = 8192;
const IMAGE_PIXEL_LIMIT = 40_000_000;
const VIDEO_WIDTH_LIMIT = 3840;
const VIDEO_HEIGHT_LIMIT = 2160;
const VIDEO_PIXEL_LIMIT = 8_294_400;
const VIDEO_DURATION_LIMIT_MS = 300_000;
const VIDEO_FPS_LIMIT = 60;

const IMAGE_MIMES = new Set<BrowserPreviewImageMimeV1>([
  "image/png",
  "image/jpeg",
  "image/webp",
]);
const VIDEO_MIMES = new Set<BrowserPreviewVideoMimeV1>([
  "video/mp4",
  "video/webm",
]);
const FONT_MIME_BY_FORMAT = {
  woff2: "font/woff2",
  woff: "font/woff",
  ttf: "font/ttf",
  otf: "font/otf",
} as const;

interface CachedValue<T> {
  value: T;
  release(): void;
}

interface ResourceEntry<TSource, TPrepared> {
  source: TSource;
  localBytes: number;
  current: boolean;
  operations: number;
  borrows: number;
  finalized: boolean;
  objectUrl: string | undefined;
  revokeAttempted: boolean;
  cached: CachedValue<TPrepared> | undefined;
  ownedFinalizers: Array<() => void>;
}

interface NormalizedLocalSource {
  kind: "local_blob";
  blob: Blob;
  mimeType: string;
  encodedBytes: number;
}

interface NormalizedReadyImageSource {
  kind: "authorized_image";
  state: "ready";
  mimeType: BrowserPreviewImageMimeV1;
  encodedBytes: number;
  value: PreparedImageV1;
  finalize: (() => void) | undefined;
}

interface NormalizedNotReadyImageSource {
  kind: "authorized_image";
  state: "not_ready";
  mimeType: BrowserPreviewImageMimeV1;
  encodedBytes: number;
}

type NormalizedImageSource =
  | NormalizedLocalSource
  | NormalizedReadyImageSource
  | NormalizedNotReadyImageSource;

interface NormalizedReadyVideoSource {
  kind: "authorized_video";
  state: "ready";
  mimeType: BrowserPreviewVideoMimeV1;
  encodedBytes: number;
  handle: HTMLVideoElement;
  width: number;
  height: number;
  durationMs: number;
  reliableFps: number | undefined;
  originClean: true;
  finalize: (() => void) | undefined;
}

interface NormalizedNotReadyVideoSource {
  kind: "authorized_video";
  state: "not_ready";
  mimeType: BrowserPreviewVideoMimeV1;
  encodedBytes: number;
}

type NormalizedVideoSource =
  | NormalizedLocalSource
  | NormalizedReadyVideoSource
  | NormalizedNotReadyVideoSource;

interface NormalizedLocalFontSource {
  kind: "local_font";
  blob: Blob;
  mimeType: BrowserPreviewFontMimeV1;
  encodedBytes: number;
  cssFamily: string;
}

interface NormalizedApprovedFontSource {
  kind: "approved_font";
  state: "ready" | "not_ready";
  mimeType: BrowserPreviewFontMimeV1;
  encodedBytes: number;
  cssFamily: string;
  finalize: (() => void) | undefined;
}

type NormalizedFontSource =
  NormalizedLocalFontSource | NormalizedApprovedFontSource;

interface NormalizedDeviceSource {
  asset: PreparedDeviceAssetV1;
  finalize: (() => void) | undefined;
}

type ImageEntry = ResourceEntry<NormalizedImageSource, PreparedImageV1>;
type VideoEntry = ResourceEntry<NormalizedVideoSource, never> & {
  video?:
    | CachedValue<{
        handle: HTMLVideoElement;
        width: number;
        height: number;
        durationMs: number;
        reliableFps: number | undefined;
        originClean: true;
      }>
    | undefined;
};
type FontEntry = ResourceEntry<NormalizedFontSource, PreparedFontV1>;
type DeviceEntry = ResourceEntry<NormalizedDeviceSource, PreparedDeviceAssetV1>;

interface NormalizedResult<T> {
  ok: true;
  value: T;
  localBytes: number;
}

type AdmissionResult<T> =
  | NormalizedResult<T>
  | { ok: false; reason: "type_mismatch" | "unsafe_resource" };

function success<T>(value: T): SceneRendererProviderResultV1<T> {
  return { ok: true, value };
}

function failure<T>(
  reason: BrowserPreviewProviderFailureReasonV1,
): SceneRendererProviderResultV1<T> {
  return { ok: false, reason };
}

function mutationFailure(
  reason: "unavailable" | "type_mismatch" | "unsafe_resource",
): BrowserPreviewMappingResultV1 {
  return { ok: false, reason };
}

function isObject(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === "object" && value !== null;
}

function isSafeByteCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isPositiveFinite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function safeFinalize(finalizer: (() => void) | undefined): void {
  if (finalizer === undefined) return;
  try {
    finalizer();
  } catch {
    // Browser-owned cleanup is best effort and never exposes a hostile error.
  }
}

function cancellationError(): Error {
  const error = new Error("Browser resource operation cancelled.");
  error.name = "AbortError";
  return error;
}

function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted === true) throw cancellationError();
}

function mediaKey(identity: BrowserPreviewMediaIdentityV1): string | null {
  try {
    if (!isObject(identity)) return null;
    if (identity.source === "templateAsset") {
      if (
        typeof identity.dependencyId !== "string" ||
        typeof identity.resourceId !== "string" ||
        typeof identity.version !== "string" ||
        typeof identity.mediaType !== "string"
      ) {
        return null;
      }
      return JSON.stringify([
        "templateAsset",
        identity.dependencyId,
        identity.resourceId,
        identity.version,
        identity.mediaType,
      ]);
    }
    if (identity.source === "runtimeMedia") {
      const media = identity.media;
      if (
        !isObject(media) ||
        typeof media.mediaId !== "string" ||
        typeof media.mediaType !== "string"
      ) {
        return null;
      }
      return JSON.stringify(["runtimeMedia", media.mediaId, media.mediaType]);
    }
    return null;
  } catch {
    return null;
  }
}

function mediaType(identity: BrowserPreviewMediaIdentityV1): string | null {
  try {
    return identity.source === "templateAsset"
      ? identity.mediaType
      : identity.media.mediaType;
  } catch {
    return null;
  }
}

function fontKey(identity: BrowserPreviewFontIdentityV1): string | null {
  try {
    if (!isObject(identity) || typeof identity.source !== "string") return null;
    if (identity.source === "templateDependency") {
      if (
        typeof identity.dependencyId !== "string" ||
        typeof identity.resourceId !== "string" ||
        typeof identity.version !== "string"
      ) {
        return null;
      }
      return JSON.stringify([
        identity.source,
        identity.dependencyId,
        identity.resourceId,
        identity.version,
      ]);
    }
    if (identity.source === "catalog") {
      if (
        typeof identity.fontId !== "string" ||
        typeof identity.version !== "string"
      ) {
        return null;
      }
      return JSON.stringify([
        identity.source,
        identity.fontId,
        identity.version,
      ]);
    }
    if (identity.source === "projectCustom") {
      if (
        typeof identity.fontId !== "string" ||
        typeof identity.assetId !== "string"
      ) {
        return null;
      }
      return JSON.stringify([
        identity.source,
        identity.fontId,
        identity.assetId,
      ]);
    }
    return null;
  } catch {
    return null;
  }
}

function deviceKey(identity: BrowserPreviewDeviceIdentityV1): string | null {
  try {
    if (
      !isObject(identity) ||
      typeof identity.dependencyId !== "string" ||
      typeof identity.resourceId !== "string" ||
      typeof identity.version !== "string"
    ) {
      return null;
    }
    return JSON.stringify([
      identity.dependencyId,
      identity.resourceId,
      identity.version,
    ]);
  } catch {
    return null;
  }
}

function readBlob(
  blob: unknown,
): { ok: true; blob: Blob; size: number; type: string } | { ok: false } {
  try {
    if (!isObject(blob)) return { ok: false };
    const size = blob.size;
    const type = blob.type;
    if (
      !isSafeByteCount(size) ||
      typeof type !== "string" ||
      type.length === 0
    ) {
      return { ok: false };
    }
    return { ok: true, blob: blob as unknown as Blob, size, type };
  } catch {
    return { ok: false };
  }
}

function admitImageSource(
  source: BrowserPreviewImageSourceV1,
): AdmissionResult<NormalizedImageSource> {
  try {
    if (source.kind === "local_blob") {
      const blob = readBlob(source.blob);
      if (!blob.ok) return { ok: false, reason: "unsafe_resource" };
      if (!IMAGE_MIMES.has(blob.type as BrowserPreviewImageMimeV1)) {
        return { ok: false, reason: "type_mismatch" };
      }
      if (blob.size > IMAGE_BYTE_LIMIT) {
        return { ok: false, reason: "unsafe_resource" };
      }
      return {
        ok: true,
        localBytes: blob.size,
        value: {
          kind: "local_blob",
          blob: blob.blob,
          mimeType: blob.type,
          encodedBytes: blob.size,
        },
      };
    }
    if (source.kind !== "authorized_image" || !isObject(source.handle)) {
      return { ok: false, reason: "unsafe_resource" };
    }
    const handle = source.handle;
    if (!IMAGE_MIMES.has(handle.mimeType)) {
      return { ok: false, reason: "type_mismatch" };
    }
    if (
      !isSafeByteCount(handle.encodedBytes) ||
      handle.encodedBytes > IMAGE_BYTE_LIMIT
    ) {
      return { ok: false, reason: "unsafe_resource" };
    }
    if (handle.state === "not_ready") {
      return {
        ok: true,
        localBytes: 0,
        value: {
          kind: "authorized_image",
          state: "not_ready",
          mimeType: handle.mimeType,
          encodedBytes: handle.encodedBytes,
        },
      };
    }
    if (
      handle.state !== "ready" ||
      handle.originClean !== true ||
      !isPositiveSafeInteger(handle.intrinsicWidth) ||
      !isPositiveSafeInteger(handle.intrinsicHeight)
    ) {
      return { ok: false, reason: "unsafe_resource" };
    }
    return {
      ok: true,
      localBytes: 0,
      value: {
        kind: "authorized_image",
        state: "ready",
        mimeType: handle.mimeType,
        encodedBytes: handle.encodedBytes,
        value: {
          mediaType: "image",
          drawable: handle.drawable,
          intrinsicWidth: handle.intrinsicWidth,
          intrinsicHeight: handle.intrinsicHeight,
          originClean: true,
        },
        finalize:
          typeof handle.finalize === "function"
            ? handle.finalize.bind(handle)
            : undefined,
      },
    };
  } catch {
    return { ok: false, reason: "unsafe_resource" };
  }
}

function admitVideoSource(
  source: BrowserPreviewVideoSourceV1,
): AdmissionResult<NormalizedVideoSource> {
  try {
    if (source.kind === "local_blob") {
      const blob = readBlob(source.blob);
      if (!blob.ok) return { ok: false, reason: "unsafe_resource" };
      if (!VIDEO_MIMES.has(blob.type as BrowserPreviewVideoMimeV1)) {
        return { ok: false, reason: "type_mismatch" };
      }
      if (blob.size > VIDEO_BYTE_LIMIT) {
        return { ok: false, reason: "unsafe_resource" };
      }
      return {
        ok: true,
        localBytes: blob.size,
        value: {
          kind: "local_blob",
          blob: blob.blob,
          mimeType: blob.type,
          encodedBytes: blob.size,
        },
      };
    }
    if (source.kind !== "authorized_video" || !isObject(source.handle)) {
      return { ok: false, reason: "unsafe_resource" };
    }
    const handle = source.handle;
    if (!VIDEO_MIMES.has(handle.mimeType)) {
      return { ok: false, reason: "type_mismatch" };
    }
    if (
      !isSafeByteCount(handle.encodedBytes) ||
      handle.encodedBytes > VIDEO_BYTE_LIMIT
    ) {
      return { ok: false, reason: "unsafe_resource" };
    }
    if (handle.state === "not_ready") {
      return {
        ok: true,
        localBytes: 0,
        value: {
          kind: "authorized_video",
          state: "not_ready",
          mimeType: handle.mimeType,
          encodedBytes: handle.encodedBytes,
        },
      };
    }
    if (handle.state !== "ready" || handle.originClean !== true) {
      return { ok: false, reason: "unsafe_resource" };
    }
    return {
      ok: true,
      localBytes: 0,
      value: {
        kind: "authorized_video",
        state: "ready",
        mimeType: handle.mimeType,
        encodedBytes: handle.encodedBytes,
        handle: handle.handle,
        width: handle.width,
        height: handle.height,
        durationMs: handle.durationMs,
        reliableFps: handle.reliableFps,
        originClean: true,
        finalize:
          typeof handle.finalize === "function"
            ? handle.finalize.bind(handle)
            : undefined,
      },
    };
  } catch {
    return { ok: false, reason: "unsafe_resource" };
  }
}

function admitFontSource(
  source: BrowserPreviewFontSourceV1,
): AdmissionResult<NormalizedFontSource> {
  try {
    if (source.kind === "local_font") {
      const blob = readBlob(source.blob);
      if (
        !blob.ok ||
        typeof source.cssFamily !== "string" ||
        source.cssFamily.length === 0
      ) {
        return { ok: false, reason: "unsafe_resource" };
      }
      const expectedMime = FONT_MIME_BY_FORMAT[source.format];
      if (expectedMime === undefined || blob.type !== expectedMime) {
        return { ok: false, reason: "type_mismatch" };
      }
      if (blob.size > FONT_BYTE_LIMIT) {
        return { ok: false, reason: "unsafe_resource" };
      }
      return {
        ok: true,
        localBytes: blob.size,
        value: {
          kind: "local_font",
          blob: blob.blob,
          mimeType: expectedMime,
          encodedBytes: blob.size,
          cssFamily: source.cssFamily,
        },
      };
    }
    if (source.kind !== "approved_font" || !isObject(source.handle)) {
      return { ok: false, reason: "unsafe_resource" };
    }
    const handle = source.handle;
    const expectedMime = FONT_MIME_BY_FORMAT[handle.format];
    if (expectedMime === undefined || handle.mimeType !== expectedMime) {
      return { ok: false, reason: "type_mismatch" };
    }
    if (
      !isSafeByteCount(handle.encodedBytes) ||
      handle.encodedBytes > FONT_BYTE_LIMIT ||
      typeof handle.cssFamily !== "string" ||
      handle.cssFamily.length === 0 ||
      (handle.state !== "ready" && handle.state !== "not_ready")
    ) {
      return { ok: false, reason: "unsafe_resource" };
    }
    return {
      ok: true,
      localBytes: 0,
      value: {
        kind: "approved_font",
        state: handle.state,
        mimeType: handle.mimeType,
        encodedBytes: handle.encodedBytes,
        cssFamily: handle.cssFamily,
        finalize:
          typeof handle.finalize === "function"
            ? handle.finalize.bind(handle)
            : undefined,
      },
    };
  } catch {
    return { ok: false, reason: "unsafe_resource" };
  }
}

function imageDimensionsSafe(width: number, height: number): boolean {
  return (
    isPositiveSafeInteger(width) &&
    isPositiveSafeInteger(height) &&
    width <= IMAGE_AXIS_LIMIT &&
    height <= IMAGE_AXIS_LIMIT &&
    width * height <= IMAGE_PIXEL_LIMIT
  );
}

function videoMetadataFailure(video: {
  width: number;
  height: number;
  durationMs: number;
  reliableFps?: number | undefined;
  originClean: true;
}): BrowserPreviewProviderFailureReasonV1 | null {
  if (!isPositiveFinite(video.durationMs)) return "unavailable";
  if (
    !isPositiveSafeInteger(video.width) ||
    !isPositiveSafeInteger(video.height) ||
    video.width > VIDEO_WIDTH_LIMIT ||
    video.height > VIDEO_HEIGHT_LIMIT ||
    video.width * video.height > VIDEO_PIXEL_LIMIT ||
    video.durationMs > VIDEO_DURATION_LIMIT_MS
  ) {
    return "unsafe_resource";
  }
  if (
    video.reliableFps !== undefined &&
    (!isPositiveFinite(video.reliableFps) ||
      video.reliableFps > VIDEO_FPS_LIMIT)
  ) {
    return "unsafe_resource";
  }
  if (video.originClean !== true) return "unsafe_resource";
  return null;
}

function createEntry<TSource, TPrepared>(
  source: TSource,
  localBytes: number,
): ResourceEntry<TSource, TPrepared> {
  let sourceFinalizer: (() => void) | undefined;
  try {
    if (
      isObject(source) &&
      "finalize" in source &&
      typeof source.finalize === "function"
    ) {
      sourceFinalizer = source.finalize.bind(source);
    }
  } catch {
    sourceFinalizer = undefined;
  }
  return {
    source,
    localBytes,
    current: true,
    operations: 0,
    borrows: 0,
    finalized: false,
    objectUrl: undefined,
    revokeAttempted: false,
    cached: undefined,
    ownedFinalizers: sourceFinalizer === undefined ? [] : [sourceFinalizer],
  };
}

export function createBrowserPreviewResourceSessionV1(
  environment: BrowserPreviewResourceEnvironmentV1,
): BrowserPreviewResourceSessionV1 {
  const images = new Map<string, ImageEntry>();
  const videos = new Map<string, VideoEntry>();
  const fonts = new Map<string, FontEntry>();
  const devices = new Map<string, DeviceEntry>();
  let localBytes = 0;
  let disposed = false;

  const finalizeEntry = <TSource, TPrepared>(
    entry: ResourceEntry<TSource, TPrepared>,
  ): void => {
    if (
      entry.finalized ||
      entry.current ||
      entry.operations !== 0 ||
      entry.borrows !== 0
    ) {
      return;
    }
    entry.finalized = true;
    for (let index = entry.ownedFinalizers.length - 1; index >= 0; index -= 1) {
      safeFinalize(entry.ownedFinalizers[index]);
    }
    entry.ownedFinalizers.length = 0;
    if (entry.objectUrl !== undefined && !entry.revokeAttempted) {
      entry.revokeAttempted = true;
      try {
        environment.revokeObjectUrl(entry.objectUrl);
      } catch {
        // Revocation is attempted once and cleanup continues without disclosure.
      }
      entry.objectUrl = undefined;
    }
  };

  const retire = <TSource, TPrepared>(
    entry: ResourceEntry<TSource, TPrepared>,
  ): void => {
    if (!entry.current) return;
    entry.current = false;
    finalizeEntry(entry);
  };

  const beginOperation = <TSource, TPrepared>(
    entry: ResourceEntry<TSource, TPrepared>,
  ): boolean => {
    if (!entry.current || entry.finalized || disposed) return false;
    entry.operations += 1;
    return true;
  };

  const endOperation = <TSource, TPrepared>(
    entry: ResourceEntry<TSource, TPrepared>,
  ): void => {
    entry.operations = Math.max(0, entry.operations - 1);
    finalizeEntry(entry);
  };

  const ensureObjectUrl = <TSource extends NormalizedLocalSource, TPrepared>(
    entry: ResourceEntry<TSource, TPrepared>,
  ): string | null => {
    if (entry.objectUrl !== undefined) return entry.objectUrl;
    try {
      const url = environment.createObjectUrl(entry.source.blob);
      if (typeof url !== "string" || !url.startsWith("blob:")) {
        if (typeof url === "string" && url.length > 0) {
          try {
            environment.revokeObjectUrl(url);
          } catch {
            // Invalid environment output is contained without disclosure.
          }
        }
        return null;
      }
      entry.objectUrl = url;
      return url;
    } catch {
      return null;
    }
  };

  const install = <TSource, TPrepared>(
    map: Map<string, ResourceEntry<TSource, TPrepared>>,
    key: string,
    source: TSource,
    admittedBytes: number,
  ): BrowserPreviewMappingResultV1 => {
    if (disposed) return mutationFailure("unavailable");
    const previous = map.get(key);
    const prospective =
      localBytes - (previous?.localBytes ?? 0) + admittedBytes;
    if (
      !Number.isSafeInteger(prospective) ||
      prospective > AGGREGATE_LOCAL_BYTE_LIMIT
    ) {
      return mutationFailure("unsafe_resource");
    }
    const entry = createEntry<TSource, TPrepared>(source, admittedBytes);
    map.set(key, entry);
    localBytes = prospective;
    if (previous !== undefined) retire(previous);
    return { ok: true };
  };

  const remove = <TSource, TPrepared>(
    map: Map<string, ResourceEntry<TSource, TPrepared>>,
    key: string | null,
  ): void => {
    if (key === null) return;
    const entry = map.get(key);
    if (entry === undefined) return;
    map.delete(key);
    localBytes -= entry.localBytes;
    retire(entry);
  };

  const session: BrowserPreviewResourceSessionV1 = {
    setImageMapping(identity, source) {
      if (disposed) return mutationFailure("unavailable");
      const key = mediaKey(identity);
      if (key === null || mediaType(identity) !== "image") {
        return mutationFailure("type_mismatch");
      }
      const admitted = admitImageSource(source);
      if (!admitted.ok) return mutationFailure(admitted.reason);
      return install(images, key, admitted.value, admitted.localBytes);
    },

    setVideoMapping(identity, source) {
      if (disposed) return mutationFailure("unavailable");
      const key = mediaKey(identity);
      if (key === null || mediaType(identity) !== "video") {
        return mutationFailure("type_mismatch");
      }
      const admitted = admitVideoSource(source);
      if (!admitted.ok) return mutationFailure(admitted.reason);
      return install(videos, key, admitted.value, admitted.localBytes);
    },

    setFontMapping(identity, source) {
      if (disposed) return mutationFailure("unavailable");
      const key = fontKey(identity);
      if (key === null) return mutationFailure("type_mismatch");
      const admitted = admitFontSource(source);
      if (!admitted.ok) return mutationFailure(admitted.reason);
      return install(fonts, key, admitted.value, admitted.localBytes);
    },

    setDeviceMapping(identity, source) {
      if (disposed) return mutationFailure("unavailable");
      const key = deviceKey(identity);
      try {
        if (
          key === null ||
          !isObject(source) ||
          source.kind !== "trusted_device" ||
          !isObject(source.asset)
        ) {
          return mutationFailure("type_mismatch");
        }
        const normalized: NormalizedDeviceSource = {
          asset: source.asset,
          finalize:
            typeof source.finalize === "function"
              ? source.finalize.bind(source)
              : undefined,
        };
        return install(devices, key, normalized, 0);
      } catch {
        return mutationFailure("unsafe_resource");
      }
    },

    removeImageMapping(identity) {
      remove(images, mediaKey(identity));
    },

    removeVideoMapping(identity) {
      remove(videos, mediaKey(identity));
    },

    removeFontMapping(identity) {
      remove(fonts, fontKey(identity));
    },

    removeDeviceMapping(identity) {
      remove(devices, deviceKey(identity));
    },

    createRenderResourceScope() {
      let settled = false;
      const cleanups: Array<() => void> = [];

      const registerBorrow = <TSource, TPrepared>(
        entry: ResourceEntry<TSource, TPrepared>,
      ): boolean => {
        if (settled || !entry.current || entry.finalized || disposed)
          return false;
        entry.borrows += 1;
        cleanups.push(() => {
          entry.borrows = Math.max(0, entry.borrows - 1);
          finalizeEntry(entry);
        });
        return true;
      };

      const registerTransient = (cleanup: () => void): boolean => {
        if (settled) return false;
        cleanups.push(cleanup);
        return true;
      };

      const prepareImage = async (
        identity: BrowserPreviewMediaIdentityV1,
        signal?: AbortSignal,
      ): Promise<SceneRendererProviderResultV1<PreparedImageV1>> => {
        throwIfAborted(signal);
        if (settled || disposed) return failure("unavailable");
        const key = mediaKey(identity);
        if (key === null) return failure("type_mismatch");
        if (mediaType(identity) !== "image") {
          return videos.has(key)
            ? failure("type_mismatch")
            : failure("unavailable");
        }
        const entry = images.get(key);
        if (entry === undefined || !beginOperation(entry))
          return failure("unavailable");
        try {
          throwIfAborted(signal);
          if (
            entry.source.kind === "authorized_image" &&
            entry.source.state === "not_ready"
          ) {
            return failure("not_ready");
          }
          if (entry.cached === undefined) {
            if (entry.source.kind === "authorized_image") {
              const value = entry.source.value;
              if (
                !imageDimensionsSafe(
                  value.intrinsicWidth,
                  value.intrinsicHeight,
                )
              ) {
                return failure("unsafe_resource");
              }
              const release = () => undefined;
              entry.cached = { value, release };
            } else {
              const objectUrl = ensureObjectUrl(
                entry as ResourceEntry<NormalizedLocalSource, PreparedImageV1>,
              );
              if (objectUrl === null) return failure("unavailable");
              let decoded;
              try {
                decoded = await environment.decodeImage(objectUrl, signal);
              } catch {
                throwIfAborted(signal);
                return failure("unavailable");
              }
              if (signal?.aborted === true) {
                safeFinalize(decoded.release);
                throw cancellationError();
              }
              if (
                !imageDimensionsSafe(
                  decoded.intrinsicWidth,
                  decoded.intrinsicHeight,
                )
              ) {
                safeFinalize(decoded.release);
                return failure("unsafe_resource");
              }
              if (
                decoded.decodedMimeType !== undefined &&
                decoded.decodedMimeType !== entry.source.mimeType
              ) {
                safeFinalize(decoded.release);
                return failure("type_mismatch");
              }
              if (decoded.originClean !== true) {
                safeFinalize(decoded.release);
                return failure("unsafe_resource");
              }
              const value: PreparedImageV1 = {
                mediaType: "image",
                drawable: decoded.drawable,
                intrinsicWidth: decoded.intrinsicWidth,
                intrinsicHeight: decoded.intrinsicHeight,
                originClean: true,
              };
              if (entry.cached === undefined) {
                entry.cached = { value, release: decoded.release };
                entry.ownedFinalizers.push(decoded.release);
              } else {
                safeFinalize(decoded.release);
              }
            }
          }
          throwIfAborted(signal);
          if (
            !entry.current ||
            entry.cached === undefined ||
            !registerBorrow(entry)
          ) {
            return failure("unavailable");
          }
          return success(entry.cached.value);
        } catch {
          throwIfAborted(signal);
          return failure("unavailable");
        } finally {
          endOperation(entry);
        }
      };

      const prepareVideoFrame = async (
        request: PreparedVideoFrameRequestV1,
        signal?: AbortSignal,
      ): Promise<SceneRendererProviderResultV1<PreparedVideoFrameV1>> => {
        throwIfAborted(signal);
        if (settled || disposed) return failure("unavailable");
        let identity: BrowserPreviewMediaIdentityV1;
        let requestedPlaybackMs: number;
        let loop: boolean;
        let muted: boolean;
        try {
          identity = request.source;
          requestedPlaybackMs = request.requestedPlaybackMs;
          loop = request.loop;
          muted = request.muted;
        } catch {
          return failure("type_mismatch");
        }
        const key = mediaKey(identity);
        if (key === null) return failure("type_mismatch");
        if (mediaType(identity) !== "video") {
          return images.has(key)
            ? failure("type_mismatch")
            : failure("unavailable");
        }
        if (
          typeof requestedPlaybackMs !== "number" ||
          !Number.isFinite(requestedPlaybackMs) ||
          requestedPlaybackMs < 0 ||
          typeof loop !== "boolean" ||
          typeof muted !== "boolean"
        ) {
          return failure("type_mismatch");
        }
        const entry = videos.get(key);
        if (entry === undefined || !beginOperation(entry))
          return failure("unavailable");
        try {
          throwIfAborted(signal);
          if (
            entry.source.kind === "authorized_video" &&
            entry.source.state === "not_ready"
          ) {
            return failure("not_ready");
          }
          if (entry.video === undefined) {
            if (entry.source.kind === "authorized_video") {
              const source = entry.source;
              const value = {
                handle: source.handle,
                width: source.width,
                height: source.height,
                durationMs: source.durationMs,
                reliableFps: source.reliableFps,
                originClean: true as const,
              };
              const release = () => undefined;
              entry.video = { value, release };
            } else {
              const objectUrl = ensureObjectUrl(
                entry as ResourceEntry<NormalizedLocalSource, never>,
              );
              if (objectUrl === null) return failure("unavailable");
              let loaded;
              try {
                loaded = await environment.loadVideo(objectUrl, signal);
              } catch {
                throwIfAborted(signal);
                return failure("unavailable");
              }
              if (signal?.aborted === true) {
                safeFinalize(loaded.release);
                throw cancellationError();
              }
              if (
                loaded.decodedMimeType !== undefined &&
                loaded.decodedMimeType !== entry.source.mimeType
              ) {
                safeFinalize(loaded.release);
                return failure("type_mismatch");
              }
              const value = {
                handle: loaded.handle,
                width: loaded.width,
                height: loaded.height,
                durationMs: loaded.durationMs,
                reliableFps: loaded.reliableFps,
                originClean: loaded.originClean,
              };
              if (entry.video === undefined) {
                entry.video = { value, release: loaded.release };
                entry.ownedFinalizers.push(loaded.release);
              } else {
                safeFinalize(loaded.release);
              }
            }
          }
          const video = entry.video?.value;
          if (video === undefined) return failure("unavailable");
          const metadataFailure = videoMetadataFailure(video);
          if (metadataFailure !== null) return failure(metadataFailure);
          const resolvedPlaybackMs = loop
            ? requestedPlaybackMs % video.durationMs
            : Math.min(requestedPlaybackMs, video.durationMs);
          let snapshot;
          try {
            snapshot = await environment.snapshotVideo(
              {
                ...video,
                release: () => undefined,
              },
              resolvedPlaybackMs,
              muted,
              signal,
            );
          } catch {
            throwIfAborted(signal);
            return failure("unavailable");
          }
          if (signal?.aborted === true) {
            safeFinalize(snapshot.release);
            throw cancellationError();
          }
          if (
            snapshot.resolvedPlaybackMs !== resolvedPlaybackMs ||
            snapshot.intrinsicWidth !== video.width ||
            snapshot.intrinsicHeight !== video.height ||
            snapshot.originClean !== true
          ) {
            safeFinalize(snapshot.release);
            return failure("unavailable");
          }
          if (!entry.current || !registerTransient(snapshot.release)) {
            safeFinalize(snapshot.release);
            return failure("unavailable");
          }
          return success({
            mediaType: "video",
            drawable: snapshot.drawable,
            intrinsicWidth: snapshot.intrinsicWidth,
            intrinsicHeight: snapshot.intrinsicHeight,
            originClean: true,
            resolvedPlaybackMs,
          });
        } catch {
          throwIfAborted(signal);
          return failure("unavailable");
        } finally {
          endOperation(entry);
        }
      };

      const prepareFont = async (
        identity: BrowserPreviewFontIdentityV1,
        signal?: AbortSignal,
      ): Promise<SceneRendererProviderResultV1<PreparedFontV1>> => {
        throwIfAborted(signal);
        if (settled || disposed) return failure("unavailable");
        const key = fontKey(identity);
        if (key === null) return failure("type_mismatch");
        const entry = fonts.get(key);
        if (entry === undefined || !beginOperation(entry))
          return failure("unavailable");
        try {
          throwIfAborted(signal);
          if (
            entry.source.kind === "approved_font" &&
            entry.source.state === "not_ready"
          ) {
            return failure("not_ready");
          }
          if (entry.cached === undefined) {
            if (entry.source.kind === "approved_font") {
              const value: PreparedFontV1 = {
                cssFamily: entry.source.cssFamily,
                ready: true,
              };
              const release = () => undefined;
              entry.cached = { value, release };
            } else {
              let loaded;
              try {
                loaded = await environment.loadFont(
                  entry.source.blob,
                  entry.source.cssFamily,
                  signal,
                );
              } catch {
                throwIfAborted(signal);
                return failure("unavailable");
              }
              if (signal?.aborted === true) {
                safeFinalize(loaded.release);
                throw cancellationError();
              }
              if (
                loaded.ready !== true ||
                loaded.cssFamily !== entry.source.cssFamily
              ) {
                safeFinalize(loaded.release);
                return failure("unavailable");
              }
              entry.cached = {
                value: { cssFamily: loaded.cssFamily, ready: true },
                release: loaded.release,
              };
              entry.ownedFinalizers.push(loaded.release);
            }
          }
          throwIfAborted(signal);
          if (
            !entry.current ||
            entry.cached === undefined ||
            !registerBorrow(entry)
          ) {
            return failure("unavailable");
          }
          return success(entry.cached.value);
        } catch {
          throwIfAborted(signal);
          return failure("unavailable");
        } finally {
          endOperation(entry);
        }
      };

      const prepareDevice = async (
        identity: BrowserPreviewDeviceIdentityV1,
        signal?: AbortSignal,
      ): Promise<SceneRendererProviderResultV1<PreparedDeviceAssetV1>> => {
        throwIfAborted(signal);
        if (settled || disposed) return failure("unavailable");
        const key = deviceKey(identity);
        if (key === null) return failure("type_mismatch");
        const entry = devices.get(key);
        if (entry === undefined || !beginOperation(entry))
          return failure("unavailable");
        try {
          throwIfAborted(signal);
          if (entry.cached === undefined) {
            const release = () => undefined;
            entry.cached = { value: entry.source.asset, release };
          }
          if (!entry.current || !registerBorrow(entry))
            return failure("unavailable");
          return success(entry.cached.value);
        } catch {
          throwIfAborted(signal);
          return failure("unavailable");
        } finally {
          endOperation(entry);
        }
      };

      return {
        resourceProvider: {
          prepareImage,
          prepareVideoFrame,
          prepareFont,
          prepareDevice,
        },
        settle() {
          if (settled) return;
          settled = true;
          for (let index = cleanups.length - 1; index >= 0; index -= 1) {
            safeFinalize(cleanups[index]);
          }
          cleanups.length = 0;
        },
      };
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      localBytes = 0;
      for (const entry of images.values()) retire(entry);
      for (const entry of videos.values()) retire(entry);
      for (const entry of fonts.values()) retire(entry);
      for (const entry of devices.values()) retire(entry);
      images.clear();
      videos.clear();
      fonts.clear();
      devices.clear();
    },
  };

  return session;
}

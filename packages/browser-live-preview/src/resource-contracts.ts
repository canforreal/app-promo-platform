import type {
  PreparedDeviceAssetV1,
  PreparedFontV1,
  SceneRendererProviderResultV1,
  SceneRendererResourceProviderV1,
} from "@app-promo/scene-renderer";

export type BrowserPreviewMediaIdentityV1 = Parameters<
  SceneRendererResourceProviderV1["prepareImage"]
>[0];

export type BrowserPreviewFontIdentityV1 = Parameters<
  SceneRendererResourceProviderV1["prepareFont"]
>[0];

export type BrowserPreviewDeviceIdentityV1 = Parameters<
  SceneRendererResourceProviderV1["prepareDevice"]
>[0];

export type BrowserPreviewImageMimeV1 =
  "image/png" | "image/jpeg" | "image/webp";

export type BrowserPreviewVideoMimeV1 = "video/mp4" | "video/webm";

export type BrowserPreviewFontFormatV1 = "woff2" | "woff" | "ttf" | "otf";

export type BrowserPreviewFontMimeV1 =
  "font/woff2" | "font/woff" | "font/ttf" | "font/otf";

export interface BrowserPreviewLocalBlobSourceV1 {
  kind: "local_blob";
  blob: Blob;
}

export interface BrowserPreviewReadyImageHandleV1 {
  state: "ready";
  mimeType: BrowserPreviewImageMimeV1;
  encodedBytes: number;
  drawable: CanvasImageSource;
  intrinsicWidth: number;
  intrinsicHeight: number;
  originClean: true;
  finalize?(): void;
}

export interface BrowserPreviewNotReadyImageHandleV1 {
  state: "not_ready";
  mimeType: BrowserPreviewImageMimeV1;
  encodedBytes: number;
}

export type BrowserPreviewAuthorizedImageSourceV1 = {
  kind: "authorized_image";
  handle:
    BrowserPreviewReadyImageHandleV1 | BrowserPreviewNotReadyImageHandleV1;
};

export type BrowserPreviewImageSourceV1 =
  BrowserPreviewLocalBlobSourceV1 | BrowserPreviewAuthorizedImageSourceV1;

export interface BrowserPreviewReadyVideoHandleV1 {
  state: "ready";
  mimeType: BrowserPreviewVideoMimeV1;
  encodedBytes: number;
  handle: HTMLVideoElement;
  width: number;
  height: number;
  durationMs: number;
  reliableFps?: number | undefined;
  originClean: true;
  finalize?(): void;
}

export interface BrowserPreviewNotReadyVideoHandleV1 {
  state: "not_ready";
  mimeType: BrowserPreviewVideoMimeV1;
  encodedBytes: number;
}

export type BrowserPreviewAuthorizedVideoSourceV1 = {
  kind: "authorized_video";
  handle:
    BrowserPreviewReadyVideoHandleV1 | BrowserPreviewNotReadyVideoHandleV1;
};

export type BrowserPreviewVideoSourceV1 =
  BrowserPreviewLocalBlobSourceV1 | BrowserPreviewAuthorizedVideoSourceV1;

export interface BrowserPreviewReadyFontHandleV1 {
  state: "ready";
  format: BrowserPreviewFontFormatV1;
  mimeType: BrowserPreviewFontMimeV1;
  encodedBytes: number;
  cssFamily: string;
  finalize?(): void;
}

export interface BrowserPreviewNotReadyFontHandleV1 {
  state: "not_ready";
  format: BrowserPreviewFontFormatV1;
  mimeType: BrowserPreviewFontMimeV1;
  encodedBytes: number;
  cssFamily: string;
}

export type BrowserPreviewApprovedFontSourceV1 = {
  kind: "approved_font";
  handle: BrowserPreviewReadyFontHandleV1 | BrowserPreviewNotReadyFontHandleV1;
};

export interface BrowserPreviewLocalFontSourceV1 {
  kind: "local_font";
  blob: Blob;
  format: BrowserPreviewFontFormatV1;
  cssFamily: string;
}

export type BrowserPreviewFontSourceV1 =
  BrowserPreviewLocalFontSourceV1 | BrowserPreviewApprovedFontSourceV1;

export interface BrowserPreviewTrustedDeviceSourceV1 {
  kind: "trusted_device";
  asset: PreparedDeviceAssetV1;
  finalize?(): void;
}

export interface BrowserPreviewDecodedImageV1 {
  decodedMimeType?: BrowserPreviewImageMimeV1 | undefined;
  drawable: CanvasImageSource;
  intrinsicWidth: number;
  intrinsicHeight: number;
  originClean: true;
  release(): void;
}

export interface BrowserPreviewDecodedVideoV1 {
  decodedMimeType?: BrowserPreviewVideoMimeV1 | undefined;
  handle: HTMLVideoElement;
  width: number;
  height: number;
  durationMs: number;
  reliableFps?: number | undefined;
  originClean: true;
  release(): void;
}

export interface BrowserPreviewVideoSnapshotV1 {
  drawable: CanvasImageSource;
  intrinsicWidth: number;
  intrinsicHeight: number;
  originClean: true;
  resolvedPlaybackMs: number;
  release(): void;
}

export interface BrowserPreviewLoadedFontV1 extends PreparedFontV1 {
  release(): void;
}

export interface BrowserPreviewResourceEnvironmentV1 {
  createObjectUrl(blob: Blob): string;
  revokeObjectUrl(url: string): void;
  decodeImage(
    objectUrl: string,
    signal?: AbortSignal,
  ): Promise<BrowserPreviewDecodedImageV1>;
  loadVideo(
    objectUrl: string,
    signal?: AbortSignal,
  ): Promise<BrowserPreviewDecodedVideoV1>;
  snapshotVideo(
    video: BrowserPreviewDecodedVideoV1,
    resolvedPlaybackMs: number,
    muted: boolean,
    signal?: AbortSignal,
  ): Promise<BrowserPreviewVideoSnapshotV1>;
  loadFont(
    blob: Blob,
    cssFamily: string,
    signal?: AbortSignal,
  ): Promise<BrowserPreviewLoadedFontV1>;
}

export type BrowserPreviewMappingResultV1 =
  | { ok: true }
  | {
      ok: false;
      reason: "unavailable" | "type_mismatch" | "unsafe_resource";
    };

export interface BrowserPreviewRenderResourceScopeV1 {
  readonly resourceProvider: SceneRendererResourceProviderV1;
  settle(): void;
}

export interface BrowserPreviewResourceSessionV1 {
  setImageMapping(
    identity: BrowserPreviewMediaIdentityV1,
    source: BrowserPreviewImageSourceV1,
  ): BrowserPreviewMappingResultV1;
  setVideoMapping(
    identity: BrowserPreviewMediaIdentityV1,
    source: BrowserPreviewVideoSourceV1,
  ): BrowserPreviewMappingResultV1;
  setFontMapping(
    identity: BrowserPreviewFontIdentityV1,
    source: BrowserPreviewFontSourceV1,
  ): BrowserPreviewMappingResultV1;
  setDeviceMapping(
    identity: BrowserPreviewDeviceIdentityV1,
    source: BrowserPreviewTrustedDeviceSourceV1,
  ): BrowserPreviewMappingResultV1;
  removeImageMapping(identity: BrowserPreviewMediaIdentityV1): void;
  removeVideoMapping(identity: BrowserPreviewMediaIdentityV1): void;
  removeFontMapping(identity: BrowserPreviewFontIdentityV1): void;
  removeDeviceMapping(identity: BrowserPreviewDeviceIdentityV1): void;
  createRenderResourceScope(): BrowserPreviewRenderResourceScopeV1;
  dispose(): void;
}

export type BrowserPreviewProviderFailureReasonV1 = Extract<
  SceneRendererProviderResultV1<never>,
  { ok: false }
>["reason"];

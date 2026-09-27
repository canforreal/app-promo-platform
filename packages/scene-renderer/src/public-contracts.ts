import type {
  ResolvedDeviceRefV1,
  ResolvedFontRefV1,
  ResolvedMediaSourceV1,
  ResolvedSceneGraphV1,
} from "@app-promo/template-engine";

export type SceneRendererCanvasV1 = HTMLCanvasElement | OffscreenCanvas;

export type SceneRendererContext2DV1 =
  CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export interface SceneRendererCanvasSurfaceV1 {
  canvas: SceneRendererCanvasV1;
  context: SceneRendererContext2DV1;
}

export interface SceneRendererTemporarySurfaceV1 extends SceneRendererCanvasSurfaceV1 {
  release(): void;
}

export interface SceneRendererSurfaceFactoryV1 {
  create(width: number, height: number): SceneRendererTemporarySurfaceV1;
}

export interface SceneRendererRenderInputV1 {
  graph: ResolvedSceneGraphV1;
  target: SceneRendererCanvasSurfaceV1;
  resourceProvider: SceneRendererResourceProviderV1;
  surfaceFactory: SceneRendererSurfaceFactoryV1;
  signal?: AbortSignal;
}

export interface SceneRendererRenderReceiptV1 {
  sceneGraphVersion: "1.1";
  renderedTimeMs: number;
  width: number;
  height: number;
}

export type SceneRendererErrorCodeV1 =
  | "invalid_scene_graph"
  | "invalid_render_target"
  | "resource_unavailable"
  | "resource_type_mismatch"
  | "font_unavailable"
  | "video_frame_unavailable"
  | "unsafe_canvas_resource"
  | "unsupported_canvas_environment"
  | "render_cancelled"
  | "effect_complexity_exceeded"
  | "renderer_invariant_violation";

export interface SceneRendererErrorV1 {
  code: SceneRendererErrorCodeV1;
  path: Array<string | number> | null;
  message: string;
}

export type SceneRendererResultV1<T> =
  { ok: true; value: T } | { ok: false; error: SceneRendererErrorV1 };

export interface PreparedDrawableV1 {
  drawable: CanvasImageSource;
  intrinsicWidth: number;
  intrinsicHeight: number;
  originClean: true;
}

export interface PreparedImageV1 extends PreparedDrawableV1 {
  mediaType: "image";
}

export interface PreparedVideoFrameRequestV1 {
  source: ResolvedMediaSourceV1;
  requestedPlaybackMs: number;
  loop: boolean;
  muted: boolean;
}

export interface PreparedVideoFrameV1 extends PreparedDrawableV1 {
  mediaType: "video";
  resolvedPlaybackMs: number;
}

export interface PreparedFontV1 {
  cssFamily: string;
  ready: true;
}

export interface PreparedDeviceScreenGeometryV1 {
  xRatio: number;
  yRatio: number;
  widthRatio: number;
  heightRatio: number;
  cornerRadiusRatio: number;
}

export interface PreparedDeviceAssetV1 {
  frameDrawable: PreparedImageV1;
  screen: PreparedDeviceScreenGeometryV1;
}

export type SceneRendererProviderResultV1<T> =
  | { ok: true; value: T }
  | {
      ok: false;
      reason: "unavailable" | "not_ready" | "type_mismatch" | "unsafe_resource";
    };

export interface SceneRendererResourceProviderV1 {
  prepareImage(
    source: ResolvedMediaSourceV1,
    signal?: AbortSignal,
  ): Promise<SceneRendererProviderResultV1<PreparedImageV1>>;

  prepareVideoFrame(
    request: PreparedVideoFrameRequestV1,
    signal?: AbortSignal,
  ): Promise<SceneRendererProviderResultV1<PreparedVideoFrameV1>>;

  prepareFont(
    font: ResolvedFontRefV1,
    signal?: AbortSignal,
  ): Promise<SceneRendererProviderResultV1<PreparedFontV1>>;

  prepareDevice(
    device: ResolvedDeviceRefV1,
    signal?: AbortSignal,
  ): Promise<SceneRendererProviderResultV1<PreparedDeviceAssetV1>>;
}

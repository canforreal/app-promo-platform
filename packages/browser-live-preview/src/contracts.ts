import type { SceneRendererCanvasSurfaceV1 } from "@app-promo/scene-renderer";

export type BrowserPreviewHostErrorCodeV1 =
  | "invalid_canvas_dimensions"
  | "invalid_viewport"
  | "unsupported_canvas_environment"
  | "canvas_operation_failed";

export interface BrowserPreviewHostErrorV1 {
  code: BrowserPreviewHostErrorCodeV1;
  message: string;
}

export type BrowserPreviewHostResultV1<T> =
  { ok: true; value: T } | { ok: false; error: BrowserPreviewHostErrorV1 };

export interface BrowserPreviewCanvasEnvironmentV1 {
  createCanvas(): HTMLCanvasElement;
}

export interface BrowserPreviewCanvasCapabilityV1 {
  supported: true;
}

export interface BrowserPreviewBackingSizeReceiptV1 {
  resized: boolean;
  widthChanged: boolean;
  heightChanged: boolean;
}

export interface BrowserPreviewContainSizeV1 {
  scale: number;
  displayWidth: number;
  displayHeight: number;
}

export type BrowserPreviewDisplayTargetV1 = SceneRendererCanvasSurfaceV1;

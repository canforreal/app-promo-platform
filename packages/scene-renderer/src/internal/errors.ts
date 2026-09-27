import type {
  SceneRendererErrorCodeV1,
  SceneRendererErrorV1,
  SceneRendererResultV1,
} from "../public-contracts.js";

const ERROR_MESSAGES: Readonly<Record<SceneRendererErrorCodeV1, string>> = {
  invalid_scene_graph: "Scene graph is invalid.",
  invalid_render_target: "Render target is invalid.",
  resource_unavailable: "A required resource is unavailable.",
  resource_type_mismatch: "A resource has an incompatible type.",
  font_unavailable: "A required font is unavailable.",
  video_frame_unavailable: "A required video frame is unavailable.",
  unsafe_canvas_resource: "A resource is unsafe for Canvas rendering.",
  unsupported_canvas_environment: "The Canvas environment is unsupported.",
  render_cancelled: "Rendering was cancelled.",
  effect_complexity_exceeded: "Effect complexity exceeds the renderer limit.",
  renderer_invariant_violation: "The renderer could not complete safely.",
};

export function createRendererErrorV1(
  code: SceneRendererErrorCodeV1,
  path: Array<string | number> | null = null,
): SceneRendererErrorV1 {
  return {
    code,
    path: path === null ? null : [...path],
    message: ERROR_MESSAGES[code],
  };
}

export function rendererFailureV1<T = never>(
  code: SceneRendererErrorCodeV1,
  path: Array<string | number> | null = null,
): SceneRendererResultV1<T> {
  return { ok: false, error: createRendererErrorV1(code, path) };
}

export function rendererSuccessV1<T>(value: T): SceneRendererResultV1<T> {
  return { ok: true, value };
}

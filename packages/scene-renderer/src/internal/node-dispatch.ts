import type { ResolvedVisualNodeV1 } from "@app-promo/template-engine";

import type {
  SceneRendererContext2DV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import {
  renderDeviceNodeToScratchV1,
  renderVideoNodeToScratchV1,
} from "./device-video-rendering.js";
import { renderEffectNodeToScratchV1 } from "./effect-rendering.js";
import { rendererFailureV1 } from "./errors.js";
import {
  renderCardNodeToScratchV1,
  renderImageNodeToScratchV1,
  renderShapeNodeToScratchV1,
} from "./image-shape-card-rendering.js";
import type { PreparedNodeResourcesV1 } from "./resource-preparation.js";
import { renderTextNodeToScratchV1 } from "./text-rendering.js";

type RendererPathV1 = ReadonlyArray<string | number>;

function invariantAt(path: RendererPathV1): SceneRendererResultV1<void> {
  return rendererFailureV1("renderer_invariant_violation", [...path]);
}

export function dispatchPreparedNodeV1(
  context: SceneRendererContext2DV1,
  node: ResolvedVisualNodeV1,
  prepared: PreparedNodeResourcesV1,
  path: RendererPathV1,
): SceneRendererResultV1<void> {
  if (node.type !== prepared.type) return invariantAt(path);

  switch (node.type) {
    case "text":
      return prepared.type === "text"
        ? renderTextNodeToScratchV1(context, node, prepared.font, path)
        : invariantAt(path);
    case "image":
      return prepared.type === "image"
        ? renderImageNodeToScratchV1(context, node, prepared.image, path)
        : invariantAt(path);
    case "video":
      return prepared.type === "video"
        ? renderVideoNodeToScratchV1(context, node, prepared.frame, path)
        : invariantAt(path);
    case "shape":
      return renderShapeNodeToScratchV1(context, node, path);
    case "device":
      return prepared.type === "device"
        ? renderDeviceNodeToScratchV1(
            context,
            node,
            prepared.device,
            prepared.screen,
            path,
          )
        : invariantAt(path);
    case "card":
      return renderCardNodeToScratchV1(context, node, path);
    case "effect":
      return renderEffectNodeToScratchV1(context, node, path);
  }
}

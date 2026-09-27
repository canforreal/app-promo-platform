import type {
  ResolvedMediaSourceV1,
  ResolvedSceneGraphV1,
  ResolvedVisualNodeV1,
} from "@app-promo/template-engine";

import type {
  PreparedDeviceAssetV1,
  PreparedFontV1,
  PreparedImageV1,
  PreparedVideoFrameV1,
  SceneRendererResourceProviderV1,
  SceneRendererResultV1,
} from "../public-contracts.js";
import { rendererFailureV1, rendererSuccessV1 } from "./errors.js";
import {
  validatePreparedDeviceAssetV1,
  validatePreparedFontV1,
  validatePreparedImageV1,
  validatePreparedVideoFrameV1,
} from "./prepared-resources.js";
import { invokeProviderOperationV1 } from "./provider-errors.js";

type RendererPathV1 = Array<string | number>;

export type PreparedNodeResourcesV1 =
  | { type: "text"; font: PreparedFontV1 }
  | { type: "image"; image: PreparedImageV1 }
  | { type: "video"; frame: PreparedVideoFrameV1 }
  | { type: "shape" }
  | {
      type: "device";
      device: PreparedDeviceAssetV1;
      screen: PreparedImageV1 | PreparedVideoFrameV1;
    }
  | { type: "card" }
  | { type: "effect" };

export type PreparedSceneResourcesV1 = readonly PreparedNodeResourcesV1[];

function mediaType(source: ResolvedMediaSourceV1): "image" | "video" | "audio" {
  return source.source === "templateAsset"
    ? source.mediaType
    : source.media.mediaType;
}

async function prepareNodeV1(
  node: ResolvedVisualNodeV1,
  path: RendererPathV1,
  provider: SceneRendererResourceProviderV1,
  signal: AbortSignal | undefined,
): Promise<SceneRendererResultV1<PreparedNodeResourcesV1>> {
  switch (node.type) {
    case "text": {
      const resourcePath = [...path, "font"];
      const prepared = await invokeProviderOperationV1(
        "prepareFont",
        resourcePath,
        signal,
        () => provider.prepareFont(node.font, signal),
        false,
      );
      if (!prepared.ok) return prepared;
      const validated = validatePreparedFontV1(prepared.value, resourcePath);
      return validated.ok
        ? rendererSuccessV1({ type: "text", font: validated.value })
        : validated;
    }
    case "image": {
      const resourcePath = [...path, "source"];
      const prepared = await invokeProviderOperationV1(
        "prepareImage",
        resourcePath,
        signal,
        () => provider.prepareImage(node.source, signal),
        false,
      );
      if (!prepared.ok) return prepared;
      const validated = validatePreparedImageV1(prepared.value, resourcePath);
      return validated.ok
        ? rendererSuccessV1({ type: "image", image: validated.value })
        : validated;
    }
    case "video": {
      const resourcePath = [...path, "source"];
      const prepared = await invokeProviderOperationV1(
        "prepareVideoFrame",
        resourcePath,
        signal,
        () =>
          provider.prepareVideoFrame(
            {
              source: node.source,
              requestedPlaybackMs: node.requestedPlaybackMs,
              loop: node.loop,
              muted: node.muted,
            },
            signal,
          ),
        false,
      );
      if (!prepared.ok) return prepared;
      const validated = validatePreparedVideoFrameV1(
        prepared.value,
        resourcePath,
      );
      return validated.ok
        ? rendererSuccessV1({ type: "video", frame: validated.value })
        : validated;
    }
    case "shape":
      return rendererSuccessV1({ type: "shape" });
    case "card":
      return rendererSuccessV1({ type: "card" });
    case "effect":
      return rendererSuccessV1({ type: "effect" });
    case "device": {
      const devicePath = [...path, "device"];
      const preparedDevice = await invokeProviderOperationV1(
        "prepareDevice",
        devicePath,
        signal,
        () => provider.prepareDevice(node.device, signal),
        false,
      );
      if (!preparedDevice.ok) return preparedDevice;
      const device = validatePreparedDeviceAssetV1(
        preparedDevice.value,
        devicePath,
      );
      if (!device.ok) return device;

      const screenPath = [...path, "screenSource"];
      const screenType = mediaType(node.screenSource);
      if (screenType === "image") {
        const preparedScreen = await invokeProviderOperationV1(
          "prepareImage",
          screenPath,
          signal,
          () => provider.prepareImage(node.screenSource, signal),
          false,
        );
        if (!preparedScreen.ok) return preparedScreen;
        const screen = validatePreparedImageV1(
          preparedScreen.value,
          screenPath,
        );
        return screen.ok
          ? rendererSuccessV1({
              type: "device",
              device: device.value,
              screen: screen.value,
            })
          : screen;
      }
      if (screenType === "video" && node.screenPlayback !== null) {
        const preparedScreen = await invokeProviderOperationV1(
          "prepareVideoFrame",
          screenPath,
          signal,
          () =>
            provider.prepareVideoFrame(
              {
                source: node.screenSource,
                requestedPlaybackMs: node.screenPlayback!.requestedPlaybackMs,
                loop: node.screenPlayback!.loop,
                muted: node.screenPlayback!.muted,
              },
              signal,
            ),
          false,
        );
        if (!preparedScreen.ok) return preparedScreen;
        const screen = validatePreparedVideoFrameV1(
          preparedScreen.value,
          screenPath,
        );
        return screen.ok
          ? rendererSuccessV1({
              type: "device",
              device: device.value,
              screen: screen.value,
            })
          : screen;
      }
      return rendererFailureV1("renderer_invariant_violation", path);
    }
  }
}

export async function prepareSceneGraphResourcesV1(
  graph: ResolvedSceneGraphV1,
  provider: SceneRendererResourceProviderV1,
  signal: AbortSignal | undefined,
): Promise<SceneRendererResultV1<readonly PreparedSceneResourcesV1[]>> {
  const scenes: PreparedNodeResourcesV1[][] = [];
  for (const [sceneIndex, scene] of graph.activeScenes.entries()) {
    const resources: PreparedNodeResourcesV1[] = [];
    for (const [layerIndex, node] of scene.layers.entries()) {
      const prepared = await prepareNodeV1(
        node,
        ["activeScenes", sceneIndex, "layers", layerIndex],
        provider,
        signal,
      );
      if (!prepared.ok) return prepared;
      resources.push(prepared.value);
    }
    scenes.push(resources);
  }
  return rendererSuccessV1(scenes);
}

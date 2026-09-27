import { resolveAspectAdjustedLayerBaseV1 } from "../compilation/aspect.js";
import type { TemplateEngineResult } from "../errors.js";
import type { FlattenedVisualLayerStateV1 } from "../groups/contracts.js";
import {
  resolvedVisualNodeV1Schema,
  type ResolvedVisualNodeV1,
} from "../nodes/index.js";
import { runtimeError } from "../runtime/errors.js";
import { evaluateTypewriterAtLocalTimeV1 } from "../text/typewriter.js";
import type {
  CompiledLayerPayloadV1,
  CompiledTemplateStateV1,
} from "./compiled-template.js";

function invariant<T>(message: string): TemplateEngineResult<T> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", null, message)],
  };
}

function validateNode(
  candidate: unknown,
): TemplateEngineResult<ResolvedVisualNodeV1> {
  const parsed = resolvedVisualNodeV1Schema.safeParse(candidate);
  return parsed.success
    ? { ok: true, value: parsed.data }
    : invariant("Resolved visual node contract invariant failed");
}

function commonFields(state: FlattenedVisualLayerStateV1) {
  return {
    sceneId: state.sceneId,
    layerId: state.layerId,
    width: state.width,
    height: state.height,
    worldTransform: state.worldTransform,
    opacity: state.opacity,
    blur: state.blur,
  };
}

function matchingPayload(
  state: FlattenedVisualLayerStateV1,
  payload: CompiledLayerPayloadV1 | undefined,
): payload is CompiledLayerPayloadV1 {
  return payload !== undefined && payload.type === state.layerType;
}

export function assembleResolvedVisualNodeV1(
  compiled: CompiledTemplateStateV1,
  flattened: FlattenedVisualLayerStateV1,
  localTimeMs: number,
): TemplateEngineResult<ResolvedVisualNodeV1> {
  const layer = compiled.layerById.get(flattened.layerId);
  const payload = compiled.layerPayloadById.get(flattened.layerId);
  if (
    layer === undefined ||
    layer.type !== flattened.layerType ||
    !matchingPayload(flattened, payload)
  ) {
    return invariant("Flattened layer assembly invariant failed");
  }

  const common = commonFields(flattened);
  switch (layer.type) {
    case "text": {
      if (payload.type !== "text") {
        return invariant("Text payload invariant failed");
      }
      const override = compiled.staticTimeline.aspectLayerOverrides[layer.id];
      const adjusted = resolveAspectAdjustedLayerBaseV1(layer, override);
      if (!adjusted.ok) return adjusted;
      if (adjusted.value.fontSize === undefined) {
        return invariant("Resolved text layout invariant failed");
      }
      const typewriter = evaluateTypewriterAtLocalTimeV1(
        payload.fullText,
        layer.textReveal,
        localTimeMs,
      );
      if (!typewriter.ok) return typewriter;
      return validateNode({
        ...common,
        type: "text",
        fullText: payload.fullText,
        visibleText: typewriter.value.visibleText,
        cursorVisible: typewriter.value.cursorVisible,
        font: payload.font,
        fontSize: adjusted.value.fontSize,
        fontWeight: layer.fontWeight,
        lineHeight: layer.lineHeight,
        letterSpacing: layer.letterSpacing,
        textAlign: layer.textAlign,
        verticalAlign: layer.verticalAlign,
        color: payload.color,
        overflow: layer.overflow,
        maxLines: adjusted.value.maxLines ?? null,
        minFontSize: adjusted.value.minFontSize ?? null,
      });
    }
    case "image":
      if (payload.type !== "image") {
        return invariant("Image payload invariant failed");
      }
      return validateNode({
        ...common,
        type: "image",
        source: payload.source,
        fit: layer.fit,
        borderRadius: layer.borderRadius ?? null,
        mask: layer.mask ?? null,
      });
    case "video": {
      if (payload.type !== "video") {
        return invariant("Video payload invariant failed");
      }
      const layerStartMs = layer.activeRange?.startMs ?? 0;
      const requestedPlaybackMs =
        layer.startOffsetMs + Math.max(0, localTimeMs - layerStartMs);
      if (!Number.isFinite(requestedPlaybackMs) || requestedPlaybackMs < 0) {
        return invariant("Video playback arithmetic invariant failed");
      }
      return validateNode({
        ...common,
        type: "video",
        source: payload.source,
        fit: layer.fit,
        requestedPlaybackMs,
        loop: layer.loop,
        muted: layer.muted,
      });
    }
    case "shape":
      if (payload.type !== "shape") {
        return invariant("Shape payload invariant failed");
      }
      return validateNode({
        ...common,
        type: "shape",
        shape: layer.shape,
        fill: payload.fill,
        stroke: payload.stroke,
        strokeWidth: layer.strokeWidth ?? null,
        cornerRadius: layer.cornerRadius ?? null,
      });
    case "device": {
      if (payload.type !== "device") {
        return invariant("Device payload invariant failed");
      }
      const screenMediaType =
        payload.screenSource.source === "templateAsset"
          ? payload.screenSource.mediaType
          : payload.screenSource.media.mediaType;
      if (screenMediaType === "audio") {
        return invariant("Device screen media type invariant failed");
      }
      const screenPlayback =
        screenMediaType === "image"
          ? null
          : {
              requestedPlaybackMs: Math.max(
                0,
                localTimeMs - (layer.activeRange?.startMs ?? 0),
              ),
              loop: false,
              muted: true,
            };
      if (
        screenPlayback !== null &&
        (!Number.isFinite(screenPlayback.requestedPlaybackMs) ||
          screenPlayback.requestedPlaybackMs < 0)
      ) {
        return invariant("Device screen playback arithmetic invariant failed");
      }
      return validateNode({
        ...common,
        type: "device",
        device: payload.device,
        screenSource: payload.screenSource,
        screenFit: layer.screenFit,
        screenPlayback,
      });
    }
    case "card":
      if (payload.type !== "card") {
        return invariant("Card payload invariant failed");
      }
      return validateNode({
        ...common,
        type: "card",
        background: payload.background,
        borderRadius: layer.borderRadius,
        borderColor: payload.borderColor,
        borderWidth: layer.borderWidth ?? null,
        shadowPreset: layer.shadowPreset ?? null,
      });
    case "effect":
      if (payload.type !== "effect") {
        return invariant("Effect payload invariant failed");
      }
      return validateNode({
        ...common,
        type: "effect",
        effect: payload.effect,
      });
  }
}

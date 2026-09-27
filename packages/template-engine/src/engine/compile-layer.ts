import type {
  EffectV1,
  LayerV1,
  ManagedMediaSourceV1,
  TemplateV1,
} from "@app-promo/template-schema";

import type { TemplateEngineResult } from "../errors.js";
import type { ResolvedEffectV1 } from "../nodes/graphics.js";
import { resolvedDeviceRefV1Schema } from "../references.js";
import {
  resolveColorValueSourceV1,
  resolveMediaSourceV1,
  resolveTextValueSourceV1,
} from "../runtime/bindings.js";
import type { TemplateRuntimeContextV1 } from "../runtime/contracts.js";
import { runtimeError } from "../runtime/errors.js";
import { resolveTextLayerFontV1 } from "../runtime/fonts.js";
import type { CompiledLayerPayloadV1 } from "./compiled-template.js";

function invariant<T>(message: string): TemplateEngineResult<T> {
  return {
    ok: false,
    errors: [runtimeError("engine_invariant_violation", null, message)],
  };
}

function mediaTypeForSource(
  template: TemplateV1,
  source: ManagedMediaSourceV1,
): "image" | "video" | undefined {
  if (source.kind === "input") {
    const input = template.inputs.find(
      (candidate) => candidate.id === source.inputId,
    );
    return input?.type === "image" || input?.type === "video"
      ? input.type
      : undefined;
  }
  const dependency = template.dependencies.find(
    (candidate) => candidate.dependencyId === source.dependencyId,
  );
  return dependency?.type === "asset" &&
    (dependency.mediaType === "image" || dependency.mediaType === "video")
    ? dependency.mediaType
    : undefined;
}

function resolveEffectV1(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
  effect: EffectV1,
): TemplateEngineResult<ResolvedEffectV1> {
  if (effect.type === "grain") return { ok: true, value: { ...effect } };
  const color = resolveColorValueSourceV1(
    template,
    runtimeContext,
    effect.color,
  );
  if (!color.ok) return color;
  switch (effect.type) {
    case "glow":
      return {
        ok: true,
        value: {
          type: "glow",
          color: color.value,
          intensity: effect.intensity,
          blur: effect.blur,
        },
      };
    case "dotPattern":
      return {
        ok: true,
        value: {
          type: "dotPattern",
          color: color.value,
          spacing: effect.spacing,
          radius: effect.radius,
          opacity: effect.opacity,
        },
      };
    case "gridPattern":
      return {
        ok: true,
        value: {
          type: "gridPattern",
          color: color.value,
          spacing: effect.spacing,
          lineWidth: effect.lineWidth,
          opacity: effect.opacity,
        },
      };
  }
}

export function compileLayerPayloadV1(
  template: TemplateV1,
  runtimeContext: TemplateRuntimeContextV1,
  layer: Exclude<LayerV1, { type: "group" }>,
): TemplateEngineResult<CompiledLayerPayloadV1> {
  switch (layer.type) {
    case "text": {
      const fullText = resolveTextValueSourceV1(
        template,
        runtimeContext,
        layer.content,
      );
      if (!fullText.ok) return fullText;
      const font = resolveTextLayerFontV1(template, runtimeContext, layer);
      if (!font.ok) return font;
      const color = resolveColorValueSourceV1(
        template,
        runtimeContext,
        layer.color,
      );
      if (!color.ok) return color;
      return {
        ok: true,
        value: {
          type: "text",
          fullText: fullText.value,
          font: font.value,
          color: color.value,
        },
      };
    }
    case "image":
    case "video": {
      const source = resolveMediaSourceV1(
        template,
        runtimeContext,
        layer.source,
        layer.type,
      );
      return source.ok
        ? { ok: true, value: { type: layer.type, source: source.value } }
        : source;
    }
    case "shape": {
      const fill = resolveColorValueSourceV1(
        template,
        runtimeContext,
        layer.fill,
      );
      if (!fill.ok) return fill;
      const stroke =
        layer.stroke === undefined
          ? { ok: true as const, value: null }
          : resolveColorValueSourceV1(template, runtimeContext, layer.stroke);
      if (!stroke.ok) return stroke;
      return {
        ok: true,
        value: {
          type: "shape",
          fill: fill.value,
          stroke: stroke.value,
        },
      };
    }
    case "device": {
      const dependency = template.dependencies.find(
        (candidate) => candidate.dependencyId === layer.deviceDependencyId,
      );
      if (dependency?.type !== "device") {
        return invariant("Device dependency invariant failed");
      }
      const device = resolvedDeviceRefV1Schema.safeParse({
        dependencyId: dependency.dependencyId,
        resourceId: dependency.resourceId,
        version: dependency.version,
      });
      if (!device.success) {
        return invariant("Resolved device identity invariant failed");
      }
      const screenMediaType = mediaTypeForSource(template, layer.screenSource);
      if (screenMediaType === undefined) {
        return invariant("Device screen media type invariant failed");
      }
      const screenSource = resolveMediaSourceV1(
        template,
        runtimeContext,
        layer.screenSource,
        screenMediaType,
      );
      if (!screenSource.ok) return screenSource;
      return {
        ok: true,
        value: {
          type: "device",
          device: device.data,
          screenSource: screenSource.value,
        },
      };
    }
    case "card": {
      const background = resolveColorValueSourceV1(
        template,
        runtimeContext,
        layer.background,
      );
      if (!background.ok) return background;
      const borderColor =
        layer.borderColor === undefined
          ? { ok: true as const, value: null }
          : resolveColorValueSourceV1(
              template,
              runtimeContext,
              layer.borderColor,
            );
      if (!borderColor.ok) return borderColor;
      return {
        ok: true,
        value: {
          type: "card",
          background: background.value,
          borderColor: borderColor.value,
        },
      };
    }
    case "effect": {
      const effect = resolveEffectV1(template, runtimeContext, layer.effect);
      return effect.ok
        ? { ok: true, value: { type: "effect", effect: effect.value } }
        : effect;
    }
  }
}

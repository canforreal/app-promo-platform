import { parseTemplateV1, type TemplateV1 } from "@app-promo/template-schema";

import {
  compileTemplateV1,
  type CompiledTemplateV1,
} from "../src/engine/index.js";
import type { TemplateRuntimeContextV1 } from "../src/runtime/contracts.js";
import {
  emptyRuntimeContext,
  runtimeTemplateInput,
} from "./runtime-fixtures.js";
import { transform } from "./group-flattening-fixtures.js";

export function complexEngineTemplateInput(): Record<string, unknown> {
  const input = runtimeTemplateInput();
  (input.dependencies as Record<string, unknown>[]).push({
    dependencyId: "device-phone",
    type: "device",
    resourceId: "phone-pro",
    version: "1.2.0",
  });
  input.scenes = [
    {
      id: "scene-main",
      durationMs: 1_000,
      layers: [
        {
          id: "text-main",
          type: "text",
          transform: transform({ x: 10, width: 600, height: 100 }),
          zIndex: 1,
          content: { kind: "input", inputId: "headline" },
          fontDependencyId: "font-main",
          fontInputId: "display-font",
          fontSize: 60,
          fontWeight: 700,
          lineHeight: 1.2,
          letterSpacing: 1,
          textAlign: "center",
          verticalAlign: "middle",
          color: { kind: "theme", token: "text" },
          overflow: "shrink",
          minFontSize: 24,
          textReveal: {
            type: "typewriter",
            startMs: 100,
            charactersPerSecond: 10,
            cursor: { enabled: true, blinkIntervalMs: 200 },
          },
        },
        {
          id: "image-main",
          type: "image",
          transform: transform({ x: 20 }),
          zIndex: 2,
          source: { kind: "asset", dependencyId: "image-asset" },
          fit: "cover",
          borderRadius: 12,
          mask: "roundedRect",
        },
        {
          id: "video-main",
          type: "video",
          transform: transform({ x: 30 }),
          zIndex: 3,
          activeRange: { startMs: 100, endMs: 900 },
          source: { kind: "asset", dependencyId: "video-asset" },
          fit: "contain",
          startOffsetMs: 200,
          loop: true,
          muted: false,
        },
        {
          id: "shape-main",
          type: "shape",
          transform: transform({ x: 40 }),
          zIndex: 4,
          shape: "rectangle",
          fill: { kind: "input", inputId: "brand-color" },
          stroke: { kind: "theme", token: "accent" },
          strokeWidth: 2,
          cornerRadius: 8,
          animations: [
            {
              property: "x",
              keyframes: [
                { timeMs: 0, value: 40, easing: "linear" },
                { timeMs: 1_000, value: 140, easing: "linear" },
              ],
            },
          ],
        },
        {
          id: "device-main",
          type: "device",
          transform: transform({ x: 50 }),
          zIndex: 5,
          deviceDependencyId: "device-phone",
          screenSource: { kind: "asset", dependencyId: "image-asset" },
          screenFit: "fill",
        },
        {
          id: "card-main",
          type: "card",
          transform: transform({ x: 60 }),
          zIndex: 6,
          background: { kind: "theme", token: "background" },
          borderRadius: 16,
          borderColor: { kind: "theme", token: "muted" },
          borderWidth: 1,
          shadowPreset: "md",
        },
        {
          id: "group-main",
          type: "group",
          transform: transform({ x: 10 }),
          opacity: 0.5,
          childLayerIds: ["effect-main"],
          animations: [
            {
              property: "blur",
              keyframes: [{ timeMs: 0, value: 20, easing: "linear" }],
            },
          ],
        },
        {
          id: "effect-main",
          type: "effect",
          transform: transform({ x: 70 }),
          opacity: 0.8,
          zIndex: 7,
          effect: {
            type: "glow",
            color: { kind: "theme", token: "accent" },
            intensity: 0.6,
            blur: 75,
          },
        },
      ],
    },
  ];
  input.aspectVariants = [
    {
      id: "square",
      canvas: { width: 1080, height: 1080 },
      layerOverrides: {
        "text-main": {
          transform: { x: 110, width: 500 },
          fontSize: 48,
          maxLines: 2,
          minFontSize: 20,
        },
      },
    },
  ];
  input.durationVariants = [
    {
      id: "long",
      sceneDurationsMs: { "scene-main": 1_500 },
    },
  ];
  input.audioTracks = [
    {
      id: "audio-main",
      source: { kind: "asset", dependencyId: "audio-asset" },
      startMs: 100,
      sourceOffsetMs: 50,
      volume: 0.8,
      loop: true,
      fadeInMs: 200,
      fadeOutMs: 200,
    },
  ];
  return input;
}

export function complexEngineTemplate(): TemplateV1 {
  return parseTemplateV1(complexEngineTemplateInput());
}

export function engineRuntimeContext(
  overrides: Partial<TemplateRuntimeContextV1> = {},
): TemplateRuntimeContextV1 {
  return {
    ...emptyRuntimeContext(),
    inputValues: {
      headline: { type: "text", value: "A👨‍👩‍👧‍👦B" },
      "brand-color": { type: "color", value: "#010203" },
      ...overrides.inputValues,
    },
    themeOverrides: overrides.themeOverrides ?? {},
    fontSelections: overrides.fontSelections ?? {},
    ...(overrides.aspectVariantId === undefined
      ? {}
      : { aspectVariantId: overrides.aspectVariantId }),
    ...(overrides.durationVariantId === undefined
      ? {}
      : { durationVariantId: overrides.durationVariantId }),
  };
}

export function compileEngineFixture(
  template = complexEngineTemplate(),
  runtimeContext = engineRuntimeContext(),
): CompiledTemplateV1 {
  const result = compileTemplateV1({ template, runtimeContext });
  if (!result.ok)
    throw new Error(result.errors[0]?.message ?? "Compile failed");
  return result.value;
}

export function transitionEngineTemplate(): TemplateV1 {
  const input = runtimeTemplateInput();
  input.scenes = [
    {
      id: "from-scene",
      durationMs: 1_000,
      layers: [
        {
          id: "from-shape",
          type: "shape",
          transform: transform(),
          shape: "rectangle",
          fill: { kind: "static", value: "#112233" },
        },
      ],
    },
    {
      id: "to-scene",
      durationMs: 1_000,
      layers: [
        {
          id: "to-shape",
          type: "shape",
          transform: transform(),
          shape: "ellipse",
          fill: { kind: "static", value: "#445566" },
        },
      ],
    },
  ];
  input.transitions = [
    {
      fromSceneId: "from-scene",
      toSceneId: "to-scene",
      type: "fade",
      durationMs: 200,
      easing: "linear",
    },
  ];
  input.aspectVariants = [];
  input.durationVariants = [];
  return parseTemplateV1(input);
}

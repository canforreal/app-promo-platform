import { parseTemplateV1, type TemplateV1 } from "@app-promo/template-schema";

import type { TemplateRuntimeContextV1 } from "../src/runtime/contracts.js";
import { validateRuntimeContextV1 } from "../src/runtime/validation.js";
import {
  emptyRuntimeContext,
  runtimeTemplateInput,
} from "./runtime-fixtures.js";

export function timelineTemplateInput(): Record<string, unknown> {
  const input = runtimeTemplateInput();
  input.scenes = [
    {
      id: "scene-z",
      durationMs: 1000,
      layers: [
        {
          id: "headline-layer",
          type: "text",
          transform: {
            x: 10,
            y: 20,
            width: 800,
            height: 200,
            scaleX: 1,
            scaleY: 1,
            rotationDeg: 0,
            anchorX: 0.5,
            anchorY: 0.5,
          },
          visible: true,
          content: { kind: "input", inputId: "headline" },
          fontDependencyId: "font-main",
          fontInputId: "display-font",
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1.2,
          letterSpacing: 0,
          textAlign: "center",
          verticalAlign: "middle",
          color: { kind: "theme", token: "text" },
          overflow: "shrink",
          minFontSize: 24,
        },
      ],
    },
    { id: "scene-a", durationMs: 2000, layers: [] },
    { id: "scene-m", durationMs: 1500, layers: [] },
  ];
  input.transitions = [
    {
      fromSceneId: "scene-z",
      toSceneId: "scene-a",
      type: "fade",
      durationMs: 200,
      easing: "easeInOut",
    },
    {
      fromSceneId: "scene-a",
      toSceneId: "scene-m",
      type: "slide",
      durationMs: 300,
      easing: "easeOut",
    },
  ];
  input.aspectVariants = [
    {
      id: "square",
      canvas: { width: 1080, height: 1080 },
      layerOverrides: {
        "headline-layer": {
          transform: { x: 100, width: 700 },
          visible: false,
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
      sceneDurationsMs: {
        "scene-z": 1200,
        "scene-a": 2200,
        "scene-m": 1800,
      },
    },
  ];
  return input;
}

export function timelineTemplate(): TemplateV1 {
  return parseTemplateV1(timelineTemplateInput());
}

export function timelineContext(
  selection: {
    aspectVariantId?: "portrait" | "square" | "landscape";
    durationVariantId?: string;
  } = {},
): TemplateRuntimeContextV1 {
  const template = timelineTemplate();
  const result = validateRuntimeContextV1(template, {
    ...emptyRuntimeContext(),
    ...selection,
  });
  if (!result.ok) throw new Error("Timeline context fixture failed");
  return result.value;
}

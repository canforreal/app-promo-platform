import { sceneV1Schema, type SceneV1 } from "@app-promo/template-schema";

type LayerInput = Record<string, unknown>;

export function transform(
  overrides: Partial<Record<string, number>> = {},
): Record<string, number> {
  return {
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    scaleX: 1,
    scaleY: 1,
    rotationDeg: 0,
    anchorX: 0,
    anchorY: 0,
    ...overrides,
  };
}

export function shape(
  id: string,
  overrides: Record<string, unknown> = {},
): LayerInput {
  return {
    id,
    type: "shape",
    transform: transform(),
    visible: true,
    locked: false,
    zIndex: 0,
    opacity: 1,
    animations: [],
    shape: "rectangle",
    fill: { kind: "static", value: "#112233" },
    ...overrides,
  };
}

export function effect(
  id: string,
  overrides: Record<string, unknown> = {},
): LayerInput {
  return {
    id,
    type: "effect",
    transform: transform(),
    visible: true,
    locked: false,
    zIndex: 0,
    opacity: 1,
    animations: [],
    effect: {
      type: "glow",
      color: { kind: "static", value: "#FFFFFF" },
      intensity: 0.5,
      blur: 77,
    },
    ...overrides,
  };
}

export function group(
  id: string,
  childLayerIds: readonly string[],
  overrides: Record<string, unknown> = {},
): LayerInput {
  return {
    id,
    type: "group",
    transform: transform(),
    visible: true,
    locked: false,
    zIndex: 0,
    opacity: 1,
    animations: [],
    childLayerIds,
    ...overrides,
  };
}

export function scene(layers: readonly LayerInput[]): SceneV1 {
  return sceneV1Schema.parse({
    id: "scene-main",
    durationMs: 1_000,
    layers,
  });
}

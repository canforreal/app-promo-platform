import type { TemplateRuntimeContextV1 } from "@app-promo/template-engine";
import { parseTemplateV1, type TemplateV1 } from "@app-promo/template-schema";

type PreviewTemplateV1 = TemplateV1;
type PreviewRuntimeContextV1 = TemplateRuntimeContextV1;

export interface LivePreviewFixtureDefinitionV1 {
  readonly id: "static" | "animated" | "responsive";
  readonly label: string;
  readonly description: string;
  readonly template: PreviewTemplateV1;
  readonly runtimeContext: PreviewRuntimeContextV1;
}

const THEME = {
  primary: "#2563EB",
  secondary: "#7C3AED",
  accent: "#F59E0B",
  background: "#0F172A",
  text: "#F8FAFC",
} as const;

const EMPTY_RUNTIME_CONTEXT = Object.freeze({
  inputValues: {},
  themeOverrides: {},
  fontSelections: {},
}) satisfies PreviewRuntimeContextV1;

const STATIC_TEMPLATE = parseTemplateV1({
  schemaVersion: "1.0",
  templateId: "preview-static",
  templateVersion: "1.0.0",
  metadata: { name: "Static Preview", locale: "en" },
  category: { categoryId: "phase-four" },
  accessTier: "free",
  canvas: { width: 1080, height: 1080 },
  themeTokens: THEME,
  scenes: [
    {
      id: "static-scene",
      durationMs: 1200,
      layers: [
        {
          id: "static-background",
          type: "shape",
          transform: { x: 0, y: 0, width: 1080, height: 1080 },
          shape: "rectangle",
          fill: { kind: "theme", token: "background" },
        },
        {
          id: "static-accent",
          type: "shape",
          transform: { x: 290, y: 290, width: 500, height: 500 },
          shape: "rectangle",
          fill: { kind: "theme", token: "primary" },
          cornerRadius: 96,
        },
      ],
    },
  ],
});

const ANIMATED_TEMPLATE = parseTemplateV1({
  schemaVersion: "1.0",
  templateId: "preview-animated",
  templateVersion: "1.0.0",
  metadata: { name: "Animated Preview", locale: "en" },
  category: { categoryId: "phase-four" },
  accessTier: "free",
  canvas: { width: 1080, height: 1080 },
  themeTokens: THEME,
  scenes: [
    {
      id: "animated-scene",
      durationMs: 2000,
      layers: [
        {
          id: "animated-background",
          type: "shape",
          transform: { x: 0, y: 0, width: 1080, height: 1080 },
          shape: "rectangle",
          fill: { kind: "theme", token: "background" },
        },
        {
          id: "animated-orb",
          type: "shape",
          transform: { x: 80, y: 390, width: 300, height: 300 },
          shape: "ellipse",
          fill: { kind: "theme", token: "accent" },
          animations: [
            {
              property: "x",
              keyframes: [
                { timeMs: 0, value: 80, easing: "easeInOut" },
                { timeMs: 2000, value: 700, easing: "easeInOut" },
              ],
            },
            {
              property: "scaleX",
              keyframes: [
                { timeMs: 0, value: 0.75, easing: "easeOut" },
                { timeMs: 1000, value: 1.2, easing: "easeInOut" },
                { timeMs: 2000, value: 0.75, easing: "easeIn" },
              ],
            },
          ],
        },
      ],
    },
  ],
});

const RESPONSIVE_TEMPLATE = parseTemplateV1({
  schemaVersion: "1.0",
  templateId: "preview-responsive",
  templateVersion: "1.0.0",
  metadata: { name: "Responsive Preview", locale: "en" },
  category: { categoryId: "phase-four" },
  accessTier: "free",
  canvas: { width: 1080, height: 1920 },
  themeTokens: THEME,
  scenes: [
    {
      id: "responsive-scene",
      durationMs: 1500,
      layers: [
        {
          id: "responsive-background",
          type: "shape",
          transform: { x: 0, y: 0, width: 1080, height: 1920 },
          shape: "rectangle",
          fill: { kind: "theme", token: "background" },
        },
        {
          id: "responsive-panel",
          type: "shape",
          transform: { x: 140, y: 560, width: 800, height: 800 },
          shape: "rectangle",
          fill: { kind: "theme", token: "secondary" },
          cornerRadius: 120,
        },
      ],
    },
  ],
  aspectVariants: [
    {
      id: "square",
      canvas: { width: 1080, height: 1080 },
      layerOverrides: {
        "responsive-background": {
          transform: { height: 1080 },
        },
        "responsive-panel": {
          transform: { x: 240, y: 240, width: 600, height: 600 },
        },
      },
    },
  ],
});

export const LIVE_PREVIEW_FIXTURES = Object.freeze([
  Object.freeze({
    id: "static",
    label: "Static",
    description: "A deterministic static shape composition.",
    template: STATIC_TEMPLATE,
    runtimeContext: EMPTY_RUNTIME_CONTEXT,
  }),
  Object.freeze({
    id: "animated",
    label: "Animated",
    description: "A deterministic logical-time animation.",
    template: ANIMATED_TEMPLATE,
    runtimeContext: EMPTY_RUNTIME_CONTEXT,
  }),
  Object.freeze({
    id: "responsive",
    label: "Responsive",
    description: "A square aspect-variant composition.",
    template: RESPONSIVE_TEMPLATE,
    runtimeContext: Object.freeze({
      ...EMPTY_RUNTIME_CONTEXT,
      aspectVariantId: "square",
    }) satisfies PreviewRuntimeContextV1,
  }),
] as const satisfies readonly LivePreviewFixtureDefinitionV1[]);

export const DEFAULT_LIVE_PREVIEW_FIXTURE = LIVE_PREVIEW_FIXTURES[0];

export function findLivePreviewFixture(
  fixtureId: LivePreviewFixtureDefinitionV1["id"],
): LivePreviewFixtureDefinitionV1 {
  return (
    LIVE_PREVIEW_FIXTURES.find((fixture) => fixture.id === fixtureId) ??
    DEFAULT_LIVE_PREVIEW_FIXTURE
  );
}

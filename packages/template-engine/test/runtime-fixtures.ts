import {
  parseTemplateV1,
  type TemplateV1,
  type TextLayerV1,
} from "@app-promo/template-schema";

export function runtimeTemplateInput(): Record<string, unknown> {
  return {
    schemaVersion: "1.0",
    templateId: "runtime-template",
    templateVersion: "1.0.0",
    metadata: { name: "Runtime Template", locale: "en-US" },
    category: { categoryId: "productivity" },
    accessTier: "creator",
    canvas: { width: 1080, height: 1920 },
    themeTokens: {
      primary: "#112233",
      secondary: "#223344",
      accent: "#334455",
      background: "#445566",
      text: "#FFFFFF",
      muted: "#778899",
    },
    inputs: [
      {
        id: "headline",
        type: "text",
        label: "Headline",
        required: true,
        defaultValue: "Default headline",
        constraints: { minLength: 1, maxLength: 40, maxLines: 2 },
      },
      {
        id: "optional-text",
        type: "text",
        label: "Optional text",
        required: false,
      },
      { id: "hero-image", type: "image", label: "Hero", required: false },
      { id: "demo-video", type: "video", label: "Demo", required: false },
      { id: "music", type: "audio", label: "Music", required: false },
      {
        id: "brand-color",
        type: "color",
        label: "Brand color",
        required: true,
        defaultValue: "#AABBCC",
      },
      {
        id: "display-font",
        type: "font",
        label: "Display font",
        required: true,
        defaultValue: "font-alt",
      },
      {
        id: "unused-font",
        type: "font",
        label: "Unused font",
        required: true,
      },
    ],
    dependencies: [
      {
        dependencyId: "font-main",
        type: "font",
        resourceId: "inter",
        version: "1.0.0",
      },
      {
        dependencyId: "font-alt",
        type: "font",
        resourceId: "manrope",
        version: "2.0.0",
      },
      {
        dependencyId: "image-asset",
        type: "asset",
        mediaType: "image",
        resourceId: "hero-resource",
        version: "1.0.0",
      },
      {
        dependencyId: "video-asset",
        type: "asset",
        mediaType: "video",
        resourceId: "demo-resource",
        version: "1.0.0",
      },
      {
        dependencyId: "audio-asset",
        type: "asset",
        mediaType: "audio",
        resourceId: "music-resource",
        version: "1.0.0",
      },
    ],
    scenes: [
      {
        id: "intro",
        durationMs: 2000,
        layers: [
          {
            id: "headline-layer",
            type: "text",
            transform: { x: 0, y: 0, width: 800, height: 200 },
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
            overflow: "clip",
          },
        ],
      },
    ],
  };
}

export function runtimeTemplate(): TemplateV1 {
  return parseTemplateV1(runtimeTemplateInput());
}

export function runtimeTextLayer(template: TemplateV1): TextLayerV1 {
  const layer = template.scenes[0]?.layers[0];
  if (layer?.type !== "text") throw new Error("Text fixture invariant failed");
  return layer;
}

export function emptyRuntimeContext() {
  return { inputValues: {}, themeOverrides: {}, fontSelections: {} };
}

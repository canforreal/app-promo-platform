export const identityMatrix = {
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  tx: 0,
  ty: 0,
} as const;

export const commonNode = {
  sceneId: "intro",
  layerId: "layer-main",
  width: 1080,
  height: 1920,
  worldTransform: identityMatrix,
  opacity: 1,
  blur: 0,
} as const;

export const templateImageSource = {
  source: "templateAsset",
  dependencyId: "asset-image",
  resourceId: "hero-image",
  version: "1.0.0",
  mediaType: "image",
} as const;

export const runtimeVideoSource = {
  source: "runtimeMedia",
  media: { mediaId: "video-upload", mediaType: "video" },
} as const;

export const templateFont = {
  source: "templateDependency",
  dependencyId: "font-main",
  resourceId: "inter",
  version: "1.0.0",
} as const;

export const textNode = {
  ...commonNode,
  type: "text",
  fullText: "Hello",
  visibleText: "Hello",
  cursorVisible: false,
  font: templateFont,
  fontSize: 64,
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: 0,
  textAlign: "center",
  verticalAlign: "middle",
  color: "#FFFFFF",
  overflow: "clip",
  maxLines: null,
  minFontSize: null,
} as const;

export const imageNode = {
  ...commonNode,
  layerId: "image-main",
  type: "image",
  source: templateImageSource,
  fit: "cover",
  borderRadius: null,
  mask: null,
} as const;

export const videoNode = {
  ...commonNode,
  layerId: "video-main",
  type: "video",
  source: runtimeVideoSource,
  fit: "contain",
  requestedPlaybackMs: 125.5,
  loop: true,
  muted: true,
} as const;

export const shapeNode = {
  ...commonNode,
  layerId: "shape-main",
  type: "shape",
  shape: "rectangle",
  fill: "#112233",
  stroke: null,
  strokeWidth: null,
  cornerRadius: null,
} as const;

export const deviceNode = {
  ...commonNode,
  layerId: "device-main",
  type: "device",
  device: {
    dependencyId: "device-phone",
    resourceId: "phone-pro",
    version: "2.0.0",
  },
  screenSource: templateImageSource,
  screenFit: "fill",
  screenPlayback: null,
} as const;

export const cardNode = {
  ...commonNode,
  layerId: "card-main",
  type: "card",
  background: "#000000",
  borderRadius: 24,
  borderColor: null,
  borderWidth: null,
  shadowPreset: null,
} as const;

export const effectNode = {
  ...commonNode,
  layerId: "effect-main",
  blur: 10,
  type: "effect",
  effect: { type: "glow", color: "#AABBCC", intensity: 0.5, blur: 25 },
} as const;

export const allVisualNodes = [
  textNode,
  imageNode,
  videoNode,
  shapeNode,
  deviceNode,
  cardNode,
  effectNode,
] as const;

export function validSceneGraph() {
  return {
    sceneGraphVersion: "1.1",
    templateId: "template-main",
    templateVersion: "1.2.3",
    timeMs: 250.5,
    totalDurationMs: 1_000,
    canvas: { width: 1080, height: 1920 },
    activeScenes: [
      {
        sceneId: "intro",
        localTimeMs: 250.5,
        globalStartMs: 0,
        durationMs: 1_000,
        layers: [textNode],
      },
    ],
    transition: null,
    audio: [],
  } as const;
}

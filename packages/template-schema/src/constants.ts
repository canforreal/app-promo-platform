export const TEMPLATE_SCHEMA_VERSION = "1.0" as const;

export const SUPPORTED_TEMPLATE_SCHEMA_VERSIONS = [
  TEMPLATE_SCHEMA_VERSION,
] as const;

export const TEMPLATE_SCHEMA_LIMITS = {
  serializedTemplateBytes: 1024 * 1024,
  scenes: 50,
  totalLayers: 500,
  groupChildLayers: 100,
  inputs: 100,
  tags: 50,
  animationTracksPerLayer: 32,
  keyframesPerTrack: 500,
  transitions: 100,
  audioTracks: 16,
  aspectVariants: 3,
  durationVariants: 20,
  totalComputedDurationMs: 120_000,
  identifierLength: 128,
  tagIdentifierLength: 64,
  nameLength: 120,
  labelLength: 120,
  descriptionLength: 1_000,
  textInputLength: 5_000,
  textInputLines: 50,
  customThemeTokens: 32,
  localeLength: 35,
  canvasDimension: 16_384,
} as const;

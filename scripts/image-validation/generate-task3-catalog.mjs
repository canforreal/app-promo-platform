import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { deflateSync } from "node:zlib";
import { format } from "prettier";

import {
  canonicalJsonBytesV1,
  parseEnvironmentBootstrapV1,
  sha256HexV1,
} from "./contracts.mjs";
import { createProfileRegistryV1 } from "./catalog.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const phaseRoot = path.join(root, "test/image-output-validation");
const resourceRoot = path.join(phaseRoot, "resources");
const fixtureRoot = path.join(phaseRoot, "fixtures");
const json = async (value) =>
  Buffer.from(await format(JSON.stringify(value), { parser: "json" }));
const rawHash = (bytes) => createHash("sha256").update(bytes).digest("hex");

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1)
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  const out = Buffer.alloc(4);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return out;
}

function chunk(type, data) {
  const name = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  return Buffer.concat([
    length,
    name,
    data,
    crc32(Buffer.concat([name, data])),
  ]);
}

function png(width, height, pixel) {
  const rows = [];
  for (let y = 0; y < height; y += 1) {
    const row = Buffer.alloc(1 + width * 4);
    for (let x = 0; x < width; x += 1) {
      const rgba = pixel(x, y);
      row.set(rgba, 1 + x * 4);
    }
    rows.push(row);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows), { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const themes = {
  primary: "#3366FF",
  secondary: "#9933CC",
  accent: "#FF6600",
  background: "#FFFFFF",
  text: "#111111",
};

function template(id, width, height, scenes, extra = {}) {
  return {
    schemaVersion: "1.0",
    templateId: `phase5-${id}`,
    templateVersion: "1.0.0",
    metadata: { name: `Phase 5 ${id}`, locale: "en-US" },
    category: { categoryId: "validation" },
    accessTier: "creator",
    canvas: { width, height },
    themeTokens: themes,
    ...extra,
    scenes,
  };
}

const emptyRuntime = () => ({
  inputValues: {},
  themeOverrides: {},
  fontSelections: {},
});

const fixtures = new Map();
fixtures.set("static-core", {
  fixtureClass: "static-core",
  width: 64,
  height: 64,
  timesMs: [0],
  resourceIds: [],
  template: template("static-core", 64, 64, [
    {
      id: "scene",
      durationMs: 1,
      layers: [
        {
          id: "partial",
          type: "shape",
          transform: {
            x: 8,
            y: 0,
            width: 8,
            height: 8,
            anchorX: 0,
            anchorY: 0,
          },
          opacity: 128 / 255,
          shape: "rectangle",
          fill: { kind: "static", value: "#FF0000" },
        },
        {
          id: "opaque",
          type: "shape",
          transform: {
            x: 16,
            y: 0,
            width: 8,
            height: 8,
            anchorX: 0,
            anchorY: 0,
          },
          shape: "rectangle",
          fill: { kind: "static", value: "#00FF00" },
        },
      ],
    },
  ]),
  runtime: emptyRuntime(),
});
fixtures.set("text-font", {
  fixtureClass: "text-font",
  width: 320,
  height: 80,
  timesMs: [0],
  resourceIds: ["font-phase5-v1"],
  template: template(
    "text-font",
    320,
    80,
    [
      {
        id: "scene",
        durationMs: 1,
        layers: [
          {
            id: "text",
            type: "text",
            transform: { x: 0, y: 0, width: 320, height: 80 },
            content: { kind: "static", value: "Phase5 AaZz 0123456789" },
            fontDependencyId: "font-phase5",
            fontInputId: "validation-font",
            fontSize: 24,
            fontWeight: 400,
            lineHeight: 1.2,
            letterSpacing: 0,
            textAlign: "center",
            verticalAlign: "middle",
            color: { kind: "static", value: "#111111" },
            overflow: "clip",
          },
        ],
      },
    ],
    {
      inputs: [
        {
          id: "validation-font",
          type: "font",
          label: "Validation font",
          required: true,
          defaultValue: "font-phase5",
        },
      ],
      dependencies: [
        {
          dependencyId: "font-phase5",
          type: "font",
          resourceId: "font-phase5-v1",
          version: "1.0.0",
        },
      ],
    },
  ),
  runtime: {
    ...emptyRuntime(),
    fontSelections: {
      "validation-font": {
        source: "catalog",
        fontId: "font-phase5-v1",
        version: "1.0.0",
      },
    },
  },
});
fixtures.set("media-device", {
  fixtureClass: "media-device",
  width: 256,
  height: 256,
  timesMs: [0],
  resourceIds: ["device-phase5-v1", "image-phase5-v1"],
  template: template(
    "media-device",
    256,
    256,
    [
      {
        id: "scene",
        durationMs: 1,
        layers: [
          {
            id: "image",
            type: "image",
            transform: { x: 0, y: 0, width: 64, height: 64 },
            source: { kind: "asset", dependencyId: "image-phase5" },
            fit: "fill",
          },
          {
            id: "device",
            type: "device",
            transform: { x: 68, y: 8, width: 120, height: 240 },
            deviceDependencyId: "device-phase5",
            screenSource: { kind: "asset", dependencyId: "image-phase5" },
            screenFit: "fill",
          },
        ],
      },
    ],
    {
      dependencies: [
        {
          dependencyId: "device-phase5",
          type: "device",
          resourceId: "device-phase5-v1",
          version: "1.0.0",
        },
        {
          dependencyId: "image-phase5",
          type: "asset",
          mediaType: "image",
          resourceId: "image-phase5-v1",
          version: "1.0.0",
        },
      ],
    },
  ),
  runtime: emptyRuntime(),
});
fixtures.set("group-responsive", {
  fixtureClass: "group-responsive",
  width: 256,
  height: 256,
  timesMs: [0],
  resourceIds: [],
  template: template(
    "group-responsive",
    320,
    180,
    [
      {
        id: "scene",
        durationMs: 1,
        layers: [
          {
            id: "child",
            type: "shape",
            transform: { x: 10, y: 10, width: 40, height: 40 },
            shape: "rectangle",
            fill: { kind: "static", value: "#3366FF" },
          },
          {
            id: "group",
            type: "group",
            transform: { x: 0, y: 0, width: 320, height: 180 },
            childLayerIds: ["child"],
          },
        ],
      },
    ],
    {
      aspectVariants: [
        {
          id: "square",
          canvas: { width: 256, height: 256 },
          layerOverrides: {
            group: { transform: { width: 256, height: 256 } },
          },
        },
      ],
    },
  ),
  runtime: { ...emptyRuntime(), aspectVariantId: "square" },
});
fixtures.set("animated", {
  fixtureClass: "animated",
  width: 128,
  height: 128,
  timesMs: [0, 500, 1000],
  resourceIds: [],
  template: template("animated", 128, 128, [
    {
      id: "scene",
      durationMs: 1000,
      layers: [
        {
          id: "shape",
          type: "shape",
          transform: { x: 8, y: 48, width: 24, height: 24 },
          shape: "rectangle",
          fill: { kind: "static", value: "#3366FF" },
          animations: [
            {
              property: "x",
              keyframes: [
                { timeMs: 0, value: 8, easing: "linear" },
                { timeMs: 1000, value: 96, easing: "linear" },
              ],
            },
          ],
        },
      ],
    },
  ]),
  runtime: emptyRuntime(),
});
fixtures.set("transition", {
  fixtureClass: "transition",
  width: 128,
  height: 128,
  timesMs: [500],
  resourceIds: [],
  template: template(
    "transition",
    128,
    128,
    [
      {
        id: "first",
        durationMs: 750,
        layers: [
          {
            id: "first-shape",
            type: "shape",
            transform: { x: 0, y: 0, width: 128, height: 128 },
            shape: "rectangle",
            fill: { kind: "static", value: "#3366FF" },
          },
        ],
      },
      {
        id: "second",
        durationMs: 750,
        layers: [
          {
            id: "second-shape",
            type: "shape",
            transform: { x: 0, y: 0, width: 128, height: 128 },
            shape: "rectangle",
            fill: { kind: "static", value: "#FF6600" },
          },
        ],
      },
    ],
    {
      transitions: [
        {
          fromSceneId: "first",
          toSceneId: "second",
          type: "fade",
          durationMs: 500,
          easing: "linear",
        },
      ],
    },
  ),
  runtime: emptyRuntime(),
});

await mkdir(path.join(resourceRoot, "images"), { recursive: true });
await mkdir(fixtureRoot, { recursive: true });
const imageBytes = png(64, 64, (x, y) =>
  (x + y) % 2 === 0 ? [30, 120, 240, 255] : [250, 180, 20, 255],
);
const deviceBytes = png(100, 200, (x, y) =>
  x >= 10 && x < 90 && y >= 20 && y < 180 ? [0, 0, 0, 0] : [24, 24, 28, 255],
);
await writeFile(
  path.join(resourceRoot, "images/image-phase5-v1.png"),
  imageBytes,
);
await writeFile(
  path.join(resourceRoot, "images/device-phase5-v1.png"),
  deviceBytes,
);

const fontPath = path.join(
  resourceRoot,
  "fonts/app-promo-phase5-validation-v1.woff2",
);
const fontBytes = await readFile(fontPath);
const codePoints = [
  ...new Set([..."Phase5 AaZz 0123456789"].map((c) => c.codePointAt(0))),
].sort((a, b) => a - b);
const requiredCodePoints = codePoints.map(
  (value) => `U+${value.toString(16).toUpperCase().padStart(4, "0")}`,
);
const codePointHash = sha256HexV1(
  Buffer.from(`${requiredCodePoints.join("\n")}\n`),
);
const fontHash = rawHash(fontBytes);
const resourceManifest = {
  version: 1,
  resources: [
    {
      resourceId: "device-phase5-v1",
      kind: "device",
      relativePath: "images/device-phase5-v1.png",
      sha256: rawHash(deviceBytes),
      byteLength: deviceBytes.length,
      mimeType: "image/png",
      provenance: "repository-generated deterministic RGBA frame",
      licenseId: "app-promo-generated-assets",
      licenseFile: "licenses/generated-assets.txt",
      width: 100,
      height: 200,
      screen: {
        xRatio: 0.1,
        yRatio: 0.1,
        widthRatio: 0.8,
        heightRatio: 0.8,
        cornerRadiusRatio: 0.05,
      },
    },
    {
      resourceId: "font-phase5-v1",
      kind: "font",
      relativePath: "fonts/app-promo-phase5-validation-v1.woff2",
      sha256: fontHash,
      byteLength: fontBytes.length,
      mimeType: "font/woff2",
      provenance: "Google Fonts Roboto Mono v31 Latin subset",
      licenseId: "OFL-1.1",
      licenseFile: "licenses/ofl-1.1-roboto-mono.txt",
      font: {
        family: "AppPromoPhase5ValidationV1",
        style: "normal",
        weight: "400",
        stretch: "normal",
        requiredCodePoints,
        requiredCodePointsSha256: codePointHash,
        coverageProof: `reviewed-cmap:${fontHash}:${codePointHash}`,
      },
    },
    {
      resourceId: "image-phase5-v1",
      kind: "image",
      relativePath: "images/image-phase5-v1.png",
      sha256: rawHash(imageBytes),
      byteLength: imageBytes.length,
      mimeType: "image/png",
      provenance: "repository-generated deterministic RGBA checkerboard",
      licenseId: "app-promo-generated-assets",
      licenseFile: "licenses/generated-assets.txt",
      width: 64,
      height: 64,
    },
  ],
};
await writeFile(
  path.join(resourceRoot, "manifest.json"),
  await json(resourceManifest),
);

const registryEntries = [];
for (const [fixtureId, fixture] of [...fixtures].sort(([a], [b]) =>
  a < b ? -1 : 1,
)) {
  const templateBytes = await json(fixture.template);
  const runtimeBytes = await json(fixture.runtime);
  const templateName = `${fixtureId}.template.json`;
  const runtimeName = `${fixtureId}.runtime.json`;
  await writeFile(path.join(fixtureRoot, templateName), templateBytes);
  await writeFile(path.join(fixtureRoot, runtimeName), runtimeBytes);
  registryEntries.push({
    fixtureId,
    fixtureClass: fixture.fixtureClass,
    templatePath: `test/image-output-validation/fixtures/${templateName}`,
    runtimePath: `test/image-output-validation/fixtures/${runtimeName}`,
    templateSha256: rawHash(templateBytes),
    runtimeSha256: rawHash(runtimeBytes),
    expectedWidth: fixture.width,
    expectedHeight: fixture.height,
    timesMs: fixture.timesMs,
    resourceIds: fixture.resourceIds,
  });
}
const fixtureRegistry = { version: 1, fixtures: registryEntries };
await writeFile(
  path.join(fixtureRoot, "registry.json"),
  await json(fixtureRegistry),
);

const resourceManifestSha256 = sha256HexV1(
  canonicalJsonBytesV1(resourceManifest),
);
const fixtureRegistrySha256 = sha256HexV1(
  canonicalJsonBytesV1(fixtureRegistry),
);
const reviewedTask2Attestation = {
  version: 1,
  platform: "linux",
  arch: "x64",
  osIdentity:
    "sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef",
  linuxContainerImage: {
    repository: "mcr.microsoft.com/playwright",
    tag: "v1.63.0-noble",
    digest:
      "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27",
  },
  playwrightVersion: "1.63.0",
  chromiumExecutableSha256:
    "8c599d43aec53f2460a31ae2f4af6bd863f8258b34ff519564bc5d4726bfaa1e",
  chromiumVersion: "153.0.8010.12",
  nodeVersion: "v24.20.0",
  locale: "en-US",
  timezone: "UTC",
  deviceScaleFactor: 1,
  rasterContractId: "pw-1.63.0-noble-amd64-v1",
  environmentBootstrapSha256: parseEnvironmentBootstrapV1(
    await readFile(path.join(phaseRoot, "environment-bootstrap.json")),
  ).sha256,
};
const profiles = createProfileRegistryV1(
  reviewedTask2Attestation,
  resourceManifestSha256,
  fixtureRegistrySha256,
  reviewedTask2Attestation.environmentBootstrapSha256,
);
await writeFile(path.join(phaseRoot, "profiles.json"), await json(profiles));

console.log(
  JSON.stringify({
    resourceManifestSha256,
    fixtureRegistrySha256,
    profileId: profiles.activeProfileId,
  }),
);

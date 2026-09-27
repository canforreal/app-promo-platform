import path from "node:path";
import { pathToFileURL } from "node:url";

import {
  canonicalJsonBytesV1,
  compareCanonicalPathV1,
  sha256HexV1,
} from "./contracts.mjs";
import { safeReadRepositoryFileV1 } from "./filesystem.mjs";

const SAFE_ID = /^[a-z0-9][a-z0-9._-]{0,127}$/u;
const SHA = /^[a-f0-9]{64}$/u;
const PREFIXED_SHA = /^sha256:[a-f0-9]{64}$/u;
const CODE_POINT = /^U\+[0-9A-F]{4,6}$/u;
const FROZEN_ATTESTATION = Object.freeze({
  platform: "linux",
  arch: "x64",
  osIdentity:
    "sha256:b38fdf08b70a6b7b9092dbb3bde51411a61cc10d234bc5f4d75d592e9def6bef",
  linuxContainerImage: Object.freeze({
    repository: "mcr.microsoft.com/playwright",
    tag: "v1.63.0-noble",
    digest:
      "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27",
  }),
  playwrightVersion: "1.63.0",
  chromiumExecutableSha256:
    "8c599d43aec53f2460a31ae2f4af6bd863f8258b34ff519564bc5d4726bfaa1e",
  chromiumVersion: "153.0.8010.12",
  nodeVersion: "v24.20.0",
  locale: "en-US",
  timezone: "UTC",
  deviceScaleFactor: 1,
  rasterContractId: "pw-1.63.0-noble-amd64-v1",
});
const FIXTURES = Object.freeze([
  ["animated", "animated", 128, 128, [0, 500, 1000], []],
  ["group-responsive", "group-responsive", 256, 256, [0], []],
  [
    "media-device",
    "media-device",
    256,
    256,
    [0],
    ["device-phase5-v1", "image-phase5-v1"],
  ],
  ["static-core", "static-core", 64, 64, [0], []],
  ["text-font", "text-font", 320, 80, [0], ["font-phase5-v1"]],
  ["transition", "transition", 128, 128, [500], []],
]);

function fail(message) {
  throw new Error(message);
}
function record(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function exact(value, keys) {
  if (!record(value)) return false;
  const actual = Object.keys(value).sort(compareCanonicalPathV1);
  const expected = [...keys].sort(compareCanonicalPathV1);
  return (
    actual.length === expected.length &&
    actual.every((key, index) => key === expected[index])
  );
}
function sortedUnique(values, compare = compareCanonicalPathV1) {
  return (
    Array.isArray(values) &&
    new Set(values).size === values.length &&
    values.every(
      (value, index) => index === 0 || compare(values[index - 1], value) < 0,
    )
  );
}
function safeId(value) {
  return (
    typeof value === "string" &&
    SAFE_ID.test(value) &&
    value !== "." &&
    value !== ".." &&
    !value.endsWith(".")
  );
}
function safePath(value) {
  return (
    typeof value === "string" &&
    value.length <= 512 &&
    !value.includes("\\") &&
    value.split("/").every(safeId)
  );
}

export function canonicalDataSha256V1(value) {
  return sha256HexV1(canonicalJsonBytesV1(value));
}

export function verifyRawFileIdentityV1(entry, bytes) {
  if (
    !Buffer.isBuffer(bytes) ||
    bytes.byteLength !== entry.byteLength ||
    sha256HexV1(bytes) !== entry.sha256
  )
    fail("Raw file integrity mismatch.");
  return true;
}

export function parseResourceManifestV1(value) {
  if (
    !exact(value, ["version", "resources"]) ||
    value.version !== 1 ||
    !Array.isArray(value.resources)
  )
    fail("Resource Manifest V1 schema is invalid.");
  if (value.resources.length !== 3)
    fail("Resource Manifest V1 must contain exactly three resources.");
  const ids = value.resources.map((entry) => entry.resourceId);
  if (
    !sortedUnique(ids) ||
    ids.join("|") !== "device-phase5-v1|font-phase5-v1|image-phase5-v1"
  )
    fail("Resource IDs are not exact and sorted.");
  const paths = new Set();
  for (const entry of value.resources) {
    const common = [
      "resourceId",
      "kind",
      "relativePath",
      "sha256",
      "byteLength",
      "mimeType",
      "provenance",
      "licenseId",
      "licenseFile",
    ];
    const keys =
      entry.kind === "font"
        ? [...common, "font"]
        : entry.kind === "device"
          ? [...common, "width", "height", "screen"]
          : [...common, "width", "height"];
    if (
      !exact(entry, keys) ||
      !safeId(entry.resourceId) ||
      !safePath(entry.relativePath) ||
      paths.has(entry.relativePath) ||
      !SHA.test(entry.sha256) ||
      !Number.isSafeInteger(entry.byteLength) ||
      entry.byteLength < 0 ||
      typeof entry.provenance !== "string" ||
      entry.provenance.length === 0 ||
      typeof entry.licenseId !== "string" ||
      entry.licenseId.length === 0 ||
      (entry.licenseFile !== null && !safePath(entry.licenseFile))
    )
      fail("Resource entry is invalid.");
    paths.add(entry.relativePath);
    if (entry.kind === "font") {
      if (
        entry.mimeType !== "font/woff2" ||
        !exact(entry.font, [
          "family",
          "style",
          "weight",
          "stretch",
          "requiredCodePoints",
          "requiredCodePointsSha256",
          "coverageProof",
        ])
      )
        fail("Font resource schema is invalid.");
      const font = entry.font;
      if (
        font.family !== "AppPromoPhase5ValidationV1" ||
        font.style !== "normal" ||
        font.weight !== "400" ||
        font.stretch !== "normal" ||
        !sortedUnique(
          font.requiredCodePoints,
          (a, b) => parseInt(a.slice(2), 16) - parseInt(b.slice(2), 16),
        ) ||
        !font.requiredCodePoints.every((item) => CODE_POINT.test(item)) ||
        !SHA.test(font.requiredCodePointsSha256) ||
        font.coverageProof !==
          `reviewed-cmap:${entry.sha256}:${font.requiredCodePointsSha256}`
      )
        fail("Font metadata is invalid.");
    } else {
      if (
        entry.mimeType !== "image/png" ||
        !Number.isSafeInteger(entry.width) ||
        entry.width <= 0 ||
        !Number.isSafeInteger(entry.height) ||
        entry.height <= 0
      )
        fail("PNG resource dimensions are invalid.");
      if (
        entry.kind === "device" &&
        (!exact(entry.screen, [
          "xRatio",
          "yRatio",
          "widthRatio",
          "heightRatio",
          "cornerRadiusRatio",
        ]) ||
          entry.screen.xRatio !== 0.1 ||
          entry.screen.yRatio !== 0.1 ||
          entry.screen.widthRatio !== 0.8 ||
          entry.screen.heightRatio !== 0.8 ||
          entry.screen.cornerRadiusRatio !== 0.05)
      )
        fail("Device screen geometry is invalid.");
      if (entry.kind !== "device" && entry.kind !== "image")
        fail("Resource kind is invalid.");
    }
  }
  return Object.freeze(value);
}

export function parseFixtureRegistryV1(value) {
  if (
    !exact(value, ["version", "fixtures"]) ||
    value.version !== 1 ||
    !Array.isArray(value.fixtures) ||
    value.fixtures.length !== 6
  )
    fail("Fixture Registry V1 must contain exactly six fixtures.");
  for (let index = 0; index < FIXTURES.length; index += 1) {
    const entry = value.fixtures[index];
    const expected = FIXTURES[index];
    if (
      !exact(entry, [
        "fixtureId",
        "fixtureClass",
        "templatePath",
        "runtimePath",
        "templateSha256",
        "runtimeSha256",
        "expectedWidth",
        "expectedHeight",
        "timesMs",
        "resourceIds",
      ]) ||
      entry.fixtureId !== expected[0] ||
      entry.fixtureClass !== expected[1] ||
      entry.expectedWidth !== expected[2] ||
      entry.expectedHeight !== expected[3] ||
      JSON.stringify(entry.timesMs) !== JSON.stringify(expected[4]) ||
      JSON.stringify(entry.resourceIds) !== JSON.stringify(expected[5]) ||
      entry.templatePath !==
        `test/image-output-validation/fixtures/${entry.fixtureId}.template.json` ||
      entry.runtimePath !==
        `test/image-output-validation/fixtures/${entry.fixtureId}.runtime.json` ||
      !SHA.test(entry.templateSha256) ||
      !SHA.test(entry.runtimeSha256) ||
      !safePath(entry.templatePath) ||
      !safePath(entry.runtimePath)
    )
      fail("Fixture entry is invalid.");
  }
  return Object.freeze(value);
}

export function createProfileRegistryV1(
  attestation,
  resourceManifestSha256,
  fixtureRegistrySha256,
  environmentBootstrapSha256,
) {
  const attestationKeys = [
    "version",
    "platform",
    "arch",
    "osIdentity",
    "linuxContainerImage",
    "playwrightVersion",
    "chromiumExecutableSha256",
    "chromiumVersion",
    "nodeVersion",
    "locale",
    "timezone",
    "deviceScaleFactor",
    "rasterContractId",
    "environmentBootstrapSha256",
  ];
  if (
    !exact(attestation, attestationKeys) ||
    attestation.version !== 1 ||
    attestation.platform !== "linux" ||
    attestation.arch !== "x64" ||
    !PREFIXED_SHA.test(attestation.osIdentity) ||
    !SHA.test(attestation.chromiumExecutableSha256) ||
    !SHA.test(attestation.environmentBootstrapSha256) ||
    attestation.environmentBootstrapSha256 !== environmentBootstrapSha256 ||
    !SHA.test(resourceManifestSha256) ||
    !SHA.test(fixtureRegistrySha256)
  )
    fail("Environment attestation is invalid.");
  if (
    !exact(attestation.linuxContainerImage, ["repository", "tag", "digest"]) ||
    Object.entries(FROZEN_ATTESTATION).some(([key, expected]) =>
      key === "linuxContainerImage"
        ? JSON.stringify(attestation[key]) !== JSON.stringify(expected)
        : attestation[key] !== expected,
    )
  )
    fail("Environment attestation does not match the frozen raster profile.");
  const identity = {
    platform: attestation.platform,
    arch: attestation.arch,
    osIdentity: attestation.osIdentity,
    linuxContainerImage: attestation.linuxContainerImage,
    playwrightVersion: attestation.playwrightVersion,
    chromiumExecutableSha256: attestation.chromiumExecutableSha256,
    chromiumVersion: attestation.chromiumVersion,
    nodeVersion: attestation.nodeVersion,
    locale: attestation.locale,
    timezone: attestation.timezone,
    deviceScaleFactor: attestation.deviceScaleFactor,
    resourceManifestSha256,
    fixtureRegistrySha256,
    rasterContractId: attestation.rasterContractId,
  };
  const profileFingerprintSha256 = canonicalDataSha256V1(identity);
  const profileId = `linux-x64-${profileFingerprintSha256.slice(0, 12)}`;
  return {
    version: 1,
    activeProfileId: profileId,
    profiles: [{ profileId, profileFingerprintSha256, identity }],
  };
}

export function parseProfileRegistryV1(
  value,
  resourceManifestSha256,
  fixtureRegistrySha256,
) {
  if (
    !exact(value, ["version", "activeProfileId", "profiles"]) ||
    value.version !== 1 ||
    !safeId(value.activeProfileId) ||
    !Array.isArray(value.profiles) ||
    value.profiles.length !== 1
  )
    fail("Profile Registry V1 schema is invalid.");
  const entry = value.profiles[0];
  if (
    !exact(entry, ["profileId", "profileFingerprintSha256", "identity"]) ||
    entry.profileId !== value.activeProfileId ||
    !SHA.test(entry.profileFingerprintSha256)
  )
    fail("Profile entry is invalid.");
  const identityKeys = [
    "platform",
    "arch",
    "osIdentity",
    "linuxContainerImage",
    "playwrightVersion",
    "chromiumExecutableSha256",
    "chromiumVersion",
    "nodeVersion",
    "locale",
    "timezone",
    "deviceScaleFactor",
    "resourceManifestSha256",
    "fixtureRegistrySha256",
    "rasterContractId",
  ];
  const identity = entry.identity;
  if (
    !exact(identity, identityKeys) ||
    identity.platform !== "linux" ||
    identity.arch !== "x64" ||
    identity.resourceManifestSha256 !== resourceManifestSha256 ||
    identity.fixtureRegistrySha256 !== fixtureRegistrySha256 ||
    canonicalDataSha256V1(identity) !== entry.profileFingerprintSha256 ||
    entry.profileId !==
      `linux-x64-${entry.profileFingerprintSha256.slice(0, 12)}`
  )
    fail("Profile identity binding is invalid.");
  return Object.freeze(value);
}

export function verifyTask3StageAV1({
  profileRegistry,
  environmentBootstrapSha256,
  observedEnvironment,
}) {
  if (
    !SHA.test(environmentBootstrapSha256) ||
    observedEnvironment.environmentBootstrapSha256 !==
      environmentBootstrapSha256
  )
    fail("Environment bootstrap agreement failed.");
  const selected = profileRegistry.profiles.find(
    (entry) => entry.profileId === profileRegistry.activeProfileId,
  );
  if (selected === undefined) fail("Active profile is unavailable.");
  const identity = selected.identity;
  for (const key of [
    "platform",
    "arch",
    "osIdentity",
    "playwrightVersion",
    "chromiumExecutableSha256",
    "chromiumVersion",
    "nodeVersion",
    "locale",
    "timezone",
    "deviceScaleFactor",
    "rasterContractId",
  ]) {
    if (observedEnvironment[key] !== identity[key])
      fail("Runtime environment does not match the active profile.");
  }
  if (
    JSON.stringify(observedEnvironment.linuxContainerImage) !==
    JSON.stringify(identity.linuxContainerImage)
  )
    fail("Runtime OCI identity does not match the active profile.");
  return selected;
}

async function readValidationInput(repoRoot, relativePath) {
  return safeReadRepositoryFileV1(repoRoot, relativePath, {
    sourcePath: false,
  });
}

export async function verifyTask3CatalogV1(repoRoot) {
  const resourceBytes = await readValidationInput(
    repoRoot,
    "test/image-output-validation/resources/manifest.json",
  );
  const fixtureBytes = await readValidationInput(
    repoRoot,
    "test/image-output-validation/fixtures/registry.json",
  );
  const resources = parseResourceManifestV1(
    JSON.parse(resourceBytes.toString("utf8")),
  );
  const fixtures = parseFixtureRegistryV1(
    JSON.parse(fixtureBytes.toString("utf8")),
  );
  for (const resource of resources.resources) {
    const relativePath = `test/image-output-validation/resources/${resource.relativePath}`;
    const bytes = await readValidationInput(repoRoot, relativePath);
    verifyRawFileIdentityV1(resource, bytes);
    if (resource.licenseFile !== null)
      await readValidationInput(
        repoRoot,
        `test/image-output-validation/resources/${resource.licenseFile}`,
      );
  }
  const schema = await import(
    pathToFileURL(path.join(repoRoot, "packages/template-schema/dist/index.js"))
      .href
  );
  const engine = await import(
    pathToFileURL(path.join(repoRoot, "packages/template-engine/dist/index.js"))
      .href
  );
  for (const fixture of fixtures.fixtures) {
    const templateBytes = await readValidationInput(
      repoRoot,
      fixture.templatePath,
    );
    const runtimeBytes = await readValidationInput(
      repoRoot,
      fixture.runtimePath,
    );
    if (
      sha256HexV1(templateBytes) !== fixture.templateSha256 ||
      sha256HexV1(runtimeBytes) !== fixture.runtimeSha256
    )
      fail("Fixture raw integrity mismatch.");
    const template = schema.parseTemplateV1(
      JSON.parse(templateBytes.toString("utf8")),
    );
    const runtimeContext = engine.templateRuntimeContextV1Schema.parse(
      JSON.parse(runtimeBytes.toString("utf8")),
    );
    const compiled = engine.compileTemplateV1({ template, runtimeContext });
    if (!compiled.ok) fail("Fixture compilation failed.");
    for (const timeMs of fixture.timesMs)
      if (
        !engine.resolveSceneGraphAtTime({ compiled: compiled.value, timeMs }).ok
      )
        fail("Fixture time resolution failed.");
  }
  const resourceManifestSha256 = canonicalDataSha256V1(resources);
  const fixtureRegistrySha256 = canonicalDataSha256V1(fixtures);
  const profiles = parseProfileRegistryV1(
    JSON.parse(
      (
        await readValidationInput(
          repoRoot,
          "test/image-output-validation/profiles.json",
        )
      ).toString("utf8"),
    ),
    resourceManifestSha256,
    fixtureRegistrySha256,
  );
  return Object.freeze({
    resources,
    fixtures,
    profiles,
    resourceManifestSha256,
    fixtureRegistrySha256,
  });
}

export const task3CatalogContractV1 = Object.freeze({ fixtures: FIXTURES });

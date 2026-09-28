import { createHash } from "node:crypto";

import {
  PLAYWRIGHT_IMAGE_DIGEST,
  PLAYWRIGHT_IMAGE_TAG,
  PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST,
  PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST,
  PLAYWRIGHT_VERSION,
  RASTER_CONTRACT_ID,
} from "./constants.mjs";

export function compareCanonicalPathV1(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function assertJsonValue(value) {
  if (value === undefined)
    throw new TypeError("undefined is not canonical JSON");
  if (typeof value === "number" && !Number.isFinite(value)) {
    throw new TypeError("Non-finite numbers are not canonical JSON");
  }
  if (
    typeof value === "bigint" ||
    typeof value === "function" ||
    typeof value === "symbol"
  ) {
    throw new TypeError("Unsupported canonical JSON value");
  }
}

export function canonicalizeJsonV1(value) {
  assertJsonValue(value);
  if (Array.isArray(value)) return value.map(canonicalizeJsonV1);
  if (value !== null && typeof value === "object") {
    const result = {};
    for (const key of Object.keys(value).sort(compareCanonicalPathV1)) {
      result[key] = canonicalizeJsonV1(value[key]);
    }
    return result;
  }
  return value;
}

export function canonicalJsonBytesV1(value) {
  return Buffer.from(JSON.stringify(canonicalizeJsonV1(value)), "utf8");
}

export function sha256HexV1(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function sha256PrefixedV1(bytes) {
  return `sha256:${sha256HexV1(bytes)}`;
}

function exactKeys(value, keys) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return false;
  const actual = Object.keys(value).sort(compareCanonicalPathV1);
  const expected = [...keys].sort(compareCanonicalPathV1);
  return (
    actual.length === expected.length &&
    actual.every((key, index) => key === expected[index])
  );
}

function fail(message) {
  throw new Error(message);
}

export function parseEnvironmentBootstrapV1(bytes) {
  if (!Buffer.isBuffer(bytes)) fail("Environment bootstrap must be raw bytes.");
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xef &&
    bytes[1] === 0xbb &&
    bytes[2] === 0xbf
  ) {
    fail("Environment bootstrap must not contain a BOM.");
  }
  let value;
  try {
    value = JSON.parse(bytes.toString("utf8"));
  } catch {
    fail("Environment bootstrap is not valid JSON.");
  }
  const keys = [
    "version",
    "platform",
    "arch",
    "linuxContainerImage",
    "playwrightVersion",
    "linuxAmd64ManifestDigest",
    "linuxAmd64ConfigDigest",
    "locale",
    "timezone",
    "deviceScaleFactor",
    "rasterContractId",
  ];
  if (!exactKeys(value, keys))
    fail("Environment bootstrap keys are not exact.");
  if (!exactKeys(value.linuxContainerImage, ["repository", "tag", "digest"])) {
    fail("Environment bootstrap image keys are not exact.");
  }
  const valid =
    value.version === 1 &&
    value.platform === "linux" &&
    value.arch === "x64" &&
    value.linuxContainerImage.repository === "mcr.microsoft.com/playwright" &&
    value.linuxContainerImage.tag === PLAYWRIGHT_IMAGE_TAG &&
    value.linuxContainerImage.digest === PLAYWRIGHT_IMAGE_DIGEST &&
    value.playwrightVersion === PLAYWRIGHT_VERSION &&
    value.linuxAmd64ManifestDigest === PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST &&
    value.linuxAmd64ConfigDigest === PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST &&
    value.locale === "en-US" &&
    value.timezone === "UTC" &&
    value.deviceScaleFactor === 1 &&
    value.rasterContractId === RASTER_CONTRACT_ID;
  if (!valid)
    fail("Environment bootstrap literals do not match the frozen contract.");
  return Object.freeze({
    value: Object.freeze(value),
    sha256: sha256HexV1(canonicalJsonBytesV1(value)),
  });
}

export function computeOsIdentityV1(bootstrap) {
  return sha256PrefixedV1(
    canonicalJsonBytesV1({
      arch: "x64",
      digest: bootstrap.linuxContainerImage.digest,
      platform: "linux",
      repository: bootstrap.linuxContainerImage.repository,
      tag: bootstrap.linuxContainerImage.tag,
    }),
  );
}

export function parseSourceFilesManifestV1(bytes) {
  let value;
  try {
    value = JSON.parse(Buffer.from(bytes).toString("utf8"));
  } catch {
    fail("Source-files manifest is not valid JSON.");
  }
  if (
    !exactKeys(value, ["version", "files"]) ||
    value.version !== 1 ||
    !Array.isArray(value.files)
  ) {
    fail("Source-files manifest schema is invalid.");
  }
  if (
    value.files.length === 0 ||
    !value.files.every((entry) => typeof entry === "string")
  ) {
    fail("Source-files manifest must contain files.");
  }
  const sorted = [...value.files].sort(compareCanonicalPathV1);
  if (
    new Set(value.files).size !== value.files.length ||
    sorted.some((entry, index) => entry !== value.files[index])
  ) {
    fail("Source-files manifest must be unique and canonically sorted.");
  }
  return Object.freeze(value);
}

export function sourceIdentityHashV1(files) {
  return sha256HexV1(canonicalJsonBytesV1({ version: 1, files }));
}

export function buildContextHashV1(manifestWithoutHash) {
  return sha256HexV1(canonicalJsonBytesV1(manifestWithoutHash));
}

export function createFailureV1(code, stage, message) {
  return Object.freeze({ code, stage, message });
}

export class ImageValidationFailureV1 extends Error {
  constructor(code, stage, message) {
    super(message);
    this.name = "ImageValidationFailureV1";
    this.code = code;
    this.stage = stage;
  }
}

export function parseEnvironmentAttestationLineV1(bytes, bootstrap) {
  if (
    !Buffer.isBuffer(bytes) ||
    bytes.length < 2 ||
    bytes.at(-1) !== 0x0a ||
    bytes.at(-2) === 0x0a ||
    bytes.includes(0x0d)
  ) {
    fail("Profile-probe stdout framing is invalid.");
  }
  const payload = bytes.subarray(0, -1);
  let value;
  try {
    value = JSON.parse(payload.toString("utf8"));
  } catch {
    fail("Profile-probe stdout is not valid JSON.");
  }
  const keys = [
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
    !exactKeys(value, keys) ||
    !exactKeys(value.linuxContainerImage, ["repository", "tag", "digest"])
  ) {
    fail("Profile-probe attestation schema is invalid.");
  }
  const valid =
    value.version === 1 &&
    value.platform === "linux" &&
    value.arch === "x64" &&
    value.osIdentity === computeOsIdentityV1(bootstrap.value) &&
    value.linuxContainerImage.repository === "mcr.microsoft.com/playwright" &&
    value.linuxContainerImage.tag === PLAYWRIGHT_IMAGE_TAG &&
    value.linuxContainerImage.digest === PLAYWRIGHT_IMAGE_DIGEST &&
    value.playwrightVersion === PLAYWRIGHT_VERSION &&
    /^[a-f0-9]{64}$/u.test(value.chromiumExecutableSha256) &&
    typeof value.chromiumVersion === "string" &&
    value.chromiumVersion.length > 0 &&
    typeof value.nodeVersion === "string" &&
    value.nodeVersion.length > 0 &&
    value.locale === "en-US" &&
    value.timezone === "UTC" &&
    value.deviceScaleFactor === 1 &&
    value.rasterContractId === RASTER_CONTRACT_ID &&
    value.environmentBootstrapSha256 === bootstrap.sha256;
  if (!valid || !canonicalJsonBytesV1(value).equals(payload))
    fail("Profile-probe attestation values are invalid.");
  return Object.freeze(value);
}

import {
  canonicalizeJsonV1,
  compareCanonicalPathV1,
  sha256HexV1,
} from "./contracts.mjs";

const SHA = /^[a-f0-9]{64}$/u;
const ID = /^[a-z0-9][a-z0-9._-]{0,127}$/u;
const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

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
function fail(message) {
  throw new Error(message);
}
export function goldenFileNameV1(fixtureId, timeMs) {
  return `${fixtureId}--t${timeMs}.png`;
}
export function tupleStemV1(fixtureId, timeMs) {
  return `${fixtureId}--t${timeMs}`;
}
export function canonicalTuplesV1(fixtures) {
  return fixtures.fixtures
    .flatMap((fixture) =>
      fixture.timesMs.map((timeMs) => ({
        fixtureId: fixture.fixtureId,
        timeMs,
        width: fixture.expectedWidth,
        height: fixture.expectedHeight,
      })),
    )
    .sort(
      (a, b) =>
        compareCanonicalPathV1(a.fixtureId, b.fixtureId) || a.timeMs - b.timeMs,
    );
}
export function goldenManifestBytesV1(value) {
  return Buffer.from(
    `${JSON.stringify(canonicalizeJsonV1(value), null, 2)}\n`,
    "utf8",
  );
}
export function assertPngBytesV1(bytes) {
  if (
    !Buffer.isBuffer(bytes) ||
    bytes.length < 8 ||
    !bytes.subarray(0, 8).equals(PNG_SIGNATURE)
  )
    fail("PNG signature is invalid.");
}

export function parseGoldenManifestV1(value, { profile, fixtures }) {
  if (
    !exact(value, [
      "version",
      "profileId",
      "profileFingerprintSha256",
      "resourceManifestSha256",
      "fixtureRegistrySha256",
      "entries",
    ]) ||
    value.version !== 1 ||
    !Array.isArray(value.entries)
  )
    fail("Golden Manifest V1 schema is invalid.");
  if (
    value.profileId !== profile.profileId ||
    value.profileFingerprintSha256 !== profile.profileFingerprintSha256 ||
    value.resourceManifestSha256 !== profile.identity.resourceManifestSha256 ||
    value.fixtureRegistrySha256 !== profile.identity.fixtureRegistrySha256
  )
    fail("Golden Manifest V1 binding is invalid.");
  const tuples = canonicalTuplesV1(fixtures);
  if (value.entries.length !== tuples.length)
    fail("Golden Manifest V1 coverage is invalid.");
  value.entries.forEach((entry, index) => {
    const tuple = tuples[index];
    if (
      !exact(entry, [
        "fixtureId",
        "timeMs",
        "width",
        "height",
        "fileName",
        "sha256",
      ]) ||
      entry.fixtureId !== tuple.fixtureId ||
      entry.timeMs !== tuple.timeMs ||
      entry.width !== tuple.width ||
      entry.height !== tuple.height ||
      entry.fileName !== goldenFileNameV1(tuple.fixtureId, tuple.timeMs) ||
      !SHA.test(entry.sha256)
    )
      fail("Golden Manifest V1 entry is invalid.");
  });
  return Object.freeze(value);
}

function safeRelative(value) {
  return (
    typeof value === "string" &&
    !value.startsWith("/") &&
    !value.includes("\\") &&
    !value.split("/").some((part) => !part || part === "." || part === "..")
  );
}
function parseFiles(files) {
  if (!Array.isArray(files)) fail("Transfer files are invalid.");
  let previous = null;
  const seen = new Set();
  for (const file of files) {
    if (
      !exact(file, ["relativePath", "byteLength", "sha256"]) ||
      !safeRelative(file.relativePath) ||
      !Number.isSafeInteger(file.byteLength) ||
      file.byteLength < 0 ||
      !SHA.test(file.sha256) ||
      seen.has(file.relativePath) ||
      (previous !== null &&
        compareCanonicalPathV1(previous, file.relativePath) >= 0)
    )
      fail("Transfer file entry is invalid.");
    seen.add(file.relativePath);
    previous = file.relativePath;
  }
  return files;
}
export function parseUpdateTransferV1(value, bindings) {
  if (
    !exact(value, [
      "schemaVersion",
      "command",
      "profileId",
      "profileFingerprintSha256",
      "resourceManifestSha256",
      "fixtureRegistrySha256",
      "files",
    ]) ||
    value.schemaVersion !== 1 ||
    value.command !== "update"
  )
    fail("Update Transfer V1 schema is invalid.");
  assertBindings(value, bindings);
  parseFiles(value.files);
  return Object.freeze(value);
}
export function parseInspectResultV3(value, bindings, canonicalTuples) {
  if (
    !exact(value, [
      "schemaVersion",
      "command",
      "profileId",
      "profileFingerprintSha256",
      "resourceManifestSha256",
      "fixtureRegistrySha256",
      "outcome",
      "files",
    ]) ||
    value.schemaVersion !== 3 ||
    value.command !== "inspect"
  )
    fail("Inspect Result V3 schema is invalid.");
  assertBindings(value, bindings);
  parseFiles(value.files);
  if (!Array.isArray(canonicalTuples) || canonicalTuples.length === 0)
    fail("Canonical inspect tuples are unavailable.");
  const canonicalTupleKeys = canonicalTuples.map(
    (tuple) => `${tuple.fixtureId}\0${tuple.timeMs}`,
  );
  if (new Set(canonicalTupleKeys).size !== canonicalTupleKeys.length)
    fail("Canonical inspect tuples are invalid.");
  const outcome = value.outcome;
  if (!record(outcome) || !Array.isArray(outcome.mismatches))
    fail("Inspect Result V3 outcome is invalid.");
  if (outcome.kind === "match") {
    if (
      !exact(outcome, [
        "kind",
        "mismatchCount",
        "primaryFailure",
        "mismatches",
      ]) ||
      outcome.mismatchCount !== 0 ||
      outcome.primaryFailure !== null ||
      outcome.mismatches.length !== 0
    )
      fail("Inspect match outcome is invalid.");
  } else if (outcome.kind === "pixel_mismatch") {
    if (
      !exact(outcome, [
        "kind",
        "mismatchCount",
        "primaryFailure",
        "mismatches",
      ]) ||
      !Number.isSafeInteger(outcome.mismatchCount) ||
      outcome.mismatchCount < 1 ||
      outcome.mismatchCount !== outcome.mismatches.length ||
      !exact(outcome.primaryFailure, [
        "code",
        "stage",
        "fixtureId",
        "timeMs",
      ]) ||
      outcome.primaryFailure.code !== "pixel_golden_mismatch" ||
      outcome.primaryFailure.stage !== "pixel_compare"
    )
      fail("Inspect mismatch outcome is invalid.");
    let previousIndex = -1;
    for (const item of outcome.mismatches) {
      if (
        !exact(item, ["fixtureId", "timeMs", "mismatchPixelCount"]) ||
        !ID.test(item.fixtureId) ||
        !Number.isSafeInteger(item.timeMs) ||
        !Number.isSafeInteger(item.mismatchPixelCount) ||
        item.mismatchPixelCount < 1
      )
        fail("Mismatch summary is invalid.");
      const key = `${item.fixtureId}\0${item.timeMs}`;
      const canonicalIndex = canonicalTupleKeys.indexOf(key);
      if (canonicalIndex < 0 || canonicalIndex <= previousIndex)
        fail("Mismatch summaries are not canonical.");
      previousIndex = canonicalIndex;
    }
    if (
      outcome.primaryFailure.fixtureId !== outcome.mismatches[0].fixtureId ||
      outcome.primaryFailure.timeMs !== outcome.mismatches[0].timeMs
    )
      fail("Inspect primary mismatch is invalid.");
  } else fail("Inspect outcome kind is invalid.");
  return Object.freeze(value);
}
function assertBindings(value, b) {
  if (
    value.profileId !== b.profileId ||
    value.profileFingerprintSha256 !== b.profileFingerprintSha256 ||
    value.resourceManifestSha256 !== b.resourceManifestSha256 ||
    value.fixtureRegistrySha256 !== b.fixtureRegistrySha256
  )
    fail("Transfer binding is invalid.");
}
export function parseDiagnosticV1(value) {
  if (
    !exact(value, [
      "schemaVersion",
      "profileId",
      "profileFingerprintSha256",
      "fixtureId",
      "timeMs",
      "width",
      "height",
      "outcome",
      "mismatchPixelCount",
      "actualSha256",
      "expectedSha256",
      "diffSha256",
    ]) ||
    value.schemaVersion !== 1 ||
    !ID.test(value.profileId) ||
    !SHA.test(value.profileFingerprintSha256) ||
    !ID.test(value.fixtureId) ||
    !Number.isSafeInteger(value.timeMs) ||
    !Number.isSafeInteger(value.width) ||
    value.width < 1 ||
    !Number.isSafeInteger(value.height) ||
    value.height < 1 ||
    !Number.isSafeInteger(value.mismatchPixelCount) ||
    !SHA.test(value.actualSha256) ||
    !SHA.test(value.expectedSha256)
  )
    fail("Diagnostic JSON V1 is invalid.");
  if (
    value.outcome === "match"
      ? value.mismatchPixelCount !== 0 || value.diffSha256 !== null
      : value.outcome !== "pixel_mismatch" ||
        value.mismatchPixelCount < 1 ||
        !SHA.test(value.diffSha256)
  )
    fail("Diagnostic JSON V1 invariant is invalid.");
  return Object.freeze(value);
}
export function transferFileV1(relativePath, bytes) {
  return {
    relativePath,
    byteLength: bytes.byteLength,
    sha256: sha256HexV1(bytes),
  };
}

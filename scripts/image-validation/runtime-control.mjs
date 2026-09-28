import { execFileSync } from "node:child_process";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  NEXT_VERSION,
  PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  PLAYWRIGHT_VERSION,
  PNPM_VERSION,
  TARGET_PLATFORM,
} from "./constants.mjs";
import {
  buildContextHashV1,
  canonicalJsonBytesV1,
  parseEnvironmentBootstrapV1,
  sha256HexV1,
  sourceIdentityHashV1,
} from "./contracts.mjs";

const root = "/workspace/repo";
const phaseRoot = path.join(root, "__phase5");
const controlRoot = path.join(root, ".image-validation");

function exactKeys(value, keys) {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return (
    actual.length === expected.length &&
    actual.every((key, index) => key === expected[index])
  );
}

async function parseJson(relativePath) {
  return JSON.parse(await readFile(path.join(root, relativePath), "utf8"));
}

async function verifyControlInputs() {
  const source = await parseJson("__phase5/source-identity.json");
  if (
    !exactKeys(source, [
      "version",
      "files",
      "repositorySourceIdentitySha256",
    ]) ||
    source.version !== 1
  ) {
    throw new Error("Source Identity V1 is invalid.");
  }
  if (
    sourceIdentityHashV1(source.files) !== source.repositorySourceIdentitySha256
  ) {
    throw new Error("Source Identity V1 hash mismatch.");
  }
  for (const entry of source.files) {
    const bytes = await readFile(path.join(root, ...entry.path.split("/")));
    if (
      bytes.byteLength !== entry.byteLength ||
      sha256HexV1(bytes) !== entry.sha256
    ) {
      throw new Error("Source Identity V1 file mismatch.");
    }
  }
  const manifest = await parseJson("__phase5/build-context.json");
  const { buildContextSha256, ...manifestBase } = manifest;
  if (buildContextHashV1(manifestBase) !== buildContextSha256)
    throw new Error("Build Context Manifest V1 hash mismatch.");
  if (
    manifest.repositorySourceIdentitySha256 !==
    source.repositorySourceIdentitySha256
  ) {
    throw new Error("Build Context Manifest V1 source binding mismatch.");
  }
  const bootstrapBytes = await readFile(
    path.join(root, "test/image-output-validation/environment-bootstrap.json"),
  );
  const bootstrap = parseEnvironmentBootstrapV1(bootstrapBytes);
  if (manifest.environmentBootstrapSha256 !== bootstrap.sha256)
    throw new Error("Bootstrap binding mismatch.");
  for (const entry of manifest.files) {
    const bytes = await readFile(path.join(root, ...entry.path.split("/")));
    if (
      bytes.byteLength !== entry.byteLength ||
      sha256HexV1(bytes) !== entry.sha256
    ) {
      throw new Error("Build context file mismatch.");
    }
  }
  return { source, manifest };
}

async function verifyContext() {
  const controls = await verifyControlInputs();
  await mkdir(controlRoot, { recursive: false, mode: 0o755 });
  await rename(
    path.join(phaseRoot, "source-identity.json"),
    path.join(controlRoot, "source-identity.json"),
  );
  await rename(
    path.join(phaseRoot, "build-context.json"),
    path.join(controlRoot, "build-context.json"),
  );
  return controls;
}

async function createPreparedRuntime() {
  const source = JSON.parse(
    await readFile(path.join(controlRoot, "source-identity.json"), "utf8"),
  );
  const manifest = JSON.parse(
    await readFile(path.join(controlRoot, "build-context.json"), "utf8"),
  );
  const nextPackage = JSON.parse(
    await readFile(
      path.join(root, "apps/web/node_modules/next/package.json"),
      "utf8",
    ),
  );
  if (
    nextPackage.name !== "next" ||
    nextPackage.version !== NEXT_VERSION ||
    nextPackage.bin?.next !== "./dist/bin/next"
  ) {
    throw new Error("Installed Next package is not the frozen version.");
  }
  const playwrightPackage = JSON.parse(
    await readFile(
      path.join(root, "node_modules/playwright/package.json"),
      "utf8",
    ),
  );
  if (
    playwrightPackage.name !== "playwright" ||
    playwrightPackage.version !== PLAYWRIGHT_VERSION
  ) {
    throw new Error("Installed Playwright package is not the frozen version.");
  }
  const pnpmVersion = execFileSync("pnpm", ["--version"], {
    encoding: "utf8",
  }).trim();
  if (pnpmVersion !== PNPM_VERSION)
    throw new Error("Installed pnpm is not the frozen version.");
  const nextBuildId = (
    await readFile(path.join(root, "apps/web/.next/BUILD_ID"), "utf8")
  ).trim();
  if (!nextBuildId || nextBuildId.includes("\n") || nextBuildId.includes("\r"))
    throw new Error("Next BUILD_ID is invalid.");
  const prepared = {
    version: 1,
    command: manifest.command,
    subject: manifest.command,
    targetPlatform: TARGET_PLATFORM,
    buildContextSha256: manifest.buildContextSha256,
    repositorySourceIdentitySha256: source.repositorySourceIdentitySha256,
    environmentBootstrapSha256: manifest.environmentBootstrapSha256,
    baseImageReference: PLAYWRIGHT_BASE_IMAGE_REFERENCE,
    nodeVersion: process.version,
    pnpmVersion: PNPM_VERSION,
    nextVersion: NEXT_VERSION,
    playwrightVersion: PLAYWRIGHT_VERSION,
    nextBuildId,
    profile: manifest.profile,
  };
  await writeFile(
    path.join(controlRoot, "prepared-runtime.json"),
    canonicalJsonBytesV1(prepared),
    { flag: "wx", mode: 0o644 },
  );
  const info = await stat(path.join(controlRoot, "prepared-runtime.json"));
  if (!info.isFile())
    throw new Error("Prepared Runtime V1 was not created safely.");
}

const action = process.argv[2];
if (action === "verify-context") await verifyContext();
else if (action === "prepare-runtime") await createPreparedRuntime();
else throw new Error("Unknown runtime-control action.");

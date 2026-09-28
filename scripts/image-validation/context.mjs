import { lstat, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  buildContextHashV1,
  canonicalJsonBytesV1,
  compareCanonicalPathV1,
  parseEnvironmentBootstrapV1,
  parseSourceFilesManifestV1,
  sha256HexV1,
  sourceIdentityHashV1,
} from "./contracts.mjs";
import {
  safeReadRepositoryFileV1,
  validateSourcePathV1,
} from "./filesystem.mjs";

export const SOURCE_MANIFEST_PATH =
  "scripts/image-validation/source-files.json";
export const ENVIRONMENT_BOOTSTRAP_PATH =
  "test/image-output-validation/environment-bootstrap.json";
export const SOURCE_IDENTITY_PATH = "__phase5/source-identity.json";
export const BUILD_CONTEXT_PATH = "__phase5/build-context.json";

function toNative(root, relativePath) {
  return path.join(root, ...relativePath.split("/"));
}

function strictParents(relativePath) {
  const parts = relativePath.split("/");
  const parents = [];
  for (let index = 1; index < parts.length; index += 1)
    parents.push(parts.slice(0, index).join("/"));
  return parents;
}

export function deriveContextDirectorySetV1(filePaths) {
  const directories = new Set(["."]);
  for (const filePath of filePaths)
    for (const parent of strictParents(filePath)) directories.add(parent);
  return [...directories].sort(compareCanonicalPathV1);
}

async function writeExclusiveFile(root, relativePath, bytes) {
  const destination = toNative(root, relativePath);
  await mkdir(path.dirname(destination), { recursive: true, mode: 0o755 });
  await writeFile(destination, bytes, { flag: "wx", mode: 0o644 });
  const reread = await readFile(destination);
  if (!reread.equals(bytes))
    throw new Error("Sanitized context write verification failed.");
}

async function enumerate(root, current = "") {
  const directory = current ? toNative(root, current) : root;
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  const directories = current ? [current] : ["."];
  for (const entry of entries) {
    const relative = current ? `${current}/${entry.name}` : entry.name;
    const absolute = toNative(root, relative);
    const info = await lstat(absolute);
    if (info.isSymbolicLink() || (info.isFile() && info.nlink !== 1))
      throw new Error("Sanitized context contains a redirected entry.");
    if (info.isDirectory()) {
      const nested = await enumerate(root, relative);
      files.push(...nested.files);
      directories.push(...nested.directories);
    } else if (info.isFile()) {
      files.push(relative);
    } else {
      throw new Error(
        "Sanitized context contains a special filesystem object.",
      );
    }
  }
  return { files, directories };
}

function sameSet(actual, expected) {
  const left = [...actual].sort(compareCanonicalPathV1);
  const right = [...expected].sort(compareCanonicalPathV1);
  return (
    left.length === right.length &&
    left.every((entry, index) => entry === right[index])
  );
}

export async function verifyContextExactSetsV1(
  contextRoot,
  contextFileSet,
  contextDirectorySet,
) {
  const observed = await enumerate(contextRoot);
  if (
    !sameSet(observed.files, contextFileSet) ||
    !sameSet(observed.directories, contextDirectorySet)
  ) {
    throw new Error("Sanitized context exact-set verification failed.");
  }
}

export async function verifyContextFileIdentitiesV1(contextRoot, entries) {
  for (const entry of entries) {
    const target = toNative(contextRoot, entry.path);
    const info = await lstat(target);
    if (!info.isFile() || info.isSymbolicLink() || info.nlink !== 1)
      throw new Error("Sanitized context file type is invalid.");
    const bytes = await readFile(target);
    if (
      bytes.byteLength !== entry.byteLength ||
      sha256HexV1(bytes) !== entry.sha256
    ) {
      throw new Error("Sanitized context file identity mismatch.");
    }
  }
}

export async function buildSanitizedContextV1({ repoRoot, runRoot, command }) {
  if (
    !["prepare", "profile-probe", "validate", "update", "inspect"].includes(
      command,
    )
  )
    throw new Error("Image validation command is unsupported.");
  const sourceManifestBytes = await safeReadRepositoryFileV1(
    repoRoot,
    SOURCE_MANIFEST_PATH,
  );
  const sourceManifest = parseSourceFilesManifestV1(sourceManifestBytes);
  const bootstrapBytes = await safeReadRepositoryFileV1(
    repoRoot,
    ENVIRONMENT_BOOTSTRAP_PATH,
    { sourcePath: false },
  );
  const bootstrap = parseEnvironmentBootstrapV1(bootstrapBytes);
  const sourcePaths = [SOURCE_MANIFEST_PATH, ...sourceManifest.files].sort(
    compareCanonicalPathV1,
  );
  const sourceEntries = [];
  const sourceBytes = new Map();
  for (const relativePath of sourcePaths) {
    if (relativePath !== SOURCE_MANIFEST_PATH)
      validateSourcePathV1(relativePath);
    const bytes =
      relativePath === SOURCE_MANIFEST_PATH
        ? sourceManifestBytes
        : await safeReadRepositoryFileV1(repoRoot, relativePath);
    sourceBytes.set(relativePath, bytes);
    sourceEntries.push({
      path: relativePath,
      byteLength: bytes.byteLength,
      sha256: sha256HexV1(bytes),
    });
  }
  const sourceIdentity = {
    version: 1,
    files: sourceEntries,
    repositorySourceIdentitySha256: sourceIdentityHashV1(sourceEntries),
  };
  const sourceIdentityBytes = canonicalJsonBytesV1(sourceIdentity);
  const allBytes = new Map(sourceBytes);
  allBytes.set(ENVIRONMENT_BOOTSTRAP_PATH, bootstrapBytes);
  allBytes.set(SOURCE_IDENTITY_PATH, sourceIdentityBytes);
  const contextEntries = [...allBytes.entries()]
    .map(([relativePath, bytes]) => ({
      path: relativePath,
      byteLength: bytes.byteLength,
      sha256: sha256HexV1(bytes),
    }))
    .sort((a, b) => compareCanonicalPathV1(a.path, b.path));
  const manifestBase = {
    version: 1,
    command,
    repositorySourceIdentitySha256:
      sourceIdentity.repositorySourceIdentitySha256,
    environmentBootstrapSha256: bootstrap.sha256,
    files: contextEntries,
    profile: null,
  };
  const manifest = {
    ...manifestBase,
    buildContextSha256: buildContextHashV1(manifestBase),
  };
  const contextRoot = path.join(runRoot, "context");
  await mkdir(contextRoot, { recursive: false, mode: 0o755 });
  for (const [relativePath, bytes] of allBytes)
    await writeExclusiveFile(contextRoot, relativePath, bytes);
  await writeExclusiveFile(
    contextRoot,
    BUILD_CONTEXT_PATH,
    canonicalJsonBytesV1(manifest),
  );

  const contextFileSet = [
    BUILD_CONTEXT_PATH,
    ...contextEntries.map((entry) => entry.path),
  ].sort(compareCanonicalPathV1);
  const contextDirectorySet = deriveContextDirectorySetV1(contextFileSet);
  await verifyContextExactSetsV1(
    contextRoot,
    contextFileSet,
    contextDirectorySet,
  );
  await verifyContextFileIdentitiesV1(contextRoot, contextEntries);
  return Object.freeze({
    contextRoot,
    contextFileSet,
    contextDirectorySet,
    sourceIdentity,
    manifest,
    bootstrap,
  });
}

import { lstat, mkdir, readFile, realpath, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SENTINELS = Object.freeze([
  "pnpm-workspace.yaml",
  "package.json",
  "AGENTS.md",
  "docs/index.md",
]);

function normalizedForComparison(value) {
  const resolved = path.resolve(value);
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}

export function isContainedPathV1(parent, child) {
  const normalizedParent = normalizedForComparison(parent);
  const normalizedChild = normalizedForComparison(child);
  return (
    normalizedChild === normalizedParent ||
    normalizedChild.startsWith(`${normalizedParent}${path.sep}`)
  );
}

async function assertPlainRegularFile(filePath) {
  const info = await lstat(filePath);
  if (!info.isFile() || info.isSymbolicLink() || info.nlink !== 1) {
    throw new Error("Expected a non-redirected, single-link regular file.");
  }
  const resolved = await realpath(filePath);
  if (normalizedForComparison(resolved) !== normalizedForComparison(filePath)) {
    throw new Error("Regular-file realpath differs from its canonical path.");
  }
  return info;
}

async function isRepositoryRoot(candidate) {
  try {
    for (const sentinel of SENTINELS) {
      await assertPlainRegularFile(
        path.join(candidate, ...sentinel.split("/")),
      );
    }
    return true;
  } catch {
    return false;
  }
}

export async function discoverRepositoryRootV1(moduleUrl = import.meta.url) {
  let candidate = path.dirname(fileURLToPath(moduleUrl));
  for (;;) {
    if (await isRepositoryRoot(candidate)) return realpath(candidate);
    const parent = path.dirname(candidate);
    if (parent === candidate)
      throw new Error("Canonical repository root was not found.");
    candidate = parent;
  }
}

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/iu;
const FORBIDDEN_COMPONENTS = new Set([
  ".git",
  "node_modules",
  ".next",
  "dist",
  "coverage",
  ".turbo",
  ".artifacts",
]);
const FORBIDDEN_SECRET_BASENAME =
  /(?:^|\.)(?:npmrc|netrc)$|\.(?:pem|key|p12|pfx|jks|keystore)$/iu;
const PRIVATE_KEY_BASENAME =
  /^(?:id_(?:rsa|dsa|ecdsa|ed25519)|service[-_.]?account|credentials?)(?:\.|$)/iu;

export function validateSourcePathV1(relativePath) {
  if (
    typeof relativePath !== "string" ||
    relativePath.length === 0 ||
    relativePath.includes("\\")
  ) {
    throw new Error("Source path must be a nonempty POSIX path.");
  }
  if (
    relativePath.startsWith("/") ||
    relativePath.endsWith("/") ||
    Buffer.byteLength(relativePath, "utf8") > 512
  ) {
    throw new Error("Source path is outside the accepted grammar.");
  }
  const parts = relativePath.split("/");
  for (const part of parts) {
    const normalizedPart = part.toLowerCase();
    if (!part || part === "." || part === ".." || WINDOWS_RESERVED.test(part)) {
      throw new Error("Source path contains an unsafe segment.");
    }
    if (FORBIDDEN_COMPONENTS.has(normalizedPart))
      throw new Error("Source path contains a forbidden directory.");
    if (
      normalizedPart === ".env" ||
      normalizedPart.startsWith(".env.") ||
      normalizedPart === ".git-credentials" ||
      FORBIDDEN_SECRET_BASENAME.test(part) ||
      PRIVATE_KEY_BASENAME.test(part)
    ) {
      throw new Error("Source path names a denied secret file.");
    }
  }
  const allowedRootFile = new Set([
    "package.json",
    "pnpm-lock.yaml",
    "pnpm-workspace.yaml",
    "tsconfig.base.json",
    "turbo.json",
  ]);
  const allowedPrefix = [
    "apps/web/",
    "packages/template-schema/",
    "packages/template-engine/",
    "packages/scene-renderer/",
    "packages/browser-live-preview/",
    "scripts/image-validation/",
  ];
  if (
    !allowedRootFile.has(relativePath) &&
    !allowedPrefix.some((prefix) => relativePath.startsWith(prefix))
  ) {
    throw new Error("Source path is outside the Phase 5 allowlist roots.");
  }
  return relativePath;
}

async function assertSafeParents(repoRoot, relativePath) {
  const parts = relativePath.split("/");
  let cursor = repoRoot;
  for (const part of parts.slice(0, -1)) {
    cursor = path.join(cursor, part);
    const info = await lstat(cursor);
    if (!info.isDirectory() || info.isSymbolicLink())
      throw new Error("Source parent is redirected.");
    const resolved = await realpath(cursor);
    if (
      !isContainedPathV1(repoRoot, resolved) ||
      normalizedForComparison(resolved) !== normalizedForComparison(cursor)
    ) {
      throw new Error("Source parent escaped the repository root.");
    }
  }
}

export async function safeReadRepositoryFileV1(
  repoRoot,
  relativePath,
  options = {},
) {
  if (options.sourcePath !== false) validateSourcePathV1(relativePath);
  await assertSafeParents(repoRoot, relativePath);
  const absolute = path.join(repoRoot, ...relativePath.split("/"));
  if (!isContainedPathV1(repoRoot, absolute))
    throw new Error("Repository path escaped containment.");
  await assertPlainRegularFile(absolute);
  return readFile(absolute);
}

export async function createOwnedRunRootV1(basePath, runId) {
  if (!/^[a-f0-9]{32}$/u.test(runId)) throw new Error("Run ID is invalid.");
  await mkdir(basePath, { recursive: true, mode: 0o700 });
  const canonicalBase = await realpath(basePath);
  const baseInfo = await lstat(canonicalBase);
  if (!baseInfo.isDirectory() || baseInfo.isSymbolicLink())
    throw new Error("Run base is unsafe.");
  const runRoot = path.join(canonicalBase, runId);
  if (!isContainedPathV1(canonicalBase, runRoot))
    throw new Error("Run root escaped containment.");
  await mkdir(runRoot, { recursive: false, mode: 0o700 });
  const info = await lstat(runRoot);
  const resolved = await realpath(runRoot);
  if (
    !info.isDirectory() ||
    info.isSymbolicLink() ||
    normalizedForComparison(resolved) !== normalizedForComparison(runRoot)
  ) {
    throw new Error("Created run root is unsafe.");
  }
  return Object.freeze({ basePath: canonicalBase, runRoot: resolved, runId });
}

export async function removeOwnedRunRootV1(ownership) {
  const base = await realpath(ownership.basePath);
  if (
    normalizedForComparison(base) !==
    normalizedForComparison(ownership.basePath)
  )
    throw new Error("Run base identity changed.");
  if (
    path.basename(ownership.runRoot) !== ownership.runId ||
    !isContainedPathV1(base, ownership.runRoot)
  ) {
    throw new Error("Run-root ownership proof failed.");
  }
  const info = await lstat(ownership.runRoot);
  const resolved = await realpath(ownership.runRoot);
  if (
    !info.isDirectory() ||
    info.isSymbolicLink() ||
    normalizedForComparison(resolved) !==
      normalizedForComparison(ownership.runRoot)
  ) {
    throw new Error("Run-root cleanup target is unsafe.");
  }
  await rm(ownership.runRoot, { recursive: true, force: false });
  try {
    await stat(ownership.runRoot);
    throw new Error("Run root still exists after cleanup.");
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}

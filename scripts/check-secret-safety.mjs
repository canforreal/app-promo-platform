import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, extname, resolve } from "node:path";

const repositoryRoot = resolve(import.meta.dirname, "..");

function git(arguments_) {
  return execFileSync("git", arguments_, {
    cwd: repositoryRoot,
    encoding: "utf8",
  });
}

function isIgnored(path) {
  return (
    spawnSync("git", ["check-ignore", "--no-index", "--quiet", path], {
      cwd: repositoryRoot,
    }).status === 0
  );
}

const expectedIgnoredPaths = [
  ".env",
  ".env.local",
  ".pgpass",
  "pgpass.conf",
  "backups/example.dump",
  "render-temp/frame.png",
  "var/storage/probe.bin",
  "var/tmp/probe.tmp",
];

const findings = [];
for (const path of expectedIgnoredPaths) {
  if (!isIgnored(path)) {
    findings.push(`required sensitive/runtime path is not ignored: ${path}`);
  }
}
if (isIgnored(".env.example")) {
  findings.push(".env.example must remain trackable");
}
if (isIgnored("packages/database/migrations/0001_queue_foundation.sql")) {
  findings.push("database migrations must remain trackable");
}

const files = git([
  "ls-files",
  "--cached",
  "--others",
  "--exclude-standard",
  "-z",
])
  .split("\0")
  .filter(Boolean);

for (const file of files) {
  const normalized = file.replaceAll("\\", "/");
  const name = basename(normalized);
  if (/(^|\/)\.env(?:\.|$)/.test(normalized) && name !== ".env.example") {
    findings.push(`environment file must not be tracked: ${normalized}`);
  }
}

const secretPatterns = [
  ["private key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/g],
  ["GitHub token", /\bgh[oprsu]_[A-Za-z0-9_]{36,}\b/g],
  ["Slack token", /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/g],
  ["Stripe live key", /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b/g],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/g],
];

const textExtensions = new Set([
  "",
  ".css",
  ".example",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".sql",
  ".ts",
  ".tsx",
  ".txt",
  ".yaml",
  ".yml",
]);

function isPlaceholder(value) {
  const normalized = value
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .toLowerCase();
  return (
    normalized.length === 0 ||
    normalized.includes("${") ||
    [
      "changeme",
      "ci",
      "dummy",
      "example",
      "local",
      "not-a-secret",
      "password",
      "placeholder",
      "test",
    ].some((marker) => normalized.includes(marker))
  );
}

for (const file of files) {
  if (!textExtensions.has(extname(file).toLowerCase())) {
    continue;
  }
  const absolutePath = resolve(repositoryRoot, file);
  if (statSync(absolutePath).size > 2_000_000) {
    continue;
  }
  const contents = readFileSync(absolutePath, "utf8");
  if (contents.includes("\0")) {
    continue;
  }

  for (const [label, pattern] of secretPatterns) {
    pattern.lastIndex = 0;
    if (pattern.test(contents)) {
      findings.push(`${label} pattern found in ${file}`);
    }
  }

  const databaseUrls = contents.matchAll(
    /postgres(?:ql)?:\/\/[^:\s/]+:([^@\s/]+)@/g,
  );
  for (const match of databaseUrls) {
    if (!isPlaceholder(match[1] ?? "")) {
      findings.push(
        `database URL contains a non-placeholder password in ${file}`,
      );
    }
  }

  if ([".example", ".json", ".yaml", ".yml"].includes(extname(file))) {
    const assignments = contents.matchAll(
      /^\s*([A-Z][A-Z0-9_]*(?:PASSWORD|SECRET|TOKEN|API_KEY|PRIVATE_KEY)[A-Z0-9_]*)\s*[:=]\s*(.+?)\s*$/gm,
    );
    for (const match of assignments) {
      if (!isPlaceholder(match[2] ?? "")) {
        findings.push(`non-placeholder ${match[1]} value found in ${file}`);
      }
    }
  }

  if (
    file.replaceAll("\\", "/").startsWith("apps/web/") &&
    !/\.(?:test|spec)\.[cm]?[jt]sx?$/.test(file)
  ) {
    for (const serverOnlyName of [
      "DATABASE_URL",
      "STORAGE_ROOT",
      "TEMP_STORAGE_ROOT",
      "POSTGRES_PASSWORD",
    ]) {
      if (contents.includes(serverOnlyName)) {
        findings.push(
          `server-only environment name ${serverOnlyName} found in browser workspace file ${file}`,
        );
      }
    }
  }
}

const browserStaticRoot = resolve(repositoryRoot, "apps/web/.next/static");
if (existsSync(browserStaticRoot)) {
  const pendingDirectories = [browserStaticRoot];
  while (pendingDirectories.length > 0) {
    const directory = pendingDirectories.pop();
    if (!directory) {
      continue;
    }
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) {
        pendingDirectories.push(path);
        continue;
      }
      if (!entry.isFile() || ![".js", ".json"].includes(extname(path))) {
        continue;
      }
      const contents = readFileSync(path, "utf8");
      for (const serverOnlyName of [
        "DATABASE_URL",
        "STORAGE_ROOT",
        "TEMP_STORAGE_ROOT",
        "POSTGRES_PASSWORD",
      ]) {
        if (contents.includes(serverOnlyName)) {
          findings.push(
            `server-only environment name ${serverOnlyName} found in browser build artifact ${path}`,
          );
        }
      }
    }
  }
}

if (findings.length > 0) {
  console.error("Secret-safety check failed:");
  for (const finding of findings) {
    console.error(`- ${finding}`);
  }
  process.exitCode = 1;
} else {
  console.log(
    `Secret-safety check passed for ${files.length} repository files and available browser artifacts.`,
  );
}

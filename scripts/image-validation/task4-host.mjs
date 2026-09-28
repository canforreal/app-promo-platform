import {
  lstat,
  mkdir,
  readdir,
  readFile,
  realpath,
  rename,
  rm,
  rmdir,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

import {
  canonicalJsonBytesV1,
  compareCanonicalPathV1,
  ImageValidationFailureV1,
  sha256HexV1,
} from "./contracts.mjs";
import {
  assertPngBytesV1,
  goldenManifestBytesV1,
  parseDiagnosticV1,
  parseGoldenManifestV1,
  parseInspectResultV3,
  parseUpdateTransferV1,
} from "./task4-contracts.mjs";

const hostFailure = (
  code = "filesystem_write_failure",
  stage = "host_writeback",
  message = "Task 4 host write-back failed safely.",
) => new ImageValidationFailureV1(code, stage, message);
const native = (root, relative) => path.join(root, ...relative.split("/"));
const relativeToRepository = (repoRoot, target) =>
  path.relative(repoRoot, target).split(path.sep).join("/");

async function step(hooks, name, detail = null) {
  if (typeof hooks?.onStep === "function") await hooks.onStep(name, detail);
}

async function exists(target) {
  try {
    return await lstat(target);
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

async function assertDirectory(target) {
  const info = await lstat(target);
  if (
    !info.isDirectory() ||
    info.isSymbolicLink() ||
    (await realpath(target)) !== path.resolve(target)
  )
    throw hostFailure("filesystem_path_failure");
}

async function assertRegularFile(target) {
  const info = await lstat(target);
  if (
    !info.isFile() ||
    info.isSymbolicLink() ||
    (await realpath(target)) !== path.resolve(target)
  )
    throw hostFailure("filesystem_path_failure");
}

async function enumerate(root, current = "") {
  const result = [];
  for (const entry of await readdir(current ? native(root, current) : root, {
    withFileTypes: true,
  })) {
    const relative = current ? `${current}/${entry.name}` : entry.name;
    const info = await lstat(native(root, relative));
    if (info.isSymbolicLink()) throw hostFailure("filesystem_path_failure");
    if (info.isDirectory()) result.push(...(await enumerate(root, relative)));
    else if (info.isFile()) result.push(relative);
    else throw hostFailure("filesystem_path_failure");
  }
  return result.sort(compareCanonicalPathV1);
}

async function verifyExchangeV1(
  exchangeRoot,
  command,
  bindings,
  canonicalTuples,
) {
  await assertDirectory(exchangeRoot);
  const top = (await readdir(exchangeRoot)).sort(compareCanonicalPathV1);
  if (
    JSON.stringify(top) !==
    JSON.stringify(["payload", "result.json", "result.sha256"])
  )
    throw hostFailure();
  await assertDirectory(path.join(exchangeRoot, "payload"));
  const resultBytes = await readFile(path.join(exchangeRoot, "result.json"));
  const hash = await readFile(path.join(exchangeRoot, "result.sha256"), "utf8");
  if (hash !== `${sha256HexV1(resultBytes)}\n`) throw hostFailure();
  const value = JSON.parse(resultBytes);
  if (!canonicalJsonBytesV1(value).equals(resultBytes)) throw hostFailure();
  const parsed =
    command === "update"
      ? parseUpdateTransferV1(value, bindings)
      : parseInspectResultV3(value, bindings, canonicalTuples);
  const observed = await enumerate(path.join(exchangeRoot, "payload"));
  if (
    JSON.stringify(observed) !==
    JSON.stringify(parsed.files.map((file) => file.relativePath))
  )
    throw hostFailure();
  const payload = new Map();
  for (const file of parsed.files) {
    const bytes = await readFile(
      native(path.join(exchangeRoot, "payload"), file.relativePath),
    );
    if (
      bytes.byteLength !== file.byteLength ||
      sha256HexV1(bytes) !== file.sha256
    )
      throw hostFailure();
    payload.set(file.relativePath, bytes);
  }
  return { result: parsed, payload };
}

async function ensureDirectoryChainV1({ repoRoot, relative, journal, hooks }) {
  let cursor = repoRoot;
  let current = "";
  for (const part of relative.split("/")) {
    current = current ? `${current}/${part}` : part;
    cursor = path.join(cursor, part);
    const info = await exists(cursor);
    if (info === null) {
      await step(hooks, "before-directory-create", current);
      await mkdir(cursor, { mode: 0o755 });
      await assertDirectory(cursor);
      journal.createdDirectories.push(current);
      await step(hooks, "after-directory-create", current);
    } else if (!info.isDirectory() || info.isSymbolicLink()) {
      throw hostFailure("filesystem_path_failure");
    }
  }
  return cursor;
}

function removeRegistered(journal, relative) {
  const index = journal.createdTemporaryFiles.indexOf(relative);
  if (index >= 0) journal.createdTemporaryFiles.splice(index, 1);
}

async function atomicTransactionWriteV1({
  repoRoot,
  target,
  bytes,
  runId,
  journal,
  hooks,
  phase,
}) {
  const temp = `${target}.tmp-${runId}`;
  const tempRelative = relativeToRepository(repoRoot, temp);
  if (await exists(temp)) throw hostFailure();
  journal.createdTemporaryFiles.push(tempRelative);
  await step(hooks, `before-${phase}-temp-write`, tempRelative);
  if (typeof hooks?.writeTemporaryFile === "function")
    await hooks.writeTemporaryFile({ phase, target: temp, bytes });
  else await writeFile(temp, bytes, { flag: "wx" });
  await step(hooks, `after-${phase}-temp-write`, tempRelative);
  await step(
    hooks,
    `before-${phase}-rename`,
    relativeToRepository(repoRoot, target),
  );
  await rename(temp, target);
  removeRegistered(journal, tempRelative);
  await step(
    hooks,
    `after-${phase}-rename`,
    relativeToRepository(repoRoot, target),
  );
}

async function atomicWriteV1(target, bytes, runId) {
  const temp = `${target}.tmp-${runId}`;
  if (await exists(temp)) throw hostFailure();
  await writeFile(temp, bytes, { flag: "wx" });
  try {
    await rename(temp, target);
  } catch (error) {
    try {
      await rm(temp, { force: true });
    } catch {
      // The owning inspect transaction handles any remaining stage directory.
    }
    throw error;
  }
}

function goldenMissing() {
  return hostFailure(
    "golden_missing",
    "profile_bootstrap",
    "A referenced committed golden PNG is missing.",
  );
}

function goldenInvalid(stage = "decode") {
  return hostFailure(
    "golden_manifest_failure",
    stage,
    "The existing committed golden set is invalid.",
  );
}

async function readExistingGoldenSetV1({ repoRoot, profile, fixtures }) {
  const rootRelative = "test/image-output-validation/goldens";
  const profileRelative = `${rootRelative}/${profile.profileId}`;
  const root = native(repoRoot, rootRelative);
  const profileRoot = native(repoRoot, profileRelative);
  const rootInfo = await exists(root);
  if (rootInfo === null)
    return {
      rootInfo: null,
      profileInfo: null,
      manifest: null,
      files: [],
      bytes: new Map(),
    };
  await assertDirectory(root);
  const siblings = (await readdir(root)).sort(compareCanonicalPathV1);
  if (siblings.some((item) => item !== profile.profileId))
    throw goldenInvalid("profile_bootstrap");
  const profileInfo = await exists(profileRoot);
  if (profileInfo === null)
    return {
      rootInfo,
      profileInfo: null,
      manifest: null,
      files: [],
      bytes: new Map(),
    };
  await assertDirectory(profileRoot);
  const manifestPath = path.join(profileRoot, "manifest.json");
  if ((await exists(manifestPath)) === null) throw goldenMissing();
  await assertRegularFile(manifestPath);
  let manifestBytes;
  try {
    manifestBytes = await readFile(manifestPath);
  } catch {
    throw hostFailure(
      "filesystem_read_failure",
      "filesystem",
      "The committed golden manifest could not be read safely.",
    );
  }
  let manifest;
  try {
    manifest = parseGoldenManifestV1(JSON.parse(manifestBytes), {
      profile,
      fixtures,
    });
  } catch {
    throw goldenInvalid();
  }
  if (!goldenManifestBytesV1(manifest).equals(manifestBytes))
    throw goldenInvalid();
  const bytes = new Map([["manifest.json", manifestBytes]]);
  for (const entry of manifest.entries) {
    const target = path.join(profileRoot, entry.fileName);
    if ((await exists(target)) === null) throw goldenMissing();
    await assertRegularFile(target);
    let png;
    try {
      png = await readFile(target);
    } catch {
      throw hostFailure(
        "filesystem_read_failure",
        "filesystem",
        "A committed golden PNG could not be read safely.",
      );
    }
    try {
      assertPngBytesV1(png);
    } catch {
      throw goldenInvalid();
    }
    if (sha256HexV1(png) !== entry.sha256) throw goldenInvalid();
    bytes.set(entry.fileName, png);
  }
  const profileEntries = await readdir(profileRoot, { withFileTypes: true });
  if (profileEntries.some((entry) => entry.isSymbolicLink()))
    throw hostFailure("filesystem_path_failure");
  if (profileEntries.some((entry) => !entry.isFile()))
    throw goldenInvalid("profile_bootstrap");
  const files = profileEntries
    .map((entry) => entry.name)
    .sort(compareCanonicalPathV1);
  const owned = [
    "manifest.json",
    ...manifest.entries.map((entry) => entry.fileName),
  ].sort(compareCanonicalPathV1);
  if (JSON.stringify(files) !== JSON.stringify(owned))
    throw goldenInvalid("profile_bootstrap");
  return { rootInfo, profileInfo, manifest, files, bytes };
}

async function persistOriginalsV1({ runRoot, oldSet, hooks }) {
  const rollbackRoot = path.join(runRoot, "task4-update-rollback");
  if (await exists(rollbackRoot)) throw hostFailure();
  await mkdir(rollbackRoot, { mode: 0o700 });
  await assertDirectory(rollbackRoot);
  const originalsRoot = path.join(rollbackRoot, "originals");
  await mkdir(originalsRoot, { mode: 0o700 });
  await assertDirectory(originalsRoot);
  const records = new Map();
  for (const [index, relativePath] of oldSet.files.entries()) {
    const original = oldSet.bytes.get(relativePath);
    const backupRelativePath = `originals/${String(index).padStart(4, "0")}.bin`;
    const backupPath = native(rollbackRoot, backupRelativePath);
    await step(hooks, "before-original-backup", relativePath);
    await writeFile(backupPath, original, { flag: "wx", mode: 0o600 });
    const verified = await readFile(backupPath);
    const sha256 = sha256HexV1(original);
    if (
      verified.byteLength !== original.byteLength ||
      sha256HexV1(verified) !== sha256
    )
      throw hostFailure();
    records.set(relativePath, {
      relativePath,
      backupRelativePath,
      byteLength: original.byteLength,
      sha256,
    });
    await step(hooks, "after-original-backup", relativePath);
  }
  return { rollbackRoot, records };
}

async function restoreFromBackupV1({ record, profileRoot, rollbackRoot }) {
  const bytes = await readFile(native(rollbackRoot, record.backupRelativePath));
  if (
    bytes.byteLength !== record.byteLength ||
    sha256HexV1(bytes) !== record.sha256
  )
    throw hostFailure();
  await writeFile(path.join(profileRoot, record.relativePath), bytes);
}

function attachRollbackSecondary(primary) {
  Object.defineProperty(primary, "secondaryFailures", {
    configurable: true,
    value: Object.freeze([
      Object.freeze({
        code: "filesystem_write_failure",
        stage: "host_writeback",
        message: "Golden rollback failed safely.",
      }),
    ]),
  });
}

async function rollbackGoldensV1({
  repoRoot,
  profileRoot,
  journal,
  backups,
  touchedTargets,
  hooks,
}) {
  const failures = [];
  const attempt = async (operation) => {
    try {
      await operation();
    } catch (error) {
      failures.push(error);
    }
  };
  for (const relative of [...journal.createdTemporaryFiles].reverse()) {
    await attempt(async () => {
      await step(hooks, "before-rollback-temp-remove", relative);
      await rm(native(repoRoot, relative), { force: true });
      removeRegistered(journal, relative);
    });
  }
  for (const relative of [...touchedTargets].sort(compareCanonicalPathV1)) {
    const record = backups.records.get(relative);
    await attempt(async () => {
      await step(hooks, "before-rollback-target", relative);
      if (record)
        await restoreFromBackupV1({
          record,
          profileRoot,
          rollbackRoot: backups.rollbackRoot,
        });
      else await rm(path.join(profileRoot, relative), { force: true });
    });
  }
  for (const relative of [...journal.createdTemporaryFiles].reverse()) {
    await attempt(async () => {
      await rm(native(repoRoot, relative), { force: true });
      removeRegistered(journal, relative);
    });
  }
  for (const relative of [...journal.createdDirectories].sort(
    (a, b) => b.split("/").length - a.split("/").length,
  )) {
    await attempt(async () => {
      await step(hooks, "before-rollback-directory-remove", relative);
      await assertDirectory(native(repoRoot, relative));
      await rmdir(native(repoRoot, relative));
    });
  }
  return failures;
}

async function writeGoldensV1({
  repoRoot,
  runRoot,
  runId,
  catalog,
  payload,
  result,
  testHooks,
}) {
  if (typeof runRoot !== "string" || !path.isAbsolute(runRoot))
    throw hostFailure();
  const profile = catalog.selected;
  const prefix = `goldens/${profile.profileId}/`;
  const manifestRelative = `${prefix}manifest.json`;
  const manifestBytes = payload.get(manifestRelative);
  if (!manifestBytes) throw hostFailure();
  const manifest = parseGoldenManifestV1(JSON.parse(manifestBytes), {
    profile,
    fixtures: catalog.fixtures,
  });
  if (!goldenManifestBytesV1(manifest).equals(manifestBytes))
    throw hostFailure();
  const expected = [
    manifestRelative,
    ...manifest.entries.map((entry) => `${prefix}${entry.fileName}`),
  ].sort(compareCanonicalPathV1);
  if (
    JSON.stringify(expected) !==
    JSON.stringify(result.files.map((file) => file.relativePath))
  )
    throw hostFailure();
  for (const entry of manifest.entries) {
    const bytes = payload.get(`${prefix}${entry.fileName}`);
    assertPngBytesV1(bytes);
    if (sha256HexV1(bytes) !== entry.sha256) throw hostFailure();
  }

  const oldSet = await readExistingGoldenSetV1({
    repoRoot,
    profile,
    fixtures: catalog.fixtures,
  });
  const backups = await persistOriginalsV1({
    runRoot,
    oldSet,
    hooks: testHooks,
  });
  const journal = {
    goldenRootExisted: oldSet.rootInfo !== null,
    profileDirectoryExisted: oldSet.profileInfo !== null,
    createdDirectories: [],
    createdTemporaryFiles: [],
  };
  const profileRootRelative = `test/image-output-validation/goldens/${profile.profileId}`;
  const profileRoot = native(repoRoot, profileRootRelative);
  const newFiles = manifest.entries.map((entry) => entry.fileName);
  const touchedTargets = new Set();
  let created = 0;
  let replaced = 0;
  let unchanged = 0;
  let manifestChanged = false;
  try {
    await ensureDirectoryChainV1({
      repoRoot,
      relative: profileRootRelative,
      journal,
      hooks: testHooks,
    });
    for (const file of newFiles) {
      const bytes = payload.get(`${prefix}${file}`);
      const prior = oldSet.bytes.get(file);
      if (!prior) created++;
      else if (prior.equals(bytes)) unchanged++;
      else replaced++;
      if (!prior || !prior.equals(bytes)) {
        touchedTargets.add(file);
        await atomicTransactionWriteV1({
          repoRoot,
          target: path.join(profileRoot, file),
          bytes,
          runId,
          journal,
          hooks: testHooks,
          phase: "png",
        });
      }
    }
    const oldManifestBytes = oldSet.bytes.get("manifest.json");
    manifestChanged =
      !oldManifestBytes || !oldManifestBytes.equals(manifestBytes);
    if (manifestChanged) {
      touchedTargets.add("manifest.json");
      await atomicTransactionWriteV1({
        repoRoot,
        target: path.join(profileRoot, "manifest.json"),
        bytes: manifestBytes,
        runId,
        journal,
        hooks: testHooks,
        phase: "manifest",
      });
    }
    const obsolete = oldSet.manifest
      ? oldSet.manifest.entries
          .map((entry) => entry.fileName)
          .filter((file) => !newFiles.includes(file))
      : [];
    await step(testHooks, "before-obsolete-cleanup", obsolete);
    for (const file of obsolete) {
      touchedTargets.add(file);
      await step(testHooks, "before-obsolete-delete", file);
      await rm(path.join(profileRoot, file));
    }
    return {
      schemaVersion: 1,
      command: "update",
      profileId: profile.profileId,
      entryCount: newFiles.length,
      createdCount: created,
      replacedCount: replaced,
      unchangedByteCount: unchanged,
      removedObsoleteCount: obsolete.length,
      manifestChanged,
    };
  } catch (error) {
    const primary =
      error instanceof ImageValidationFailureV1 ? error : hostFailure();
    const rollbackFailures = await rollbackGoldensV1({
      repoRoot,
      profileRoot,
      journal,
      backups,
      touchedTargets,
      hooks: testHooks,
    });
    if (rollbackFailures.length > 0) attachRollbackSecondary(primary);
    throw primary;
  }
}

async function ensureDirectoryChain(root, relative) {
  let cursor = root;
  for (const part of relative.split("/")) {
    cursor = path.join(cursor, part);
    const info = await exists(cursor);
    if (info === null) await mkdir(cursor, { mode: 0o755 });
    else if (!info.isDirectory() || info.isSymbolicLink())
      throw hostFailure("filesystem_path_failure");
  }
  return cursor;
}

async function writeInspectV1({ repoRoot, runId, catalog, payload, result }) {
  const profile = catalog.selected;
  const prefix = `artifacts/${profile.profileId}/`;
  const expected = [];
  const mismatchKeys = new Set(
    result.outcome.mismatches.map(
      (item) => `${item.fixtureId}\0${item.timeMs}`,
    ),
  );
  for (const tuple of catalog.tuples) {
    const stem = `${tuple.fixtureId}--t${tuple.timeMs}`;
    const base = `${prefix}${stem}`;
    const diagnosticBytes = payload.get(`${base}.json`);
    if (!diagnosticBytes) throw hostFailure();
    const diagnostic = parseDiagnosticV1(JSON.parse(diagnosticBytes));
    if (
      diagnostic.profileId !== profile.profileId ||
      diagnostic.profileFingerprintSha256 !==
        profile.profileFingerprintSha256 ||
      diagnostic.fixtureId !== tuple.fixtureId ||
      diagnostic.timeMs !== tuple.timeMs ||
      diagnostic.width !== tuple.width ||
      diagnostic.height !== tuple.height
    )
      throw hostFailure();
    const mismatch = mismatchKeys.has(`${tuple.fixtureId}\0${tuple.timeMs}`);
    if (mismatch !== (diagnostic.outcome === "pixel_mismatch"))
      throw hostFailure();
    const actual = payload.get(`${base}.actual.png`);
    const expectedPng = payload.get(`${base}.expected.png`);
    assertPngBytesV1(actual);
    assertPngBytesV1(expectedPng);
    if (
      sha256HexV1(actual) !== diagnostic.actualSha256 ||
      sha256HexV1(expectedPng) !== diagnostic.expectedSha256
    )
      throw hostFailure();
    expected.push(`${base}.actual.png`, `${base}.expected.png`);
    if (mismatch) {
      const diff = `${base}.diff.png`;
      const bytes = payload.get(diff);
      assertPngBytesV1(bytes);
      if (sha256HexV1(bytes) !== diagnostic.diffSha256) throw hostFailure();
      expected.push(diff);
    }
    expected.push(`${base}.json`);
  }
  expected.sort(compareCanonicalPathV1);
  if (
    JSON.stringify(expected) !==
    JSON.stringify(result.files.map((file) => file.relativePath))
  )
    throw hostFailure();
  const root = path.join(repoRoot, ".artifacts/image-output-validation");
  await ensureDirectoryChain(repoRoot, ".artifacts/image-output-validation");
  const destination = path.join(root, profile.profileId);
  const stage = path.join(root, `.inspect-stage-${runId}`);
  const backup = path.join(root, `.inspect-backup-${runId}`);
  if ((await exists(stage)) || (await exists(backup))) throw hostFailure();
  const old = await exists(destination);
  if (old) {
    await assertDirectory(destination);
    const allowed = new Set(
      catalog.tuples.flatMap((tuple) => {
        const stem = `${tuple.fixtureId}--t${tuple.timeMs}`;
        return [
          `${stem}.actual.png`,
          `${stem}.expected.png`,
          `${stem}.diff.png`,
          `${stem}.json`,
        ];
      }),
    );
    for (const file of await enumerate(destination))
      if (!allowed.has(file)) throw hostFailure();
  }
  await mkdir(stage, { mode: 0o755 });
  try {
    for (const file of result.files) {
      const relative = file.relativePath.slice(prefix.length);
      await atomicWriteV1(
        path.join(stage, relative),
        payload.get(file.relativePath),
        runId,
      );
    }
    if (old) await rename(destination, backup);
    await rename(stage, destination);
    if (old) await rm(backup, { recursive: true });
  } catch (error) {
    const primary =
      error instanceof ImageValidationFailureV1 ? error : hostFailure();
    try {
      if (await exists(backup)) {
        if (await exists(destination)) await rename(destination, stage);
        await rename(backup, destination);
      }
      if (await exists(stage)) await rm(stage, { recursive: true });
    } catch {
      attachRollbackSecondary(primary);
    }
    throw primary;
  }
  return {
    schemaVersion: 1,
    command: "inspect",
    profileId: profile.profileId,
    outcome: result.outcome.kind,
    tupleCount: catalog.tuples.length,
    mismatchCount: result.outcome.mismatches.length,
    artifactFileCount: expected.length,
  };
}

export async function processTask4ExchangeV1(args) {
  try {
    const bindings = {
      profileId: args.catalog.selected.profileId,
      profileFingerprintSha256: args.catalog.selected.profileFingerprintSha256,
      resourceManifestSha256: args.catalog.resourceManifestSha256,
      fixtureRegistrySha256: args.catalog.fixtureRegistrySha256,
    };
    const verified = await verifyExchangeV1(
      args.exchangeRoot,
      args.command,
      bindings,
      args.catalog.tuples,
    );
    if (args.command === "update")
      return await writeGoldensV1({ ...args, ...verified });
    try {
      return await writeInspectV1({ ...args, ...verified });
    } catch (writeback) {
      if (verified.result.outcome.kind !== "pixel_mismatch") throw writeback;
      const primary = new ImageValidationFailureV1(
        "pixel_golden_mismatch",
        "pixel_compare",
        "One or more inspected tuples differ from the committed goldens.",
      );
      const secondary = [
        {
          code:
            writeback instanceof ImageValidationFailureV1
              ? writeback.code
              : "filesystem_write_failure",
          stage:
            writeback instanceof ImageValidationFailureV1
              ? writeback.stage
              : "host_writeback",
          message: "Inspect artifact write-back failed safely.",
        },
        ...(Array.isArray(writeback?.secondaryFailures)
          ? writeback.secondaryFailures
          : []),
      ];
      Object.defineProperty(primary, "secondaryFailures", {
        value: Object.freeze(secondary.map((item) => Object.freeze(item))),
      });
      throw primary;
    }
  } catch (error) {
    if (error instanceof ImageValidationFailureV1) throw error;
    throw hostFailure();
  }
}

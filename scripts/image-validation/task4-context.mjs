import { lstat, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  canonicalDataSha256V1,
  parseFixtureRegistryV1,
  parseProfileRegistryV1,
  parseResourceManifestV1,
  verifyRawFileIdentityV1,
} from "./catalog.mjs";
import {
  buildContextHashV1,
  canonicalJsonBytesV1,
  compareCanonicalPathV1,
  sha256HexV1,
  ImageValidationFailureV1,
} from "./contracts.mjs";
import {
  BUILD_CONTEXT_PATH,
  buildSanitizedContextV1,
  deriveContextDirectorySetV1,
  verifyContextExactSetsV1,
} from "./context.mjs";
import { safeReadRepositoryFileV1 } from "./filesystem.mjs";
import {
  assertPngBytesV1,
  canonicalTuplesV1,
  goldenManifestBytesV1,
  parseGoldenManifestV1,
} from "./task4-contracts.mjs";

const PROFILE_PATH = "test/image-output-validation/profiles.json";
const RESOURCE_PATH = "test/image-output-validation/resources/manifest.json";
const FIXTURE_PATH = "test/image-output-validation/fixtures/registry.json";
const native = (root, relative) => path.join(root, ...relative.split("/"));
async function readInput(root, relative) {
  return safeReadRepositoryFileV1(root, relative, { sourcePath: false });
}

export async function readTask4ReferencedGoldenV1(repoRoot, relativePath) {
  try {
    const info = await lstat(native(repoRoot, relativePath));
    if (!info.isFile() || info.isSymbolicLink())
      throw new ImageValidationFailureV1(
        "filesystem_path_failure",
        "filesystem",
        "A referenced committed golden PNG path is unsafe.",
      );
    return await readInput(repoRoot, relativePath);
  } catch (error) {
    if (error?.code === "ENOENT")
      throw new ImageValidationFailureV1(
        "golden_missing",
        "profile_bootstrap",
        "A referenced committed golden PNG is missing.",
      );
    if (error instanceof ImageValidationFailureV1) throw error;
    throw new ImageValidationFailureV1(
      "filesystem_read_failure",
      "filesystem",
      "A committed golden PNG could not be read safely.",
    );
  }
}
async function addFile(root, relative, bytes) {
  const target = native(root, relative);
  await mkdir(path.dirname(target), { recursive: true, mode: 0o755 });
  await writeFile(target, bytes, { flag: "wx", mode: 0o644 });
}

export async function collectTask4InputsV1(repoRoot, command) {
  const resourceBytes = await readInput(repoRoot, RESOURCE_PATH);
  const fixtureBytes = await readInput(repoRoot, FIXTURE_PATH);
  const profileBytes = await readInput(repoRoot, PROFILE_PATH);
  let resources;
  let fixtures;
  try {
    resources = parseResourceManifestV1(JSON.parse(resourceBytes));
  } catch {
    throw new ImageValidationFailureV1(
      "resource_integrity_failure",
      "resource_bootstrap",
      "Resource Manifest V1 is invalid.",
    );
  }
  try {
    fixtures = parseFixtureRegistryV1(JSON.parse(fixtureBytes));
  } catch {
    throw new ImageValidationFailureV1(
      "resource_integrity_failure",
      "fixture_bootstrap",
      "Fixture Registry V1 is invalid.",
    );
  }
  const resourceManifestSha256 = canonicalDataSha256V1(resources);
  const fixtureRegistrySha256 = canonicalDataSha256V1(fixtures);
  let profiles;
  try {
    profiles = parseProfileRegistryV1(
      JSON.parse(profileBytes),
      resourceManifestSha256,
      fixtureRegistrySha256,
    );
  } catch {
    throw new ImageValidationFailureV1(
      "profile_manifest_failure",
      "profile_bootstrap",
      "Profile Registry V1 is invalid.",
    );
  }
  const selected = profiles.profiles[0];
  const inputs = new Map([
    [PROFILE_PATH, profileBytes],
    [RESOURCE_PATH, resourceBytes],
    [FIXTURE_PATH, fixtureBytes],
  ]);
  for (const resource of resources.resources) {
    const file = `test/image-output-validation/resources/${resource.relativePath}`;
    const bytes = await readInput(repoRoot, file);
    try {
      verifyRawFileIdentityV1(resource, bytes);
    } catch {
      throw new ImageValidationFailureV1(
        "resource_integrity_failure",
        "resource_bootstrap",
        "A resource file does not match Resource Manifest V1.",
      );
    }
    inputs.set(file, bytes);
    if (resource.licenseFile !== null) {
      const license = `test/image-output-validation/resources/${resource.licenseFile}`;
      inputs.set(license, await readInput(repoRoot, license));
    }
  }
  for (const fixture of fixtures.fixtures) {
    const templateBytes = await readInput(repoRoot, fixture.templatePath);
    const runtimeBytes = await readInput(repoRoot, fixture.runtimePath);
    if (
      sha256HexV1(templateBytes) !== fixture.templateSha256 ||
      sha256HexV1(runtimeBytes) !== fixture.runtimeSha256
    )
      throw new ImageValidationFailureV1(
        "resource_integrity_failure",
        "fixture_bootstrap",
        "A fixture file does not match Fixture Registry V1.",
      );
    inputs.set(fixture.templatePath, templateBytes);
    inputs.set(fixture.runtimePath, runtimeBytes);
  }
  let goldenManifest = null;
  if (command !== "update") {
    const root = `test/image-output-validation/goldens/${selected.profileId}`;
    const manifestPath = `${root}/manifest.json`;
    let manifestBytes;
    try {
      const goldenRoot = path.join(
        repoRoot,
        "test/image-output-validation/goldens",
      );
      const siblings = (await readdir(goldenRoot)).sort(compareCanonicalPathV1);
      if (JSON.stringify(siblings) !== JSON.stringify([selected.profileId]))
        throw new ImageValidationFailureV1(
          "golden_manifest_failure",
          "profile_bootstrap",
          "The active golden root is not exact.",
        );
      const profileRoot = path.join(goldenRoot, selected.profileId);
      const info = await lstat(profileRoot);
      if (!info.isDirectory() || info.isSymbolicLink())
        throw new ImageValidationFailureV1(
          "filesystem_path_failure",
          "filesystem",
          "The golden profile path is unsafe.",
        );
      manifestBytes = await readInput(repoRoot, manifestPath);
    } catch (error) {
      if (error instanceof ImageValidationFailureV1) throw error;
      if (error?.code === "ENOENT")
        throw new ImageValidationFailureV1(
          "golden_missing",
          "profile_bootstrap",
          "The committed golden set is missing.",
        );
      throw error;
    }
    try {
      goldenManifest = parseGoldenManifestV1(JSON.parse(manifestBytes), {
        profile: selected,
        fixtures,
      });
    } catch {
      throw new ImageValidationFailureV1(
        "golden_manifest_failure",
        "decode",
        "Golden Manifest V1 is invalid.",
      );
    }
    inputs.set(manifestPath, manifestBytes);
    const expectedFiles = [
      "manifest.json",
      ...goldenManifest.entries.map((entry) => entry.fileName),
    ].sort(compareCanonicalPathV1);
    const observedFiles = (
      await readdir(path.join(repoRoot, ...root.split("/")))
    ).sort(compareCanonicalPathV1);
    if (JSON.stringify(observedFiles) !== JSON.stringify(expectedFiles))
      throw new ImageValidationFailureV1(
        "golden_manifest_failure",
        "profile_bootstrap",
        "The committed golden profile contains unexpected entries.",
      );
    for (const entry of goldenManifest.entries) {
      const file = `${root}/${entry.fileName}`;
      const bytes = await readTask4ReferencedGoldenV1(repoRoot, file);
      try {
        assertPngBytesV1(bytes);
      } catch {
        throw new ImageValidationFailureV1(
          "golden_manifest_failure",
          "decode",
          "Golden PNG signature is invalid.",
        );
      }
      if (sha256HexV1(bytes) !== entry.sha256)
        throw new ImageValidationFailureV1(
          "golden_manifest_failure",
          "decode",
          "Golden raw identity mismatch.",
        );
      inputs.set(file, bytes);
    }
  }
  return {
    inputs: new Map(
      [...inputs].sort(([a], [b]) => compareCanonicalPathV1(a, b)),
    ),
    resources,
    fixtures,
    profiles,
    selected,
    resourceManifestSha256,
    fixtureRegistrySha256,
    goldenManifest,
    tuples: canonicalTuplesV1(fixtures),
  };
}

export async function buildTask4ContextV1({ repoRoot, runRoot, command }) {
  const context = await buildSanitizedContextV1({ repoRoot, runRoot, command });
  const catalog = await collectTask4InputsV1(repoRoot, command);
  for (const [relative, bytes] of catalog.inputs)
    await addFile(context.contextRoot, relative, bytes);
  const manifestPath = native(context.contextRoot, BUILD_CONTEXT_PATH);
  const current = JSON.parse(await readFile(manifestPath, "utf8"));
  const added = [...catalog.inputs].map(([file, bytes]) => ({
    path: file,
    byteLength: bytes.byteLength,
    sha256: sha256HexV1(bytes),
  }));
  const base = {
    ...current,
    files: [...current.files, ...added].sort((a, b) =>
      compareCanonicalPathV1(a.path, b.path),
    ),
    profile: {
      profileId: catalog.selected.profileId,
      profileFingerprintSha256: catalog.selected.profileFingerprintSha256,
      resourceManifestSha256: catalog.resourceManifestSha256,
      fixtureRegistrySha256: catalog.fixtureRegistrySha256,
    },
  };
  delete base.buildContextSha256;
  const manifest = { ...base, buildContextSha256: buildContextHashV1(base) };
  await writeFile(manifestPath, canonicalJsonBytesV1(manifest));
  const contextFileSet = [
    ...context.contextFileSet.filter((x) => x !== BUILD_CONTEXT_PATH),
    ...catalog.inputs.keys(),
    BUILD_CONTEXT_PATH,
  ].sort(compareCanonicalPathV1);
  const contextDirectorySet = deriveContextDirectorySetV1(contextFileSet);
  await verifyContextExactSetsV1(
    context.contextRoot,
    contextFileSet,
    contextDirectorySet,
  );
  return { ...context, manifest, contextFileSet, contextDirectorySet, catalog };
}

export async function applyTask4LiveMismatchProjectionV1(context) {
  if (context.manifest.command !== "inspect" || !context.catalog.goldenManifest)
    throw new Error(
      "The Task 4 live mismatch projection requires inspect inputs.",
    );
  const target = context.catalog.goldenManifest.entries.find(
    (entry) => entry.fixtureId === "animated" && entry.timeMs === 500,
  );
  const donor = context.catalog.goldenManifest.entries.find(
    (entry) => entry.fixtureId === "animated" && entry.timeMs === 0,
  );
  if (
    !target ||
    !donor ||
    target.width !== 128 ||
    target.height !== 128 ||
    donor.width !== 128 ||
    donor.height !== 128 ||
    target.sha256 === donor.sha256
  )
    throw new Error("The frozen live mismatch tuple contract is unavailable.");
  const root = `test/image-output-validation/goldens/${context.catalog.selected.profileId}`;
  const targetPath = `${root}/${target.fileName}`;
  const donorPath = `${root}/${donor.fileName}`;
  const manifestPath = `${root}/manifest.json`;
  const donorBytes = await readFile(native(context.contextRoot, donorPath));
  const targetBytes = await readFile(native(context.contextRoot, targetPath));
  if (
    sha256HexV1(donorBytes) !== donor.sha256 ||
    sha256HexV1(targetBytes) !== target.sha256
  )
    throw new Error(
      "The projected live mismatch source identities are invalid.",
    );
  const shadowManifest = {
    ...context.catalog.goldenManifest,
    entries: context.catalog.goldenManifest.entries.map((entry) =>
      entry.fixtureId === "animated" && entry.timeMs === 500
        ? { ...entry, sha256: donor.sha256 }
        : entry,
    ),
  };
  const manifestBytes = goldenManifestBytesV1(shadowManifest);
  await writeFile(native(context.contextRoot, targetPath), donorBytes);
  await writeFile(native(context.contextRoot, manifestPath), manifestBytes);
  const replacements = new Map([
    [targetPath, donorBytes],
    [manifestPath, manifestBytes],
  ]);
  const base = {
    ...context.manifest,
    files: context.manifest.files.map((entry) => {
      const bytes = replacements.get(entry.path);
      return bytes
        ? {
            ...entry,
            byteLength: bytes.byteLength,
            sha256: sha256HexV1(bytes),
          }
        : entry;
    }),
  };
  delete base.buildContextSha256;
  const manifest = { ...base, buildContextSha256: buildContextHashV1(base) };
  await writeFile(
    native(context.contextRoot, BUILD_CONTEXT_PATH),
    canonicalJsonBytesV1(manifest),
  );
  await verifyContextExactSetsV1(
    context.contextRoot,
    context.contextFileSet,
    context.contextDirectorySet,
  );
  return {
    ...context,
    manifest,
    catalog: { ...context.catalog, goldenManifest: shadowManifest },
  };
}

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  canonicalDataSha256V1,
  parseFixtureRegistryV1,
  parseProfileRegistryV1,
  parseResourceManifestV1,
  verifyRawFileIdentityV1,
} from "../catalog.mjs";
import {
  buildContextHashV1,
  canonicalJsonBytesV1,
  compareCanonicalPathV1,
  sha256HexV1,
} from "../contracts.mjs";
import {
  BUILD_CONTEXT_PATH,
  buildSanitizedContextV1,
  deriveContextDirectorySetV1,
  verifyContextExactSetsV1,
} from "../context.mjs";
import { safeReadRepositoryFileV1 } from "../filesystem.mjs";

const PROFILE_PATH = "test/image-output-validation/profiles.json";
const RESOURCE_MANIFEST_PATH =
  "test/image-output-validation/resources/manifest.json";
const FIXTURE_REGISTRY_PATH =
  "test/image-output-validation/fixtures/registry.json";

const native = (root, relativePath) =>
  path.join(root, ...relativePath.split("/"));

async function writeValidationInput(contextRoot, relativePath, bytes) {
  const destination = native(contextRoot, relativePath);
  await mkdir(path.dirname(destination), { recursive: true, mode: 0o755 });
  await writeFile(destination, bytes, { flag: "wx", mode: 0o644 });
}

export async function collectTask3ValidationInputsV1(repoRoot) {
  const resourceManifestBytes = await safeReadRepositoryFileV1(
    repoRoot,
    RESOURCE_MANIFEST_PATH,
    { sourcePath: false },
  );
  const fixtureRegistryBytes = await safeReadRepositoryFileV1(
    repoRoot,
    FIXTURE_REGISTRY_PATH,
    { sourcePath: false },
  );
  const profileBytes = await safeReadRepositoryFileV1(repoRoot, PROFILE_PATH, {
    sourcePath: false,
  });
  const resources = parseResourceManifestV1(
    JSON.parse(resourceManifestBytes.toString("utf8")),
  );
  const fixtures = parseFixtureRegistryV1(
    JSON.parse(fixtureRegistryBytes.toString("utf8")),
  );
  parseProfileRegistryV1(
    JSON.parse(profileBytes.toString("utf8")),
    canonicalDataSha256V1(resources),
    canonicalDataSha256V1(fixtures),
  );

  const inputs = new Map([
    [PROFILE_PATH, profileBytes],
    [RESOURCE_MANIFEST_PATH, resourceManifestBytes],
    [FIXTURE_REGISTRY_PATH, fixtureRegistryBytes],
  ]);
  for (const resource of resources.resources) {
    const resourcePath = `test/image-output-validation/resources/${resource.relativePath}`;
    const bytes = await safeReadRepositoryFileV1(repoRoot, resourcePath, {
      sourcePath: false,
    });
    verifyRawFileIdentityV1(resource, bytes);
    inputs.set(resourcePath, bytes);
    if (resource.licenseFile !== null) {
      const licensePath = `test/image-output-validation/resources/${resource.licenseFile}`;
      inputs.set(
        licensePath,
        await safeReadRepositoryFileV1(repoRoot, licensePath, {
          sourcePath: false,
        }),
      );
    }
  }
  for (const fixture of fixtures.fixtures) {
    for (const [filePath, expectedSha] of [
      [fixture.templatePath, fixture.templateSha256],
      [fixture.runtimePath, fixture.runtimeSha256],
    ]) {
      const bytes = await safeReadRepositoryFileV1(repoRoot, filePath, {
        sourcePath: false,
      });
      if (sha256HexV1(bytes) !== expectedSha)
        throw new Error("Fixture raw integrity mismatch.");
      inputs.set(filePath, bytes);
    }
  }
  return new Map(
    [...inputs.entries()].sort(([left], [right]) =>
      compareCanonicalPathV1(left, right),
    ),
  );
}

export async function buildTask3SmokeContextV1({ repoRoot, runRoot }) {
  const context = await buildSanitizedContextV1({
    repoRoot,
    runRoot,
    command: "prepare",
  });
  const validationInputs = await collectTask3ValidationInputsV1(repoRoot);
  for (const [relativePath, bytes] of validationInputs)
    await writeValidationInput(context.contextRoot, relativePath, bytes);

  const manifestPath = native(context.contextRoot, BUILD_CONTEXT_PATH);
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const validationEntries = [...validationInputs.entries()].map(
    ([relativePath, bytes]) => ({
      path: relativePath,
      byteLength: bytes.byteLength,
      sha256: sha256HexV1(bytes),
    }),
  );
  const files = [...manifest.files, ...validationEntries].sort((left, right) =>
    compareCanonicalPathV1(left.path, right.path),
  );
  const manifestBase = { ...manifest, files };
  delete manifestBase.buildContextSha256;
  const smokeManifest = {
    ...manifestBase,
    buildContextSha256: buildContextHashV1(manifestBase),
  };
  await writeFile(manifestPath, canonicalJsonBytesV1(smokeManifest), {
    flag: "w",
    mode: 0o644,
  });

  const contextFileSet = [
    ...context.contextFileSet.filter((entry) => entry !== BUILD_CONTEXT_PATH),
    ...validationInputs.keys(),
    BUILD_CONTEXT_PATH,
  ].sort(compareCanonicalPathV1);
  const contextDirectorySet = deriveContextDirectorySetV1(contextFileSet);
  await verifyContextExactSetsV1(
    context.contextRoot,
    contextFileSet,
    contextDirectorySet,
  );
  return Object.freeze({
    ...context,
    manifest: smokeManifest,
    contextFileSet,
    contextDirectorySet,
    validationInputPaths: Object.freeze([...validationInputs.keys()]),
  });
}

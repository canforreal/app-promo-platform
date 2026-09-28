import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  canonicalDataSha256V1,
  parseFixtureRegistryV1,
  parseProfileRegistryV1,
  parseResourceManifestV1,
  verifyTask3StageAV1,
} from "./catalog.mjs";
import {
  canonicalJsonBytesV1,
  compareCanonicalPathV1,
  computeOsIdentityV1,
  ImageValidationFailureV1,
  sha256HexV1,
} from "./contracts.mjs";
import {
  PLAYWRIGHT_IMAGE_DIGEST,
  PLAYWRIGHT_IMAGE_TAG,
  PLAYWRIGHT_VERSION,
  RASTER_CONTRACT_ID,
} from "./constants.mjs";
import {
  goldenFileNameV1,
  goldenManifestBytesV1,
  transferFileV1,
  tupleStemV1,
} from "./task4-contracts.mjs";
import {
  assertBridgeResponseV1,
  assertFrameV1,
  assertQuiescentDisposeV1,
} from "./test-support/task3-smoke-contract.mjs";

const ROOT = "/workspace/repo";
const EXCHANGE = "/workspace/exchange";
const REQUEST_ID = (value) => value.toString(16).padStart(32, "0");
const readJson = async (relative) =>
  JSON.parse(await readFile(path.join(ROOT, ...relative.split("/")), "utf8"));
const native = (root, relative) => path.join(root, ...relative.split("/"));
async function bridge(page, request) {
  return page.evaluate(
    async (value) =>
      globalThis.__APP_PROMO_IMAGE_VALIDATION_V1__.execute(value),
    request,
  );
}
async function stage(payload, relative, bytes) {
  const target = native(path.join(EXCHANGE, "payload"), relative);
  await mkdir(path.dirname(target), { recursive: true, mode: 0o755 });
  await writeFile(target, bytes, { flag: "wx", mode: 0o644 });
  payload.push(transferFileV1(relative, bytes));
}
async function finalizeExchange(result) {
  const bytes = canonicalJsonBytesV1(result);
  await writeFile(path.join(EXCHANGE, "result.json"), bytes, { flag: "wx" });
  await writeFile(
    path.join(EXCHANGE, "result.sha256"),
    `${sha256HexV1(bytes)}\n`,
    { flag: "wx" },
  );
}
function attachCleanupSecondary(primary, cleanup) {
  if (primary === null || typeof primary !== "object") return;
  const secondary =
    cleanup instanceof ImageValidationFailureV1
      ? cleanup
      : new ImageValidationFailureV1(
          "cleanup_failure",
          "resource_quiescence",
          "Fixture resource cleanup failed safely.",
        );
  Object.defineProperty(primary, "secondaryFailures", {
    configurable: true,
    value: Object.freeze([
      ...(Array.isArray(primary.secondaryFailures)
        ? primary.secondaryFailures
        : []),
      Object.freeze({
        code: secondary.code,
        stage: secondary.stage,
        message: secondary.message,
      }),
    ]),
  });
}

export async function runTask4RuntimeV1({
  page,
  command,
  bootstrap,
  executableSha256,
  chromiumVersion,
}) {
  const resources = parseResourceManifestV1(
    await readJson("test/image-output-validation/resources/manifest.json"),
  );
  const fixtures = parseFixtureRegistryV1(
    await readJson("test/image-output-validation/fixtures/registry.json"),
  );
  const resourceManifestSha256 = canonicalDataSha256V1(resources);
  const fixtureRegistrySha256 = canonicalDataSha256V1(fixtures);
  const profiles = parseProfileRegistryV1(
    await readJson("test/image-output-validation/profiles.json"),
    resourceManifestSha256,
    fixtureRegistrySha256,
  );
  const profile = profiles.profiles[0];
  try {
    verifyTask3StageAV1({
      profileRegistry: profiles,
      environmentBootstrapSha256: bootstrap.sha256,
      observedEnvironment: {
        platform: "linux",
        arch: "x64",
        osIdentity: computeOsIdentityV1(bootstrap.value),
        linuxContainerImage: {
          repository: "mcr.microsoft.com/playwright",
          tag: PLAYWRIGHT_IMAGE_TAG,
          digest: PLAYWRIGHT_IMAGE_DIGEST,
        },
        playwrightVersion: PLAYWRIGHT_VERSION,
        chromiumExecutableSha256: executableSha256,
        chromiumVersion,
        nodeVersion: process.version,
        locale: "en-US",
        timezone: "UTC",
        deviceScaleFactor: 1,
        rasterContractId: RASTER_CONTRACT_ID,
        environmentBootstrapSha256: bootstrap.sha256,
      },
    });
  } catch {
    throw new ImageValidationFailureV1(
      "unsupported_environment",
      "profile_bootstrap",
      "The exact runtime environment does not match the active profile.",
    );
  }
  const goldenRoot = `test/image-output-validation/goldens/${profile.profileId}`;
  const goldenManifest =
    command === "update" ? null : await readJson(`${goldenRoot}/manifest.json`);
  const goldenEntries = new Map(
    (goldenManifest?.entries ?? []).map((entry) => [
      `${entry.fixtureId}\0${entry.timeMs}`,
      entry,
    ]),
  );
  const payload = [];
  const generated = [];
  const mismatches = [];
  let request = 1;
  const manifestJson = await readFile(
    path.join(ROOT, "test/image-output-validation/resources/manifest.json"),
    "utf8",
  );
  for (const fixture of fixtures.fixtures) {
    const supplied = [];
    for (const resourceId of fixture.resourceIds) {
      const entry = resources.resources.find(
        (item) => item.resourceId === resourceId,
      );
      if (!entry) throw new Error("Fixture resource is unavailable.");
      supplied.push({
        resourceId,
        bytesBase64: (
          await readFile(
            path.join(
              ROOT,
              "test/image-output-validation/resources",
              ...entry.relativePath.split("/"),
            ),
          )
        ).toString("base64"),
      });
    }
    const initialized = assertBridgeResponseV1(
      await bridge(page, {
        version: 1,
        requestId: REQUEST_ID(request++),
        op: "initialize_fixture",
        fixtureId: fixture.fixtureId,
        templateJson: await readFile(
          path.join(ROOT, ...fixture.templatePath.split("/")),
          "utf8",
        ),
        runtimeJson: await readFile(
          path.join(ROOT, ...fixture.runtimePath.split("/")),
          "utf8",
        ),
        resourceManifestJson: manifestJson,
        resources: supplied,
      }),
      "initialize_fixture",
    );
    let fixturePrimary = null;
    try {
      for (const timeMs of fixture.timesMs) {
        const key = `${fixture.fixtureId}\0${timeMs}`;
        const expected = goldenEntries.get(key);
        const expectedBytes = expected
          ? await readFile(
              path.join(ROOT, ...goldenRoot.split("/"), expected.fileName),
            )
          : null;
        const response = await bridge(page, {
          version: 1,
          requestId: REQUEST_ID(request++),
          op: "render_frame",
          generation: initialized.generation,
          fixtureId: fixture.fixtureId,
          timeMs,
          comparison:
            command === "update"
              ? { kind: "none" }
              : {
                  kind: "golden",
                  expectedPngBase64: expectedBytes.toString("base64"),
                  returnDiffPng: command === "inspect",
                },
        });
        const frame = assertFrameV1(response, fixture.fixtureId, timeMs);
        const png = Buffer.from(response.pngBase64, "base64");
        if (command === "update") {
          generated.push({
            fixtureId: fixture.fixtureId,
            timeMs,
            width: frame.width,
            height: frame.height,
            fileName: goldenFileNameV1(fixture.fixtureId, timeMs),
            sha256: sha256HexV1(png),
            bytes: png,
          });
          continue;
        }
        if (!expected || sha256HexV1(expectedBytes) !== expected.sha256)
          throw new Error("Expected golden identity is invalid.");
        const comparison = response.comparison;
        if (
          !comparison ||
          !["match", "pixel_mismatch"].includes(comparison.kind)
        )
          throw new Error("Golden comparison response is invalid.");
        if (
          (comparison.kind === "match" &&
            (comparison.mismatchPixelCount !== 0 ||
              comparison.diffPngBase64 !== null)) ||
          (comparison.kind === "pixel_mismatch" &&
            (!Number.isSafeInteger(comparison.mismatchPixelCount) ||
              comparison.mismatchPixelCount < 1 ||
              (command === "inspect" &&
                typeof comparison.diffPngBase64 !== "string") ||
              (command === "validate" && comparison.diffPngBase64 !== null)))
        )
          throw new Error("Golden comparison invariant is invalid.");
        if (command === "validate" && comparison.kind !== "match")
          throw Object.assign(new Error("Pixel golden mismatch."), {
            validationFailure: {
              code: "pixel_golden_mismatch",
              stage: "pixel_compare",
            },
          });
        if (command === "inspect") {
          const stem = tupleStemV1(fixture.fixtureId, timeMs);
          const actualPath = `artifacts/${profile.profileId}/${stem}.actual.png`;
          const expectedPath = `artifacts/${profile.profileId}/${stem}.expected.png`;
          const jsonPath = `artifacts/${profile.profileId}/${stem}.json`;
          await stage(payload, actualPath, png);
          await stage(payload, expectedPath, expectedBytes);
          let diff = null;
          if (comparison.kind === "pixel_mismatch") {
            diff = Buffer.from(comparison.diffPngBase64, "base64");
            await stage(
              payload,
              `artifacts/${profile.profileId}/${stem}.diff.png`,
              diff,
            );
            mismatches.push({
              fixtureId: fixture.fixtureId,
              timeMs,
              mismatchPixelCount: comparison.mismatchPixelCount,
            });
          }
          const diagnostic = {
            schemaVersion: 1,
            profileId: profile.profileId,
            profileFingerprintSha256: profile.profileFingerprintSha256,
            fixtureId: fixture.fixtureId,
            timeMs,
            width: frame.width,
            height: frame.height,
            outcome: comparison.kind,
            mismatchPixelCount: comparison.mismatchPixelCount,
            actualSha256: sha256HexV1(png),
            expectedSha256: sha256HexV1(expectedBytes),
            diffSha256: diff ? sha256HexV1(diff) : null,
          };
          await stage(payload, jsonPath, canonicalJsonBytesV1(diagnostic));
        }
      }
    } catch (error) {
      fixturePrimary = error;
    }
    try {
      assertQuiescentDisposeV1(
        await bridge(page, {
          version: 1,
          requestId: REQUEST_ID(request++),
          op: "dispose_fixture",
          generation: initialized.generation,
          fixtureId: fixture.fixtureId,
        }),
      );
    } catch (cleanup) {
      if (fixturePrimary !== null)
        attachCleanupSecondary(fixturePrimary, cleanup);
      else throw cleanup;
    }
    if (fixturePrimary !== null) throw fixturePrimary;
  }
  const bindings = {
    profileId: profile.profileId,
    profileFingerprintSha256: profile.profileFingerprintSha256,
    resourceManifestSha256,
    fixtureRegistrySha256,
  };
  if (command === "validate") {
    process.stdout.write(
      `${canonicalJsonBytesV1({ schemaVersion: 1, command: "validate", profileId: profile.profileId, outcome: "match", validatedTupleCount: 8 }).toString("utf8")}\n`,
    );
    return;
  }
  if (command === "update") {
    generated.sort(
      (a, b) =>
        compareCanonicalPathV1(a.fixtureId, b.fixtureId) || a.timeMs - b.timeMs,
    );
    const manifest = {
      version: 1,
      ...bindings,
      entries: generated.map((entry) => ({
        fixtureId: entry.fixtureId,
        timeMs: entry.timeMs,
        width: entry.width,
        height: entry.height,
        fileName: entry.fileName,
        sha256: entry.sha256,
      })),
    };
    for (const entry of generated)
      await stage(
        payload,
        `goldens/${profile.profileId}/${entry.fileName}`,
        entry.bytes,
      );
    await stage(
      payload,
      `goldens/${profile.profileId}/manifest.json`,
      goldenManifestBytesV1(manifest),
    );
    payload.sort((a, b) =>
      compareCanonicalPathV1(a.relativePath, b.relativePath),
    );
    await finalizeExchange({
      schemaVersion: 1,
      command: "update",
      ...bindings,
      files: payload,
    });
    return;
  }
  payload.sort((a, b) =>
    compareCanonicalPathV1(a.relativePath, b.relativePath),
  );
  mismatches.sort(
    (a, b) =>
      compareCanonicalPathV1(a.fixtureId, b.fixtureId) || a.timeMs - b.timeMs,
  );
  const outcome =
    mismatches.length === 0
      ? {
          kind: "match",
          mismatchCount: 0,
          primaryFailure: null,
          mismatches: [],
        }
      : {
          kind: "pixel_mismatch",
          mismatchCount: mismatches.length,
          primaryFailure: {
            code: "pixel_golden_mismatch",
            stage: "pixel_compare",
            fixtureId: mismatches[0].fixtureId,
            timeMs: mismatches[0].timeMs,
          },
          mismatches,
        };
  await finalizeExchange({
    schemaVersion: 3,
    command: "inspect",
    ...bindings,
    outcome,
    files: payload,
  });
}

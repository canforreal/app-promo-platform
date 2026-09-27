import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { COMMAND_TOTAL_TIMEOUT_MS } from "../constants.mjs";
import {
  assertImageInspectionV1,
  buildArgsV1,
  imageLabelsV1,
  readDerivedImageIdV1,
  runArgsV1,
  runProcessV1,
} from "../docker.mjs";
import {
  createOwnedRunRootV1,
  discoverRepositoryRootV1,
  removeOwnedRunRootV1,
} from "../filesystem.mjs";
import {
  cleanupContainerV1,
  cleanupImageTagV1,
  verifyBaseImageV1,
} from "../host.mjs";
import { buildTask3SmokeContextV1 } from "./task3-smoke-context.mjs";

function parseInspect(bytes) {
  return JSON.parse(bytes.toString("utf8"));
}

function parseSmokeResultV1(bytes) {
  if (
    !Buffer.isBuffer(bytes) ||
    bytes.length < 2 ||
    bytes.at(-1) !== 0x0a ||
    bytes.at(-2) === 0x0a ||
    bytes.includes(0x0d)
  )
    throw new Error("Task 3 live smoke stdout framing is invalid.");
  const value = JSON.parse(bytes.subarray(0, -1).toString("utf8"));
  const expectedTuples = [
    ["static-core", 0, 64, 64],
    ["text-font", 0, 320, 80],
    ["media-device", 0, 256, 256],
    ["group-responsive", 0, 256, 256],
    ["animated", 0, 128, 128],
    ["animated", 500, 128, 128],
    ["animated", 1000, 128, 128],
    ["transition", 500, 128, 128],
  ];
  const sha = /^[a-f0-9]{64}$/u;
  if (
    value?.version !== 1 ||
    value.profileId !== "linux-x64-726837e5b87a" ||
    !Array.isArray(value.results) ||
    value.results.length !== 8 ||
    value.results.some((entry, index) => {
      const expected = expectedTuples[index];
      return (
        entry?.fixtureId !== expected[0] ||
        entry?.timeMs !== expected[1] ||
        entry?.width !== expected[2] ||
        entry?.height !== expected[3] ||
        !sha.test(entry?.pngSha256) ||
        !sha.test(entry?.rgbaSha256)
      );
    }) ||
    value.fontCheck !== true ||
    value.fontFaceLoaded !== true ||
    JSON.stringify(value.sentinels) !==
      JSON.stringify({
        transparent: [0, 0, 0, 0],
        partial: [255, 0, 0, 128],
        opaque: [0, 255, 0, 255],
      }) ||
    !sha.test(value.repeats?.["static-core"]?.pngSha256) ||
    !sha.test(value.repeats?.["static-core"]?.rgbaSha256) ||
    !sha.test(value.repeats?.["media-device"]?.pngSha256) ||
    !sha.test(value.repeats?.["media-device"]?.rgbaSha256) ||
    value.repeats?.["static-core"]?.pngSha256 !== value.results[0]?.pngSha256 ||
    value.repeats?.["static-core"]?.rgbaSha256 !==
      value.results[0]?.rgbaSha256 ||
    value.repeats?.["media-device"]?.pngSha256 !==
      value.results[2]?.pngSha256 ||
    value.repeats?.["media-device"]?.rgbaSha256 !==
      value.results[2]?.rgbaSha256 ||
    value.quiescentDisposals !== 6 ||
    value.externalRequests !== 0
  )
    throw new Error("Task 3 live smoke result is invalid.");
  return Object.freeze(value);
}

function smokeRunArgsV1({ derivedImageId, runId, cidfile }) {
  const base = runArgsV1({ derivedImageId, runId, cidfile });
  const image = base.at(-1);
  return [
    ...base.slice(0, -1),
    "--entrypoint=node",
    image,
    "/workspace/repo/scripts/image-validation/test-support/task3-smoke-runtime.mjs",
  ];
}

export async function runTask3LiveSmokeV1() {
  const deadline = Date.now() + COMMAND_TOTAL_TIMEOUT_MS;
  const run = (executable, args, options = {}) => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new Error("Task 3 live smoke timed out.");
    return runProcessV1(executable, args, {
      ...options,
      timeoutMs: Math.min(options.timeoutMs ?? remaining, remaining),
    });
  };
  const runId = randomBytes(16).toString("hex");
  const ownership = await createOwnedRunRootV1(
    path.join(os.tmpdir(), "app-promo-image-validation"),
    runId,
  );
  const tag = `app-promo-image-validation:${runId}`;
  const containerOwnership = {
    containerId: null,
    runId,
    derivedImageId: null,
    expectedImageLabels: null,
  };
  let buildSucceeded = false;
  let cidfile = null;
  let result;
  let primaryFailure = null;
  try {
    const repoRoot = await discoverRepositoryRootV1(import.meta.url);
    const context = await buildTask3SmokeContextV1({
      repoRoot,
      runRoot: ownership.runRoot,
    });
    await verifyBaseImageV1(run);
    await run(
      "docker",
      buildArgsV1({
        contextRoot: context.contextRoot,
        runRoot: ownership.runRoot,
        runId,
        manifest: context.manifest,
      }),
    );
    buildSucceeded = true;
    containerOwnership.derivedImageId = await readDerivedImageIdV1(
      ownership.runRoot,
    );
    containerOwnership.expectedImageLabels = imageLabelsV1(context.manifest);
    assertImageInspectionV1(
      parseInspect(
        (
          await run("docker", [
            "image",
            "inspect",
            containerOwnership.derivedImageId,
          ])
        ).stdout,
      ),
      containerOwnership.derivedImageId,
      containerOwnership.expectedImageLabels,
    );
    cidfile = path.join(ownership.runRoot, "container.cid");
    const commandResult = await run(
      "docker",
      smokeRunArgsV1({
        derivedImageId: containerOwnership.derivedImageId,
        runId,
        cidfile,
      }),
    );
    containerOwnership.containerId = (await readFile(cidfile, "utf8")).trim();
    if (!/^[a-f0-9]{64}$/u.test(containerOwnership.containerId))
      throw new Error("Docker cidfile is invalid.");
    result = parseSmokeResultV1(commandResult.stdout);
  } catch (error) {
    primaryFailure = error;
  }

  if (containerOwnership.containerId === null && cidfile !== null) {
    try {
      const candidate = (await readFile(cidfile, "utf8")).trim();
      if (/^[a-f0-9]{64}$/u.test(candidate))
        containerOwnership.containerId = candidate;
    } catch {
      // Failed launch may not create a cidfile.
    }
  }
  let cleanupFailure = null;
  try {
    await cleanupContainerV1(containerOwnership, run);
  } catch (error) {
    cleanupFailure = error;
  }
  try {
    await cleanupImageTagV1(
      {
        buildSucceeded,
        tag,
        derivedImageId: containerOwnership.derivedImageId,
      },
      run,
    );
  } catch (error) {
    cleanupFailure ??= error;
  }
  try {
    await removeOwnedRunRootV1(ownership);
  } catch (error) {
    cleanupFailure ??= error;
  }
  if (primaryFailure !== null) throw primaryFailure;
  if (cleanupFailure !== null) throw cleanupFailure;
  return result;
}

export const task3SmokeHostTestV1 = Object.freeze({
  parseSmokeResultV1,
  smokeRunArgsV1,
});

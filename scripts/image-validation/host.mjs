import { randomBytes } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import {
  COMMAND_TOTAL_TIMEOUT_MS,
  CONTAINER_STATE_POLL_INTERVAL_MS,
  CONTAINER_STATE_POLL_TIMEOUT_MS,
  CONTAINER_STOP_TIMEOUT_SECONDS,
  EXPECTED_LINUX_AMD64_IMAGE_ID,
  HOST_RUN_ROOT_CLEANUP_TIMEOUT_MS,
  PHASE5_IMAGE_LABEL_PREFIX,
} from "./constants.mjs";
import { buildSanitizedContextV1 } from "./context.mjs";
import {
  applyTask4LiveMismatchProjectionV1,
  buildTask4ContextV1,
} from "./task4-context.mjs";
import { processTask4ExchangeV1 } from "./task4-host.mjs";
import {
  canonicalJsonBytesV1,
  ImageValidationFailureV1,
  parseEnvironmentAttestationLineV1,
} from "./contracts.mjs";
import {
  assertImageInspectionV1,
  baseInspectArgsV1,
  buildArgsV1,
  imageLabelsV1,
  pullArgsV1,
  readDerivedImageIdV1,
  runArgsV1,
  runProcessV1,
} from "./docker.mjs";
import {
  createOwnedRunRootV1,
  discoverRepositoryRootV1,
  removeOwnedRunRootV1,
} from "./filesystem.mjs";

function parseInspect(bytes) {
  return JSON.parse(bytes.toString("utf8"));
}

function hostRunRootCleanupFailureV1() {
  return new ImageValidationFailureV1(
    "cleanup_failure",
    "host_run_root",
    "The owned host run root could not be removed safely.",
  );
}

function attachSecondaryFailureV1(primary, secondary) {
  if (
    primary === null ||
    (typeof primary !== "object" && typeof primary !== "function")
  )
    return;
  const existing = Array.isArray(primary.secondaryFailures)
    ? primary.secondaryFailures
    : [];
  Object.defineProperty(primary, "secondaryFailures", {
    configurable: true,
    enumerable: false,
    writable: false,
    value: Object.freeze([
      ...existing,
      Object.freeze({
        code: secondary.code,
        stage: secondary.stage,
        message: secondary.message,
      }),
    ]),
  });
}

async function removeOwnedRunRootWithinDeadlineV1(
  ownership,
  removeOwnedRunRoot,
) {
  let timer;
  try {
    await Promise.race([
      removeOwnedRunRoot(ownership),
      new Promise((_, reject) => {
        timer = setTimeout(
          () => reject(hostRunRootCleanupFailureV1()),
          HOST_RUN_ROOT_CLEANUP_TIMEOUT_MS,
        );
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export async function runWithOwnedRunRootV1({
  basePath,
  runId,
  operation,
  createOwnedRunRoot = createOwnedRunRootV1,
  removeOwnedRunRoot = removeOwnedRunRootV1,
}) {
  const ownership = await createOwnedRunRoot(basePath, runId);
  let primaryFailure = null;
  let result;
  try {
    result = await operation(ownership);
  } catch (error) {
    primaryFailure = error;
  }
  let cleanupFailure = null;
  try {
    await removeOwnedRunRootWithinDeadlineV1(ownership, removeOwnedRunRoot);
  } catch {
    cleanupFailure = hostRunRootCleanupFailureV1();
  }
  if (primaryFailure !== null) {
    if (cleanupFailure !== null)
      attachSecondaryFailureV1(primaryFailure, cleanupFailure);
    throw primaryFailure;
  }
  if (cleanupFailure !== null) throw cleanupFailure;
  return result;
}

function parseRuntimeFailureV1(error) {
  const bytes = error?.result?.stderr;
  if (!Buffer.isBuffer(bytes)) return error;
  const lines = bytes.toString("utf8").trim().split("\n");
  try {
    const value = JSON.parse(lines[0]);
    if (
      value !== null &&
      typeof value === "object" &&
      typeof value.code === "string" &&
      typeof value.stage === "string" &&
      typeof value.message === "string"
    ) {
      const primary = new ImageValidationFailureV1(
        value.code,
        value.stage,
        value.message,
      );
      const secondary = lines.slice(1).map((line) => JSON.parse(line));
      if (
        secondary.some(
          (item) =>
            item === null ||
            typeof item !== "object" ||
            typeof item.code !== "string" ||
            typeof item.stage !== "string" ||
            typeof item.message !== "string",
        )
      )
        return error;
      if (secondary.length > 0)
        Object.defineProperty(primary, "secondaryFailures", {
          value: Object.freeze(secondary.map((item) => Object.freeze(item))),
        });
      return primary;
    }
  } catch {
    // Untrusted container stderr is never forwarded verbatim.
  }
  return error;
}

async function inspectOrNull(reference, run, kind = "image") {
  try {
    return parseInspect(
      (await run("docker", [kind, "inspect", reference])).stdout,
    );
  } catch (error) {
    if (error?.result?.code === 1) return null;
    throw error;
  }
}

export async function verifyBaseImageV1(run) {
  try {
    await run("docker", ["version"]);
  } catch {
    throw new ImageValidationFailureV1(
      "unsupported_environment",
      "oci_launcher",
      "Docker CLI or daemon is unavailable.",
    );
  }
  try {
    await run("docker", pullArgsV1());
    assertImageInspectionV1(
      parseInspect((await run("docker", baseInspectArgsV1())).stdout),
      EXPECTED_LINUX_AMD64_IMAGE_ID,
    );
  } catch {
    throw new ImageValidationFailureV1(
      "unsupported_environment",
      "base_image",
      "The frozen linux/amd64 Playwright base image could not be verified.",
    );
  }
}

function verifyContainerOwnershipV1(item, ownership) {
  if (
    item?.Id !== ownership.containerId ||
    item?.Name !== `/app-promo-image-validation-${ownership.runId}` ||
    item?.Image !== ownership.derivedImageId ||
    item?.Config?.Image !== ownership.derivedImageId
  ) {
    throw new Error("Container cleanup ownership proof failed.");
  }
  const expected = {
    ...ownership.expectedImageLabels,
    [`${PHASE5_IMAGE_LABEL_PREFIX}run-id`]: ownership.runId,
    [`${PHASE5_IMAGE_LABEL_PREFIX}derived-image-id`]: ownership.derivedImageId,
  };
  const labels = item.Config?.Labels ?? {};
  const keys = Object.keys(labels).filter((key) =>
    key.startsWith(PHASE5_IMAGE_LABEL_PREFIX),
  );
  if (
    keys.length !== Object.keys(expected).length ||
    Object.entries(expected).some(([key, value]) => labels[key] !== value)
  ) {
    throw new Error("Container label ownership proof failed.");
  }
}

async function waitForContainerStateV1(containerId, run, requireAbsent) {
  const deadline = Date.now() + CONTAINER_STATE_POLL_TIMEOUT_MS;
  while (Date.now() <= deadline) {
    const inspected = await inspectOrNull(containerId, run, "container");
    if (
      (requireAbsent && inspected === null) ||
      (!requireAbsent &&
        (inspected === null || inspected[0]?.State?.Running === false))
    )
      return;
    await new Promise((resolve) =>
      setTimeout(resolve, CONTAINER_STATE_POLL_INTERVAL_MS),
    );
  }
  throw new Error("Container state transition timed out.");
}

export async function cleanupContainerV1(ownership, run) {
  if (ownership.containerId === null) return;
  const inspected = await inspectOrNull(
    ownership.containerId,
    run,
    "container",
  );
  if (inspected === null || inspected.length !== 1)
    throw new Error("Owned container is unavailable for cleanup.");
  verifyContainerOwnershipV1(inspected[0], ownership);
  if (inspected[0].State?.Running === true) {
    try {
      await run("docker", [
        "container",
        "stop",
        `--time=${CONTAINER_STOP_TIMEOUT_SECONDS}`,
        ownership.containerId,
      ]);
      await waitForContainerStateV1(ownership.containerId, run, false);
    } catch {
      await run("docker", ["container", "kill", ownership.containerId]);
      await waitForContainerStateV1(ownership.containerId, run, false);
    }
  }
  await run("docker", ["container", "rm", ownership.containerId]);
  await waitForContainerStateV1(ownership.containerId, run, true);
}

export async function cleanupImageTagV1(
  { buildSucceeded, tag, derivedImageId },
  run,
) {
  if (!buildSucceeded) return;
  const tagged = assertImageInspectionV1(
    await inspectOrNull(tag, run),
    derivedImageId,
  );
  if (tagged.Id !== derivedImageId)
    throw new Error("Run tag no longer resolves to the owned image.");
  await run("docker", ["image", "rm", tag]);
}

export async function runImageValidationFoundationV1(
  command,
  {
    writeOutput = (bytes) => process.stdout.write(bytes),
    task4ShadowMismatch = false,
  } = {},
) {
  if (
    !["prepare", "profile-probe", "validate", "update", "inspect"].includes(
      command,
    )
  )
    throw new Error("Image validation command is unsupported.");
  const commandDeadline = Date.now() + COMMAND_TOTAL_TIMEOUT_MS;
  const run = (executable, args, options = {}) => {
    const remaining = commandDeadline - Date.now();
    if (remaining <= 0)
      throw new Error("Image validation command exceeded its total deadline.");
    return runProcessV1(executable, args, {
      ...options,
      timeoutMs: Math.min(options.timeoutMs ?? remaining, remaining),
    });
  };
  const runId = randomBytes(16).toString("hex");
  let deferredOutput = null;
  let deferredMismatch = false;
  await runWithOwnedRunRootV1({
    basePath: path.join(os.tmpdir(), "app-promo-image-validation"),
    runId,
    operation: async (ownership) => {
      const repoRoot = await discoverRepositoryRootV1(import.meta.url);
      const tag = `app-promo-image-validation:${runId}`;
      const containerOwnership = {
        containerId: null,
        runId,
        derivedImageId: null,
        expectedImageLabels: null,
      };
      let buildSucceeded = false;
      let cidfile = null;
      let primaryError = null;
      try {
        let context = ["validate", "update", "inspect"].includes(command)
          ? await buildTask4ContextV1({
              repoRoot,
              runRoot: ownership.runRoot,
              command,
            })
          : await buildSanitizedContextV1({
              repoRoot,
              runRoot: ownership.runRoot,
              command,
            });
        if (task4ShadowMismatch) {
          if (command !== "inspect")
            throw new Error(
              "The private Task 4 mismatch seam is inspect-only.",
            );
          context = await applyTask4LiveMismatchProjectionV1(context);
        }
        await verifyBaseImageV1(run);
        if ((await inspectOrNull(tag, run)) !== null)
          throw new Error("Run-unique image tag already exists.");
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
        containerOwnership.expectedImageLabels = imageLabelsV1(
          context.manifest,
        );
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
        const exchangeRoot = ["update", "inspect"].includes(command)
          ? path.join(ownership.runRoot, "exchange")
          : null;
        if (exchangeRoot !== null) await mkdir(exchangeRoot, { mode: 0o700 });
        let commandResult;
        try {
          commandResult = await run(
            "docker",
            runArgsV1({
              derivedImageId: containerOwnership.derivedImageId,
              runId,
              cidfile,
              exchangeRoot,
            }),
          );
        } catch (error) {
          throw parseRuntimeFailureV1(error);
        }
        containerOwnership.containerId = (
          await readFile(cidfile, "utf8")
        ).trim();
        if (!/^[a-f0-9]{64}$/u.test(containerOwnership.containerId))
          throw new Error("Docker cidfile is invalid.");
        const inspected = await inspectOrNull(
          containerOwnership.containerId,
          run,
          "container",
        );
        if (inspected === null || inspected.length !== 1)
          throw new Error("Owned container is unavailable.");
        verifyContainerOwnershipV1(inspected[0], containerOwnership);
        if (command === "profile-probe") {
          parseEnvironmentAttestationLineV1(
            commandResult.stdout,
            context.bootstrap,
          );
          deferredOutput = commandResult.stdout;
        } else if (command === "validate") {
          const text = commandResult.stdout.toString("utf8");
          const value = JSON.parse(text);
          if (
            text !== `${canonicalJsonBytesV1(value).toString("utf8")}\n` ||
            JSON.stringify(Object.keys(value).sort()) !==
              JSON.stringify([
                "command",
                "outcome",
                "profileId",
                "schemaVersion",
                "validatedTupleCount",
              ]) ||
            value.schemaVersion !== 1 ||
            value.command !== "validate" ||
            value.profileId !== context.catalog.selected.profileId ||
            value.outcome !== "match" ||
            value.validatedTupleCount !== 8
          )
            throw new Error("Validate success output is invalid.");
          deferredOutput = commandResult.stdout;
        } else if (command === "update" || command === "inspect") {
          if (commandResult.stdout.length !== 0)
            throw new Error("Task 4 runtime emitted unexpected stdout.");
          const summary = await processTask4ExchangeV1({
            repoRoot,
            runRoot: ownership.runRoot,
            exchangeRoot,
            command,
            runId,
            catalog: context.catalog,
          });
          deferredOutput = Buffer.from(
            `${canonicalJsonBytesV1(summary).toString("utf8")}\n`,
          );
          if (command === "inspect" && summary.outcome === "pixel_mismatch")
            deferredMismatch = true;
        } else if (commandResult.stdout.length !== 0) {
          throw new Error("Prepare runtime emitted unexpected stdout.");
        }
      } catch (error) {
        primaryError = error;
      }
      let cleanupError = null;
      if (containerOwnership.containerId === null && cidfile !== null) {
        try {
          const candidate = (await readFile(cidfile, "utf8")).trim();
          if (/^[a-f0-9]{64}$/u.test(candidate))
            containerOwnership.containerId = candidate;
        } catch {
          // A failed launch may not have created a cidfile.
        }
      }
      try {
        await cleanupContainerV1(containerOwnership, run);
      } catch (error) {
        cleanupError = error;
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
        cleanupError ??= error;
      }
      if (primaryError) {
        if (cleanupError)
          attachSecondaryFailureV1(
            primaryError,
            new ImageValidationFailureV1(
              "cleanup_failure",
              "container_cleanup",
              "Owned Docker cleanup failed safely.",
            ),
          );
        throw primaryError;
      }
      if (cleanupError) throw cleanupError;
    },
  });
  if (deferredOutput !== null) writeOutput(deferredOutput);
  if (deferredMismatch)
    throw new ImageValidationFailureV1(
      "pixel_golden_mismatch",
      "pixel_compare",
      "One or more inspected tuples differ from the committed goldens.",
    );
}

export async function runTask4LiveMismatchHarnessV1(options = {}) {
  if (process.env.APP_PROMO_TASK4_LIVE_MISMATCH !== "1")
    throw new Error("The private Task 4 live mismatch opt-in is absent.");
  return runImageValidationFoundationV1("inspect", {
    ...options,
    task4ShadowMismatch: true,
  });
}

export async function inspectTask2ContextV1(command, runRoot) {
  const repoRoot = await discoverRepositoryRootV1(import.meta.url);
  await mkdir(runRoot, { recursive: false, mode: 0o700 });
  return buildSanitizedContextV1({ repoRoot, runRoot, command });
}

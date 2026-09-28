import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  BASE_IMAGE_LABELS,
  PHASE5_IMAGE_LABEL_PREFIX,
  PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  PLAYWRIGHT_IMAGE_DIGEST,
  PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST,
  PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST,
  TARGET_PLATFORM,
} from "./constants.mjs";

export function pullArgsV1() {
  return [
    "image",
    "pull",
    `--platform=${TARGET_PLATFORM}`,
    PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  ];
}

export function baseInspectArgsV1() {
  return ["image", "inspect", PLAYWRIGHT_BASE_IMAGE_REFERENCE];
}

export function imageLabelsV1(manifest) {
  const prefix = PHASE5_IMAGE_LABEL_PREFIX;
  return Object.freeze({
    [`${prefix}schema`]: BASE_IMAGE_LABELS[`${prefix}schema`],
    [`${prefix}command`]: manifest.command,
    [`${prefix}subject`]: manifest.command,
    [`${prefix}build-context-sha256`]: manifest.buildContextSha256,
    [`${prefix}repository-source-sha256`]:
      manifest.repositorySourceIdentitySha256,
    [`${prefix}bootstrap-sha256`]: manifest.environmentBootstrapSha256,
    [`${prefix}raster-contract`]: BASE_IMAGE_LABELS[`${prefix}raster-contract`],
    [`${prefix}base-image`]: BASE_IMAGE_LABELS[`${prefix}base-image`],
    [`${prefix}target-platform`]: BASE_IMAGE_LABELS[`${prefix}target-platform`],
  });
}

export function buildArgsV1({ contextRoot, runRoot, runId, manifest }) {
  const labels = imageLabelsV1(manifest);
  const args = [
    "buildx",
    "build",
    `--platform=${TARGET_PLATFORM}`,
    "--load",
    `--iidfile=${path.join(runRoot, "derived-image.id")}`,
    `--tag=app-promo-image-validation:${runId}`,
    "--file=scripts/image-validation/Validation.Dockerfile",
  ];
  for (const [key, value] of Object.entries(labels))
    args.push(`--label=${key}=${value}`);
  args.push(contextRoot);
  return args;
}

export function runArgsV1({
  derivedImageId,
  runId,
  cidfile,
  exchangeRoot = null,
}) {
  const args = [
    "run",
    "--init",
    "--network=none",
    "--read-only",
    "--shm-size=1gb",
    "--tmpfs=/tmp:rw,nosuid,nodev,size=512m",
    `--cidfile=${cidfile}`,
    `--name=app-promo-image-validation-${runId}`,
    `--label=${PHASE5_IMAGE_LABEL_PREFIX}run-id=${runId}`,
    `--label=${PHASE5_IMAGE_LABEL_PREFIX}derived-image-id=${derivedImageId}`,
  ];
  if (exchangeRoot !== null)
    args.push(`--mount=type=bind,src=${exchangeRoot},dst=/workspace/exchange`);
  args.push(derivedImageId);
  return args;
}

export const containerInspectArgsV1 = (containerId) => [
  "container",
  "inspect",
  containerId,
];
export const containerStopArgsV1 = (containerId) => [
  "container",
  "stop",
  "--time=5",
  containerId,
];
export const containerKillArgsV1 = (containerId) => [
  "container",
  "kill",
  containerId,
];
export const containerRemoveArgsV1 = (containerId) => [
  "container",
  "rm",
  containerId,
];
export const imageTagRemoveArgsV1 = (tag) => ["image", "rm", tag];

export function assertImageInspectionV1(
  value,
  expectedId,
  expectedLabels = null,
) {
  if (!Array.isArray(value) || value.length !== 1)
    throw new Error("Docker inspect did not return exactly one image.");
  const image = value[0];
  if (
    image?.Id !== expectedId ||
    image?.Os !== "linux" ||
    image?.Architecture !== "amd64"
  ) {
    throw new Error(
      "Docker image identity does not match the frozen linux/amd64 contract.",
    );
  }
  if (expectedLabels !== null) {
    const labels = image?.Config?.Labels ?? {};
    for (const [key, expected] of Object.entries(expectedLabels)) {
      if (labels[key] !== expected)
        throw new Error(`Docker image label mismatch: ${key}`);
    }
    const phase5Keys = Object.keys(labels).filter((key) =>
      key.startsWith(PHASE5_IMAGE_LABEL_PREFIX),
    );
    if (phase5Keys.some((key) => !(key in expectedLabels)))
      throw new Error("Docker image has an unknown Phase 5 label.");
  }
  return image;
}

export function assertBaseImageInspectionV1(value) {
  if (!Array.isArray(value) || value.length !== 1)
    throw new Error("Docker inspect did not return exactly one base image.");
  const image = value[0];
  const acceptedIds = new Set([
    PLAYWRIGHT_IMAGE_DIGEST,
    PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST,
    PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST,
  ]);
  if (
    !acceptedIds.has(image?.Id) ||
    image?.Os !== "linux" ||
    image?.Architecture !== "amd64"
  ) {
    throw new Error(
      "Docker base-image identity does not match the frozen linux/amd64 contract.",
    );
  }
  return image;
}

export async function readDerivedImageIdV1(runRoot) {
  const raw = await readFile(path.join(runRoot, "derived-image.id"), "utf8");
  const value = raw.endsWith("\n") ? raw.slice(0, -1) : raw;
  if (
    !/^sha256:[a-f0-9]{64}$/u.test(value) ||
    value.includes("\r") ||
    value.includes("\n")
  ) {
    throw new Error("Derived image iidfile is invalid.");
  }
  return value;
}

export function runProcessV1(executable, args, options = {}) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const child = spawn(executable, args, {
      cwd: options.cwd,
      env: options.env,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
      shell: false,
    });
    const stdout = [];
    const stderr = [];
    child.stdout.on("data", (chunk) => stdout.push(chunk));
    child.stderr.on("data", (chunk) => stderr.push(chunk));
    const timer =
      options.timeoutMs === undefined
        ? undefined
        : setTimeout(() => {
            if (settled) return;
            child.kill();
            settled = true;
            reject(
              Object.assign(new Error(`${executable} exceeded its deadline.`), {
                timedOut: true,
              }),
            );
          }, options.timeoutMs);
    child.once("error", (error) => {
      if (settled) return;
      settled = true;
      if (timer !== undefined) clearTimeout(timer);
      reject(error);
    });
    child.once("close", (code, signal) => {
      if (settled) return;
      settled = true;
      if (timer !== undefined) clearTimeout(timer);
      const result = {
        code,
        signal,
        stdout: Buffer.concat(stdout),
        stderr: Buffer.concat(stderr),
      };
      if (code === 0) resolve(result);
      else
        reject(
          Object.assign(new Error(`${executable} exited unsuccessfully.`), {
            result,
          }),
        );
    });
  });
}

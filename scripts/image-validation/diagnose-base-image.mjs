import { spawn } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";

import {
  EXPECTED_LINUX_AMD64_IMAGE_ID,
  PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  PLAYWRIGHT_IMAGE_DIGEST,
  TARGET_PLATFORM,
} from "./constants.mjs";

const DIAGNOSTIC = "phase5_base_image";
const OUTCOMES = new Set(["success", "failure", "observation"]);
const INDEX_MEDIA_TYPES = new Set([
  "application/vnd.oci.image.index.v1+json",
  "application/vnd.docker.distribution.manifest.list.v2+json",
]);
const MANIFEST_MEDIA_TYPES = new Set([
  "application/vnd.oci.image.manifest.v1+json",
  "application/vnd.docker.distribution.manifest.v2+json",
]);

const referenceWithoutDigest = PLAYWRIGHT_BASE_IMAGE_REFERENCE.split("@")[0];
const lastColon = referenceWithoutDigest.lastIndexOf(":");
const PLAYWRIGHT_REPOSITORY = referenceWithoutDigest.slice(0, lastColon);
const REPOSITORY_DIGEST_REFERENCE = `${PLAYWRIGHT_REPOSITORY}@${PLAYWRIGHT_IMAGE_DIGEST}`;

export function createDiagnosticRecord(operation, outcome, fields = {}) {
  if (typeof operation !== "string" || operation.length === 0) {
    throw new Error("Diagnostic operation must be a non-empty string.");
  }
  if (!OUTCOMES.has(outcome)) {
    throw new Error("Diagnostic outcome is not supported.");
  }
  return { diagnostic: DIAGNOSTIC, operation, outcome, ...fields };
}

function compareCodeUnits(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

export function sanitizeDiagnosticExcerpt(value, maximumLength = 512) {
  const text = Buffer.isBuffer(value) ? value.toString("utf8") : String(value);
  const withoutControls = [...text]
    .filter((character) => {
      const codePoint = character.codePointAt(0);
      return (
        codePoint === 9 ||
        codePoint === 10 ||
        codePoint === 13 ||
        (codePoint >= 32 && codePoint !== 127)
      );
    })
    .join("");
  return withoutControls
    .replace(/\b(?:Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/giu, "[REDACTED]")
    .replace(
      /\b((?:access|refresh|identity|oauth|github|gh|auth)[_-]?token|authorization|password)\s*[:=]\s*[^\s,;]+/giu,
      "$1=[REDACTED]",
    )
    .replace(
      /(?:[A-Za-z]:\\|\/(?:home|Users)\/)[^\s"']*(?:\.docker|docker)[^\s"']*(?:config\.json)?/giu,
      "[REDACTED_PATH]",
    )
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, maximumLength);
}

export function parseDockerImageListing(value) {
  const rows = String(value)
    .split(/\r?\n/u)
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line))
    .map((row) => ({
      repository: String(row.Repository ?? row.repository ?? ""),
      tag: String(row.Tag ?? row.tag ?? ""),
      digest: String(row.Digest ?? row.digest ?? ""),
      imageId: String(row.ID ?? row.Id ?? row.imageId ?? ""),
    }));

  for (const row of rows) {
    if (Object.values(row).some((field) => field.length === 0)) {
      throw new Error("Docker image listing row is incomplete.");
    }
  }

  return rows.sort((left, right) =>
    compareCodeUnits(
      `${left.repository}\u0000${left.tag}\u0000${left.digest}\u0000${left.imageId}`,
      `${right.repository}\u0000${right.tag}\u0000${right.digest}\u0000${right.imageId}`,
    ),
  );
}

export function parseDockerInspect(value) {
  const parsed = JSON.parse(String(value));
  if (!Array.isArray(parsed) || parsed.length !== 1) {
    throw new Error("Docker inspect must return exactly one image.");
  }
  const image = parsed[0];
  if (
    !image ||
    typeof image.Id !== "string" ||
    typeof image.Os !== "string" ||
    typeof image.Architecture !== "string"
  ) {
    throw new Error("Docker inspect identity fields are incomplete.");
  }
  if (
    image.RepoDigests !== undefined &&
    (!Array.isArray(image.RepoDigests) ||
      image.RepoDigests.some((entry) => typeof entry !== "string"))
  ) {
    throw new Error("Docker inspect RepoDigests are invalid.");
  }
  return {
    Id: image.Id,
    Os: image.Os,
    Architecture: image.Architecture,
    RepoDigests: [...(image.RepoDigests ?? [])].sort(compareCodeUnits),
  };
}

export function selectLinuxAmd64Descriptor(value) {
  const index = typeof value === "string" ? JSON.parse(value) : value;
  if (
    !index ||
    !INDEX_MEDIA_TYPES.has(index.mediaType) ||
    !Array.isArray(index.manifests)
  ) {
    throw new Error(
      "Registry response is not an OCI index or Docker manifest list.",
    );
  }
  const matches = index.manifests.filter(
    (entry) =>
      entry?.platform?.os === "linux" &&
      entry?.platform?.architecture === "amd64",
  );
  if (matches.length !== 1) {
    throw new Error(
      "Registry index must contain exactly one linux/amd64 descriptor.",
    );
  }
  const descriptor = matches[0];
  if (
    typeof descriptor.digest !== "string" ||
    typeof descriptor.mediaType !== "string" ||
    !Number.isSafeInteger(descriptor.size) ||
    descriptor.size < 0
  ) {
    throw new Error("Registry linux/amd64 descriptor is incomplete.");
  }
  return {
    digest: descriptor.digest,
    mediaType: descriptor.mediaType,
    size: descriptor.size,
  };
}

export function extractManifestConfig(value) {
  const manifest = typeof value === "string" ? JSON.parse(value) : value;
  if (!manifest || !MANIFEST_MEDIA_TYPES.has(manifest.mediaType)) {
    throw new Error(
      "Registry child response is not an OCI/Docker image manifest.",
    );
  }
  if (
    typeof manifest.config?.digest !== "string" ||
    typeof manifest.config?.mediaType !== "string"
  ) {
    throw new Error("Registry child manifest config is incomplete.");
  }
  return {
    manifestMediaType: manifest.mediaType,
    configDigest: manifest.config.digest,
    configMediaType: manifest.config.mediaType,
  };
}

export function classifyDiagnostic(evidence) {
  if (!evidence.pullSucceeded) return "pull_failed";
  if (evidence.registryIdentityMatches === false) {
    return "registry_frozen_identity_mismatch";
  }
  if (evidence.requiredEvidenceMissing) return "diagnostic_inconclusive";
  if (evidence.expectedConfigInspect?.success) {
    const identity = evidence.expectedConfigInspect.identity;
    if (
      identity?.Id !== EXPECTED_LINUX_AMD64_IMAGE_ID ||
      identity?.Os !== "linux" ||
      identity?.Architecture !== "amd64"
    ) {
      return "identity_fields_mismatch";
    }
  } else {
    return "expected_config_id_not_addressable";
  }
  if (!evidence.compoundInspect?.success) return "compound_ref_not_addressable";
  if (!evidence.repositoryDigestInspect?.success) {
    return "repo_digest_not_addressable";
  }
  if (!evidence.listedImageIds?.includes(EXPECTED_LINUX_AMD64_IMAGE_ID)) {
    return "local_id_representation_differs";
  }
  return "all_measured_paths_consistent";
}

function emit(operation, outcome, fields = {}) {
  process.stdout.write(
    `${JSON.stringify(createDiagnosticRecord(operation, outcome, fields))}\n`,
  );
}

function runDirect(executable, args) {
  return new Promise((resolve) => {
    const child = spawn(executable, args, {
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    const stdout = [];
    const stderr = [];
    child.stdout.on("data", (chunk) => stdout.push(Buffer.from(chunk)));
    child.stderr.on("data", (chunk) => stderr.push(Buffer.from(chunk)));
    child.once("error", (error) => {
      resolve({
        exitCode: null,
        signal: null,
        stdout: Buffer.concat(stdout),
        stderr: Buffer.concat([...stderr, Buffer.from(error.message)]),
        spawnError: true,
      });
    });
    child.once("close", (exitCode, signal) => {
      resolve({
        exitCode,
        signal,
        stdout: Buffer.concat(stdout),
        stderr: Buffer.concat(stderr),
        spawnError: false,
      });
    });
  });
}

function commandFailureFields(result) {
  return {
    exitCode: result.exitCode,
    signal: result.signal,
    stdoutBytes: result.stdout.length,
    stderrBytes: result.stderr.length,
    excerpt: sanitizeDiagnosticExcerpt(
      result.stderr.length > 0 ? result.stderr : result.stdout,
    ),
  };
}

async function collectDockerMetadata() {
  let complete = true;
  const versionResult = await runDirect("docker", [
    "version",
    "--format",
    "{{json .}}",
  ]).catch(() => null);
  if (!versionResult || versionResult.exitCode !== 0) {
    complete = false;
    emit(
      "docker_version",
      "failure",
      versionResult
        ? commandFailureFields(versionResult)
        : { excerpt: "Docker version command could not be started." },
    );
  } else {
    try {
      const version = JSON.parse(versionResult.stdout.toString("utf8"));
      emit("docker_version", "success", {
        clientVersion: version.Client?.Version ?? null,
        clientApiVersion: version.Client?.ApiVersion ?? null,
        serverVersion: version.Server?.Version ?? null,
        serverApiVersion: version.Server?.ApiVersion ?? null,
      });
    } catch (error) {
      complete = false;
      emit("docker_version", "failure", {
        excerpt: sanitizeDiagnosticExcerpt(error.message),
      });
    }
  }

  const infoResult = await runDirect("docker", [
    "info",
    "--format",
    "{{json .}}",
  ]).catch(() => null);
  if (!infoResult || infoResult.exitCode !== 0) {
    complete = false;
    emit(
      "docker_info",
      "failure",
      infoResult
        ? commandFailureFields(infoResult)
        : { excerpt: "Docker info command could not be started." },
    );
  } else {
    try {
      const info = JSON.parse(infoResult.stdout.toString("utf8"));
      const driverStatus = Array.isArray(info.DriverStatus)
        ? info.DriverStatus
        : [];
      emit("docker_info", "success", {
        storageDriver: info.Driver ?? null,
        driverStatus,
        architecture: info.Architecture ?? null,
        osType: info.OSType ?? null,
        containerdSnapshotter: JSON.stringify(driverStatus).includes(
          "io.containerd.snapshotter.v1",
        ),
      });
    } catch (error) {
      complete = false;
      emit("docker_info", "failure", {
        excerpt: sanitizeDiagnosticExcerpt(error.message),
      });
    }
  }
  return complete;
}

async function collectInventory(operation) {
  const result = await runDirect("docker", [
    "image",
    "ls",
    PLAYWRIGHT_REPOSITORY,
    "--no-trunc",
    "--digests",
    "--format",
    "{{json .}}",
  ]);
  if (result.exitCode !== 0) {
    emit(operation, "failure", commandFailureFields(result));
    return null;
  }
  try {
    const rows = parseDockerImageListing(result.stdout.toString("utf8"));
    emit(operation, "success", { matchingImagePresent: rows.length > 0, rows });
    return rows;
  } catch (error) {
    emit(operation, "failure", {
      excerpt: sanitizeDiagnosticExcerpt(error.message),
    });
    return null;
  }
}

async function inspectTarget(operation, candidate, target) {
  const result = await runDirect("docker", ["image", "inspect", target]);
  if (result.exitCode !== 0) {
    emit(operation, "failure", {
      candidate,
      target,
      ...commandFailureFields(result),
    });
    return { success: false };
  }
  try {
    const identity = parseDockerInspect(result.stdout.toString("utf8"));
    emit(operation, "success", { candidate, target, identity });
    return { success: true, identity };
  } catch (error) {
    emit(operation, "failure", {
      candidate,
      target,
      exitCode: result.exitCode,
      excerpt: sanitizeDiagnosticExcerpt(error.message),
    });
    return { success: false, parseFailure: true };
  }
}

async function collectRegistryEvidence() {
  const indexResult = await runDirect("docker", [
    "buildx",
    "imagetools",
    "inspect",
    "--raw",
    PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  ]);
  if (indexResult.exitCode !== 0) {
    emit("registry_index", "failure", commandFailureFields(indexResult));
    return { complete: false, identityMatches: null };
  }
  let descriptor;
  try {
    descriptor = selectLinuxAmd64Descriptor(
      indexResult.stdout.toString("utf8"),
    );
    emit("registry_index", "success", {
      reference: PLAYWRIGHT_BASE_IMAGE_REFERENCE,
      indexDigest: PLAYWRIGHT_IMAGE_DIGEST,
      linuxAmd64ManifestDigest: descriptor.digest,
      descriptorMediaType: descriptor.mediaType,
      descriptorSize: descriptor.size,
    });
  } catch (error) {
    emit("registry_index", "failure", {
      excerpt: sanitizeDiagnosticExcerpt(error.message),
    });
    return { complete: false, identityMatches: null };
  }

  const childReference = `${PLAYWRIGHT_REPOSITORY}@${descriptor.digest}`;
  const childResult = await runDirect("docker", [
    "buildx",
    "imagetools",
    "inspect",
    "--raw",
    childReference,
  ]);
  if (childResult.exitCode !== 0) {
    emit("registry_manifest", "failure", commandFailureFields(childResult));
    return { complete: false, identityMatches: null };
  }
  try {
    const config = extractManifestConfig(childResult.stdout.toString("utf8"));
    const identityMatches =
      config.configDigest === EXPECTED_LINUX_AMD64_IMAGE_ID;
    emit("registry_manifest", identityMatches ? "success" : "failure", {
      reference: childReference,
      ...config,
      expectedConfigDigest: EXPECTED_LINUX_AMD64_IMAGE_ID,
      identityMatches,
    });
    return { complete: true, identityMatches };
  } catch (error) {
    emit("registry_manifest", "failure", {
      excerpt: sanitizeDiagnosticExcerpt(error.message),
    });
    return { complete: false, identityMatches: null };
  }
}

async function main() {
  const metadataComplete = await collectDockerMetadata();
  const prePullInventory = await collectInventory("pre_pull_inventory");

  const pullResult = await runDirect("docker", [
    "image",
    "pull",
    `--platform=${TARGET_PLATFORM}`,
    PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  ]);
  const pullSucceeded = pullResult.exitCode === 0;
  emit("immutable_pull", pullSucceeded ? "success" : "failure", {
    exitCode: pullResult.exitCode,
    signal: pullResult.signal,
    stdoutBytes: pullResult.stdout.length,
    stderrBytes: pullResult.stderr.length,
    ...(pullSucceeded
      ? {}
      : {
          excerpt: sanitizeDiagnosticExcerpt(
            pullResult.stderr.length > 0
              ? pullResult.stderr
              : pullResult.stdout,
          ),
        }),
  });

  let postPullInventory = null;
  let compoundInspect = null;
  let repositoryDigestInspect = null;
  let expectedConfigInspect = null;
  let listedInspectionsComplete = true;

  if (pullSucceeded) {
    postPullInventory = await collectInventory("post_pull_inventory");
    compoundInspect = await inspectTarget(
      "inspect_candidate",
      "compound_ref",
      PLAYWRIGHT_BASE_IMAGE_REFERENCE,
    );
    repositoryDigestInspect = await inspectTarget(
      "inspect_candidate",
      "repository_digest",
      REPOSITORY_DIGEST_REFERENCE,
    );
    expectedConfigInspect = await inspectTarget(
      "inspect_candidate",
      "expected_config_id",
      EXPECTED_LINUX_AMD64_IMAGE_ID,
    );

    const listedIds = [
      ...new Set((postPullInventory ?? []).map((row) => row.imageId)),
    ].sort(compareCodeUnits);
    for (const imageId of listedIds) {
      const inspected = await inspectTarget(
        "inspect_listed_id",
        "listed_image_id",
        imageId,
      );
      listedInspectionsComplete &&= inspected.success;
    }
  }

  const registry = await collectRegistryEvidence();
  const listedImageIds = (postPullInventory ?? []).map((row) => row.imageId);
  const requiredEvidenceMissing = pullSucceeded
    ? !metadataComplete ||
      prePullInventory === null ||
      postPullInventory === null ||
      postPullInventory.length === 0 ||
      !compoundInspect ||
      compoundInspect.parseFailure ||
      !repositoryDigestInspect ||
      repositoryDigestInspect.parseFailure ||
      !expectedConfigInspect ||
      expectedConfigInspect.parseFailure ||
      !listedInspectionsComplete ||
      !registry.complete
    : false;
  const classification = classifyDiagnostic({
    pullSucceeded,
    registryIdentityMatches: registry.identityMatches,
    requiredEvidenceMissing,
    compoundInspect,
    repositoryDigestInspect,
    expectedConfigInspect,
    listedImageIds,
  });
  emit("summary", "observation", { classification });

  if (registry.identityMatches === false || requiredEvidenceMissing) {
    process.exitCode = 1;
  }
}

const entryPath = process.argv[1]
  ? pathToFileURL(path.resolve(process.argv[1])).href
  : null;
if (entryPath === import.meta.url) {
  main().catch((error) => {
    emit("script_crash", "failure", {
      excerpt: sanitizeDiagnosticExcerpt(error.message),
    });
    process.exitCode = 1;
  });
}

import { mkdir, mkdtemp, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { ImageValidationFailureV1 } from "../contracts.mjs";
import {
  cleanupContainerV1,
  cleanupImageTagV1,
  runWithOwnedRunRootV1,
} from "../host.mjs";

const roots = [];

afterEach(async () =>
  Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
  ),
);

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

async function makeParent() {
  const parent = await mkdtemp(path.join(os.tmpdir(), "phase5-owned-run-"));
  roots.push(parent);
  return { parent, basePath: path.join(parent, "base") };
}

describe("owned host run-root lifecycle", () => {
  const earlyFailures = [
    ["immediate post-ownership", "filesystem_path_failure", "filesystem"],
    ["sanitized context", "filesystem_write_failure", "build_context"],
    ["Docker CLI unavailable", "unsupported_environment", "oci_launcher"],
    ["Docker daemon unavailable", "unsupported_environment", "oci_launcher"],
    ["immutable base pull", "unsupported_environment", "base_image"],
    ["platform-aware base inspect", "unsupported_environment", "base_image"],
    ["base identity mismatch", "unsupported_environment", "base_image"],
    ["derived image build", "prepared_build_failure", "docker_build"],
    ["container launch", "unsupported_environment", "oci_launcher"],
  ];

  it.each(earlyFailures)(
    "removes the owned run root after %s failure",
    async (_name, code, stage) => {
      const { basePath } = await makeParent();
      const runId = "0123456789abcdef0123456789abcdef";
      const runRoot = path.join(basePath, runId);
      const primary = new ImageValidationFailureV1(code, stage, "primary");
      await expect(
        runWithOwnedRunRootV1({
          basePath,
          runId,
          operation: async (ownership) => {
            await mkdir(path.join(ownership.runRoot, "context"));
            throw primary;
          },
        }),
      ).rejects.toBe(primary);
      expect(await exists(runRoot)).toBe(false);
      expect(await exists(basePath)).toBe(true);
    },
  );

  it("removes the owned run root after success without deleting its base or sibling", async () => {
    const { basePath } = await makeParent();
    await mkdir(basePath, { recursive: true });
    const sibling = path.join(basePath, "ffffffffffffffffffffffffffffffff");
    await mkdir(sibling);
    const runId = "0123456789abcdef0123456789abcdef";
    const runRoot = path.join(basePath, runId);
    await expect(
      runWithOwnedRunRootV1({
        basePath,
        runId,
        operation: async () => "ok",
      }),
    ).resolves.toBe("ok");
    expect(await exists(runRoot)).toBe(false);
    expect(await exists(sibling)).toBe(true);
    expect(await exists(basePath)).toBe(true);
  });

  it("keeps the primary failure and records run-root cleanup only as secondary", async () => {
    const { basePath } = await makeParent();
    const primary = new ImageValidationFailureV1(
      "unsupported_environment",
      "oci_launcher",
      "primary",
    );
    let observed;
    try {
      await runWithOwnedRunRootV1({
        basePath,
        runId: "0123456789abcdef0123456789abcdef",
        operation: async () => {
          throw primary;
        },
        removeOwnedRunRoot: async () => {
          throw new Error("injected cleanup failure");
        },
      });
    } catch (error) {
      observed = error;
    }
    expect(observed).toBe(primary);
    expect(observed.secondaryFailures).toEqual([
      {
        code: "cleanup_failure",
        stage: "host_run_root",
        message: "The owned host run root could not be removed safely.",
      },
    ]);
  });

  it("returns cleanup_failure/host_run_root when cleanup is the sole failure", async () => {
    const { basePath } = await makeParent();
    await expect(
      runWithOwnedRunRootV1({
        basePath,
        runId: "0123456789abcdef0123456789abcdef",
        operation: async () => undefined,
        removeOwnedRunRoot: async () => {
          throw new Error("injected cleanup failure");
        },
      }),
    ).rejects.toMatchObject({
      code: "cleanup_failure",
      stage: "host_run_root",
    });
  });

  it("does not call Docker cleanup when no container or image tag was created", async () => {
    const calls = [];
    const run = async (...args) => calls.push(args);
    await cleanupContainerV1({ containerId: null }, run);
    await cleanupImageTagV1(
      { buildSucceeded: false, tag: "unused", derivedImageId: null },
      run,
    );
    expect(calls).toEqual([]);
  });
});

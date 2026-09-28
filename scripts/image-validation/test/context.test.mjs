import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  buildSanitizedContextV1,
  verifyContextExactSetsV1,
} from "../context.mjs";
import { discoverRepositoryRootV1 } from "../filesystem.mjs";
import {
  buildTask4ContextV1,
  readTask4ReferencedGoldenV1,
} from "../task4-context.mjs";

const roots = [];
afterEach(async () =>
  Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
  ),
);

describe("sanitized build contexts", () => {
  it.each(["prepare", "profile-probe"])(
    "constructs exact %s context sets",
    async (command) => {
      const temp = await mkdtemp(
        path.join(os.tmpdir(), "phase5-context-test-"),
      );
      roots.push(temp);
      const runRoot = path.join(temp, "run");
      await mkdir(runRoot);
      const result = await buildSanitizedContextV1({
        repoRoot: await discoverRepositoryRootV1(import.meta.url),
        runRoot,
        command,
      });
      expect(result.manifest.command).toBe(command);
      expect(result.manifest.profile).toBeNull();
      expect(result.contextFileSet).toContain("__phase5/build-context.json");
      expect(result.contextDirectorySet[0]).toBe(".");
      expect(
        JSON.parse(
          await readFile(
            path.join(result.contextRoot, "__phase5/build-context.json"),
            "utf8",
          ),
        ),
      ).toEqual(result.manifest);
    },
  );

  it("rejects extra files and empty directories", async () => {
    const temp = await mkdtemp(path.join(os.tmpdir(), "phase5-context-test-"));
    roots.push(temp);
    const runRoot = path.join(temp, "run");
    await mkdir(runRoot);
    const result = await buildSanitizedContextV1({
      repoRoot: await discoverRepositoryRootV1(import.meta.url),
      runRoot,
      command: "prepare",
    });
    await writeFile(path.join(result.contextRoot, "extra.txt"), "no");
    await expect(
      verifyContextExactSetsV1(
        result.contextRoot,
        result.contextFileSet,
        result.contextDirectorySet,
      ),
    ).rejects.toThrow(/exact-set/u);
    await rm(path.join(result.contextRoot, "extra.txt"));
    await mkdir(path.join(result.contextRoot, "empty"));
    await expect(
      verifyContextExactSetsV1(
        result.contextRoot,
        result.contextFileSet,
        result.contextDirectorySet,
      ),
    ).rejects.toThrow(/exact-set/u);
  });

  it("rejects unknown command construction", async () => {
    await expect(
      buildSanitizedContextV1({
        repoRoot: "x",
        runRoot: "y",
        command: "unknown",
      }),
    ).rejects.toThrow(/unsupported/u);
  });

  it("constructs the update context with exact profile/resource/fixture inputs and no goldens", async () => {
    const temp = await mkdtemp(path.join(os.tmpdir(), "phase5-context-test-"));
    roots.push(temp);
    const runRoot = path.join(temp, "run");
    await mkdir(runRoot);
    const result = await buildTask4ContextV1({
      repoRoot: await discoverRepositoryRootV1(import.meta.url),
      runRoot,
      command: "update",
    });
    expect(result.manifest.profile.profileId).toBe("linux-x64-726837e5b87a");
    expect(result.contextFileSet).toContain(
      "test/image-output-validation/fixtures/registry.json",
    );
    expect(
      result.contextFileSet.some((entry) => entry.includes("/goldens/")),
    ).toBe(false);
  });

  it("maps a missing referenced golden to golden_missing/profile_bootstrap", async () => {
    const temp = await mkdtemp(path.join(os.tmpdir(), "phase5-context-test-"));
    roots.push(temp);
    await mkdir(path.join(temp, "goldens"));
    await expect(
      readTask4ReferencedGoldenV1(temp, "goldens/missing.png"),
    ).rejects.toMatchObject({
      code: "golden_missing",
      stage: "profile_bootstrap",
    });
  });
});

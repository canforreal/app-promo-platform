import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import {
  assertImageInspectionV1,
  baseInspectArgsV1,
  buildArgsV1,
  containerInspectArgsV1,
  containerKillArgsV1,
  containerRemoveArgsV1,
  containerStopArgsV1,
  imageTagRemoveArgsV1,
  pullArgsV1,
  runArgsV1,
} from "../docker.mjs";
import { discoverRepositoryRootV1 } from "../filesystem.mjs";
import { verifyBaseImageV1 } from "../host.mjs";
import { PLAYWRIGHT_BASE_IMAGE_REFERENCE } from "../constants.mjs";

const expectedBaseId =
  "sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7";

const manifest = {
  command: "prepare",
  buildContextSha256: "a".repeat(64),
  repositorySourceIdentitySha256: "b".repeat(64),
  environmentBootstrapSha256: "c".repeat(64),
};

describe("Docker direct argv and Dockerfile boundaries", () => {
  it("uses exact pull/build/runtime isolation argv", () => {
    expect(pullArgsV1()).toEqual([
      "image",
      "pull",
      "--platform=linux/amd64",
      PLAYWRIGHT_BASE_IMAGE_REFERENCE,
    ]);
    expect(baseInspectArgsV1()).toEqual(["image", "inspect", expectedBaseId]);
    expect(pullArgsV1()).toContain("--platform=linux/amd64");
    expect(baseInspectArgsV1()).not.toContain("--platform=linux/amd64");
    expect(pullArgsV1().at(-1)).toContain("v1.63.0-noble@sha256:");
    expect(baseInspectArgsV1().at(-1)).toBe(expectedBaseId);
    expect(baseInspectArgsV1().at(-1)).not.toContain("v1.63.0-noble");
    const build = buildArgsV1({
      contextRoot: "C:/safe/context",
      runRoot: "C:/safe/run",
      runId: "0".repeat(32),
      manifest,
    });
    expect(build.slice(0, 4)).toEqual([
      "buildx",
      "build",
      "--platform=linux/amd64",
      "--load",
    ]);
    expect(build.at(-1)).toBe("C:/safe/context");
    const run = runArgsV1({
      derivedImageId: `sha256:${"d".repeat(64)}`,
      runId: "0".repeat(32),
      cidfile: "C:/safe/cid",
    });
    expect(run).toContain("--network=none");
    expect(run).toContain("--read-only");
    expect(run).not.toContain("--rm");
    expect(run.some((arg) => arg.startsWith("--user"))).toBe(false);
    expect(containerInspectArgsV1("cid")).toEqual([
      "container",
      "inspect",
      "cid",
    ]);
    expect(containerStopArgsV1("cid")).toEqual([
      "container",
      "stop",
      "--time=5",
      "cid",
    ]);
    expect(containerKillArgsV1("cid")).toEqual(["container", "kill", "cid"]);
    expect(containerRemoveArgsV1("cid")).toEqual(["container", "rm", "cid"]);
    expect(imageTagRemoveArgsV1("tag")).toEqual(["image", "rm", "tag"]);
  });

  it("uses the selected immutable-reference object as the sole base-image proof", () => {
    const expectedId = `sha256:${"b".repeat(64)}`;
    expect(
      assertImageInspectionV1(
        [
          {
            Id: expectedId,
            Os: "linux",
            Architecture: "amd64",
            RepoDigests: ["diagnostic-only@example"],
          },
        ],
        expectedId,
      ),
    ).toMatchObject({ Id: expectedId, Os: "linux", Architecture: "amd64" });
    expect(() =>
      assertImageInspectionV1(
        [
          {
            Id: `sha256:${"c".repeat(64)}`,
            Os: "linux",
            Architecture: "amd64",
          },
        ],
        expectedId,
      ),
    ).toThrow(/identity/u);
    expect(() =>
      assertImageInspectionV1(
        [{ Id: expectedId, Os: "windows", Architecture: "amd64" }],
        expectedId,
      ),
    ).toThrow(/identity/u);
    expect(() =>
      assertImageInspectionV1(
        [{ Id: expectedId, Os: "linux", Architecture: "arm64" }],
        expectedId,
      ),
    ).toThrow(/identity/u);
    expect(() =>
      assertImageInspectionV1(
        [
          { Id: expectedId, Os: "linux", Architecture: "amd64" },
          { Id: expectedId, Os: "linux", Architecture: "amd64" },
        ],
        expectedId,
      ),
    ).toThrow(/exactly one/u);
  });

  it("maps launcher and base-image preflight failures to their exact stages", async () => {
    const successCalls = [];
    const success = async (_executable, args) => {
      successCalls.push(args);
      if (args[0] === "version") return { stdout: Buffer.alloc(0) };
      if (args[1] === "pull") return { stdout: Buffer.alloc(0) };
      return {
        stdout: Buffer.from(
          JSON.stringify([
            {
              Id: expectedBaseId,
              Os: "linux",
              Architecture: "amd64",
              RepoDigests: [],
            },
          ]),
        ),
      };
    };
    await expect(verifyBaseImageV1(success)).resolves.toBeUndefined();
    expect(successCalls).toEqual([
      ["version"],
      pullArgsV1(),
      baseInspectArgsV1(),
    ]);
    expect(successCalls[1]).not.toContain(expectedBaseId);
    expect(successCalls[2]).toEqual(["image", "inspect", expectedBaseId]);

    await expect(
      verifyBaseImageV1(async () => {
        throw new Error("unavailable");
      }),
    ).rejects.toMatchObject({
      code: "unsupported_environment",
      stage: "oci_launcher",
    });

    await expect(
      verifyBaseImageV1(async (_executable, args) => {
        if (args[0] === "version") return { stdout: Buffer.alloc(0) };
        throw new Error("base failure");
      }),
    ).rejects.toMatchObject({
      code: "unsupported_environment",
      stage: "base_image",
    });

    await expect(
      verifyBaseImageV1(async (_executable, args) => {
        if (args[0] === "version" || args[1] === "pull")
          return { stdout: Buffer.alloc(0) };
        throw new Error("inspect failure");
      }),
    ).rejects.toMatchObject({
      code: "unsupported_environment",
      stage: "base_image",
    });

    await expect(
      verifyBaseImageV1(async (_executable, args) => {
        if (args[0] === "version" || args[1] === "pull")
          return { stdout: Buffer.alloc(0) };
        return {
          stdout: Buffer.from(
            JSON.stringify([
              {
                Id: `sha256:${"0".repeat(64)}`,
                Os: "linux",
                Architecture: "amd64",
              },
            ]),
          ),
        };
      }),
    ).rejects.toMatchObject({
      code: "unsupported_environment",
      stage: "base_image",
    });
  });

  it("never bypasses a failed immutable pull with a pre-existing expected ID", async () => {
    const calls = [];
    await expect(
      verifyBaseImageV1(async (_executable, args) => {
        calls.push(args);
        if (args[0] === "version") return { stdout: Buffer.alloc(0) };
        if (args[1] === "pull") throw new Error("immutable pull failed");
        return {
          stdout: Buffer.from(
            JSON.stringify([
              {
                Id: expectedBaseId,
                Os: "linux",
                Architecture: "amd64",
              },
            ]),
          ),
        };
      }),
    ).rejects.toMatchObject({
      code: "unsupported_environment",
      stage: "base_image",
    });
    expect(calls).toEqual([["version"], pullArgsV1()]);
    expect(calls).not.toContainEqual(baseInspectArgsV1());
  });

  it("has exactly one networked install RUN and network-none later RUNs", async () => {
    const root = await discoverRepositoryRootV1(import.meta.url);
    const dockerfile = await readFile(
      `${root}/scripts/image-validation/Validation.Dockerfile`,
      "utf8",
    );
    expect(dockerfile.match(/^RUN --network=default /gmu)).toHaveLength(1);
    const runs = dockerfile.match(/^RUN .*$/gmu) ?? [];
    expect(
      runs
        .slice(runs.findIndex((line) => line.includes("--network=default")) + 1)
        .every((line) => line.startsWith("RUN --network=none ")),
    ).toBe(true);
    expect(dockerfile).not.toMatch(/playwright install|\bUSER\b/u);
    expect(dockerfile).toContain(
      'ENTRYPOINT ["node", "/workspace/repo/scripts/image-validation/runtime.mjs"]',
    );
  });

  it("keeps profile-probe browser failure ownership disjoint", async () => {
    const root = await discoverRepositoryRootV1(import.meta.url);
    const runtime = await readFile(
      `${root}/scripts/image-validation/runtime.mjs`,
      "utf8",
    );
    expect(runtime).toContain(
      'probe ? "profile_probe" : "browser_installation"',
    );
    expect(runtime).toContain('"browser_installation_failure"');
    expect(runtime).toContain('probe ? "profile_probe" : "browser_launch"');
    expect(runtime).toContain('"browser_launch_failure"');
    expect(runtime).toContain('"unsupported_environment"');
    expect(runtime).toContain('"profile_probe"');
  });
});

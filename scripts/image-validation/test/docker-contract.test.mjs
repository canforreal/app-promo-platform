import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import {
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
      expect.stringContaining("@sha256:"),
    ]);
    expect(baseInspectArgsV1()).toEqual([
      "image",
      "inspect",
      expect.stringMatching(/^sha256:/u),
    ]);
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

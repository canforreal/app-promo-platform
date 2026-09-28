import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  buildSanitizedContextV1,
  verifyContextExactSetsV1,
  verifyContextFileIdentitiesV1,
} from "../context.mjs";
import {
  FAILURE_CODES,
  FAILURE_STAGES,
  PLAYWRIGHT_BASE_IMAGE_REFERENCE,
  PLAYWRIGHT_IMAGE_DIGEST,
  PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST,
  PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST,
} from "../constants.mjs";
import {
  canonicalJsonBytesV1,
  createFailureV1,
  ImageValidationFailureV1,
  parseSourceFilesManifestV1,
  sha256HexV1,
} from "../contracts.mjs";
import {
  assertImageInspectionV1,
  baseInspectArgsV1,
  imageLabelsV1,
  pullArgsV1,
  runArgsV1,
} from "../docker.mjs";
import {
  browserChildEnvironmentV1,
  isAllowedValidationRequestUrlV1,
  nextChildEnvironmentV1,
  parseRuntimeFailureLinesV1,
  serializeRuntimeFailureLineV1,
} from "../hardening.mjs";
import {
  assertOwnedExchangeRootV1,
  cleanupContainerV1,
  cleanupImageTagV1,
  runWithOwnedRunRootV1,
  verifyBaseImageV1,
  verifyContainerOwnershipV1,
} from "../host.mjs";
import {
  createOwnedRunRootV1,
  removeOwnedRunRootV1,
  validateSourcePathV1,
} from "../filesystem.mjs";

const roots = [];
afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
  );
});

async function minimalRepository(files) {
  const root = await mkdtemp(path.join(os.tmpdir(), "phase5-task5-context-"));
  roots.push(root);
  await mkdir(path.join(root, "scripts/image-validation"), { recursive: true });
  await mkdir(path.join(root, "test/image-output-validation"), {
    recursive: true,
  });
  await writeFile(
    path.join(root, "scripts/image-validation/source-files.json"),
    `${JSON.stringify({ version: 1, files }, null, 2)}\n`,
  );
  await writeFile(
    path.join(root, "test/image-output-validation/environment-bootstrap.json"),
    `${JSON.stringify({
      version: 1,
      platform: "linux",
      arch: "x64",
      playwrightVersion: "1.63.0",
      linuxContainerImage: {
        repository: "mcr.microsoft.com/playwright",
        tag: "v1.63.0-noble",
        digest:
          "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27",
      },
      linuxAmd64ManifestDigest:
        "sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7",
      linuxAmd64ConfigDigest:
        "sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35",
      locale: "en-US",
      timezone: "UTC",
      deviceScaleFactor: 1,
      rasterContractId: "pw-1.63.0-noble-amd64-v1",
    })}\n`,
  );
  return root;
}

describe("Task 5 source and context isolation", () => {
  it("keeps unlisted secret-like files invisible", async () => {
    const repoRoot = await minimalRepository([
      "scripts/image-validation/allowed.mjs",
    ]);
    await writeFile(
      path.join(repoRoot, "scripts/image-validation/allowed.mjs"),
      "export {};\n",
    );
    await writeFile(path.join(repoRoot, ".env.task5-secret"), "SECRET=value\n");
    const runRoot = path.join(repoRoot, "run");
    await mkdir(runRoot);
    const context = await buildSanitizedContextV1({
      repoRoot,
      runRoot,
      command: "prepare",
    });
    expect(context.contextFileSet).not.toContain(".env.task5-secret");
    expect(
      context.sourceIdentity.files.some(
        (entry) => entry.path === ".env.task5-secret",
      ),
    ).toBe(false);
  });

  it("rejects the complete secret, forbidden-root, and path mutation matrix", () => {
    const manifest = (files) =>
      Buffer.from(`${JSON.stringify({ version: 1, files })}\n`);
    for (const files of [
      ["scripts/image-validation/a.mjs", "scripts/image-validation/a.mjs"],
      ["scripts/image-validation/z.mjs", "scripts/image-validation/a.mjs"],
    ]) {
      expect(() => parseSourceFilesManifestV1(manifest(files))).toThrow();
    }
    for (const sourcePath of [
      "apps/web/.env",
      "apps/web/.env.local",
      "apps/web/.env.production",
      "apps/web/.env.production.local",
      "apps/web/.env.development",
      "apps/web/.env.development.local",
      "apps/web/.env.test",
      "apps/web/.env.test.local",
      "apps/web/.npmrc",
      "apps/web/.netrc",
      "apps/web/.git-credentials",
      "apps/web/id_rsa",
      "apps/web/id_dsa",
      "apps/web/id_ecdsa",
      "apps/web/id_ed25519",
      "apps/web/private.pem",
      "apps/web/private.key",
      "apps/web/private.p12",
      "apps/web/private.pfx",
      "apps/web/private.jks",
      "apps/web/private.keystore",
      "apps/web/credentials.json",
      "apps/web/credentials.local.json",
      "apps/web/service-account.json",
      "apps/web/service-account.prod.json",
      "apps/web/service_account.json",
      "apps/web/service_account.prod.json",
      "apps/web/.git/config",
      "apps/web/node_modules/secret.mjs",
      "apps/web/.next/build.json",
      "apps/web/dist/output.js",
      "apps/web/coverage/data.json",
      "apps/web/.turbo/cache.json",
      "apps/web/.artifacts/result.json",
      "apps/web/NODE_MODULES/secret.mjs",
      "docs/not-an-allowed-root.md",
      "C:/secret.txt",
      "/absolute.txt",
      "../secret.txt",
      "apps/web/./file.ts",
      "apps/web//file.ts",
      "apps/web/../file.ts",
    ])
      expect(() => validateSourcePathV1(sourcePath)).toThrow();
  });

  it("detects exact-set and post-copy identity tamper", async () => {
    const repoRoot = await minimalRepository([
      "scripts/image-validation/allowed.mjs",
    ]);
    await writeFile(
      path.join(repoRoot, "scripts/image-validation/allowed.mjs"),
      "export {};\n",
    );
    const runRoot = path.join(repoRoot, "run");
    await mkdir(runRoot);
    const context = await buildSanitizedContextV1({
      repoRoot,
      runRoot,
      command: "prepare",
    });
    await writeFile(
      path.join(context.contextRoot, "scripts/image-validation/allowed.mjs"),
      "tampered\n",
    );
    await expect(
      verifyContextFileIdentitiesV1(
        context.contextRoot,
        context.manifest.files,
      ),
    ).rejects.toThrow(/identity/u);
  });

  it("rejects missing, extra, byte-length, symlink and non-regular context mutations", async () => {
    const repoRoot = await minimalRepository([
      "scripts/image-validation/allowed.mjs",
    ]);
    await writeFile(
      path.join(repoRoot, "scripts/image-validation/allowed.mjs"),
      "export {};\n",
    );
    const runRoot = path.join(repoRoot, "run");
    await mkdir(runRoot);
    const context = await buildSanitizedContextV1({
      repoRoot,
      runRoot,
      command: "prepare",
    });
    const target = path.join(
      context.contextRoot,
      "scripts/image-validation/allowed.mjs",
    );
    await rm(target);
    await expect(
      verifyContextFileIdentitiesV1(
        context.contextRoot,
        context.manifest.files,
      ),
    ).rejects.toThrow();
    await writeFile(target, "x");
    await expect(
      verifyContextFileIdentitiesV1(
        context.contextRoot,
        context.manifest.files,
      ),
    ).rejects.toThrow(/identity/u);

    await rm(target);
    await mkdir(target);
    await expect(
      verifyContextFileIdentitiesV1(
        context.contextRoot,
        context.manifest.files,
      ),
    ).rejects.toThrow(/file type/u);

    await rm(target, { recursive: true });
    if (process.platform !== "win32") {
      const linkTarget = path.join(path.dirname(target), "link-target.mjs");
      await writeFile(linkTarget, "export {};\n");
      await symlink("link-target.mjs", target, "file");
      await expect(
        verifyContextFileIdentitiesV1(
          context.contextRoot,
          context.manifest.files,
        ),
      ).rejects.toThrow(/file type/u);
      await expect(
        verifyContextExactSetsV1(
          context.contextRoot,
          context.contextFileSet,
          context.contextDirectorySet,
        ),
      ).rejects.toThrow(/redirected entry/u);
      await rm(target);
      await rm(linkTarget);
    }
    await writeFile(target, "export {};\n");
    await writeFile(path.join(context.contextRoot, "extra.txt"), "x");
    await expect(
      verifyContextExactSetsV1(
        context.contextRoot,
        context.contextFileSet,
        context.contextDirectorySet,
      ),
    ).rejects.toThrow(/exact-set/u);
  });
});

describe("Task 5 runtime framing and environment", () => {
  it.each([
    ["browser_resource_failure", "external_request"],
    ["cleanup_failure", "resource_quiescence"],
    ["renderer_failure", "renderer"],
  ])("round-trips canonical %s/%s raw failure bytes", (code, stage) => {
    const value = createFailureV1(code, stage, "Sanitized failure.");
    const bytes = serializeRuntimeFailureLineV1(value);
    expect(bytes.equals(Buffer.from(bytes.toString("utf8"), "utf8"))).toBe(
      true,
    );
    expect(bytes.toString("utf8")).toBe(
      `{"code":"${code}","message":"Sanitized failure.","stage":"${stage}"}\n`,
    );
    expect(parseRuntimeFailureLinesV1(bytes)).toEqual([
      { code, message: "Sanitized failure.", stage },
    ]);
  });

  it("rejects noncanonical permutations, missing/unknown keys, prose and extra LF", () => {
    const lines = [
      '{"code":"cleanup_failure","stage":"resource_quiescence","message":"x"}\n',
      '{"message":"x","code":"cleanup_failure","stage":"resource_quiescence"}\n',
      '{"code":"cleanup_failure","stage":"resource_quiescence"}\n',
      '{"code":"cleanup_failure","message":"x","stage":"resource_quiescence","unknown":true}\n',
      'prefix {"code":"cleanup_failure","message":"x","stage":"resource_quiescence"}\n',
      '{"code":"cleanup_failure","message":"x","stage":"resource_quiescence"}\n\n',
    ];
    for (const line of lines)
      expect(parseRuntimeFailureLinesV1(Buffer.from(line))).toBeNull();
  });

  it("constructs exact child environments without hostile parent leakage", () => {
    const hostile = {
      HTTP_PROXY: "secret",
      HTTPS_PROXY: "secret",
      ALL_PROXY: "secret",
      NO_PROXY: "secret",
      NODE_OPTIONS: "--inspect",
      NEXT_HOSTILE: "secret",
      NEXT_PUBLIC_HOSTILE: "secret",
      APP_HOSTILE: "secret",
      npm_config_hostile: "secret",
      npm_command: "secret",
      npm_config_user_agent: "secret",
      PNPM_HOME: "secret",
      PNPM_PACKAGE_NAME: "secret",
    };
    const parent = { ...hostile, PATH: "/canonical/bin" };
    const next = nextChildEnvironmentV1(parent.PATH);
    const browser = browserChildEnvironmentV1(parent.PATH);
    for (const key of Object.keys(hostile)) {
      expect(next).not.toHaveProperty(key);
      expect(browser).not.toHaveProperty(key);
    }
    expect(next).toMatchObject({
      PATH: "/canonical/bin",
      LANG: "C.UTF-8",
      LC_ALL: "C.UTF-8",
      TZ: "UTC",
    });
    expect(browser).toMatchObject({
      PATH: "/canonical/bin",
      LANG: "C.UTF-8",
      LC_ALL: "C.UTF-8",
      TZ: "UTC",
    });
  });
});

describe("Task 5 identity, isolation, and cleanup ownership", () => {
  const manifest = {
    command: "validate",
    buildContextSha256: "a".repeat(64),
    repositorySourceIdentitySha256: "b".repeat(64),
    environmentBootstrapSha256: "c".repeat(64),
  };

  it("freezes exact runtime isolation without forbidden mounts or user override", () => {
    const args = runArgsV1({
      derivedImageId: `sha256:${"d".repeat(64)}`,
      runId: "0".repeat(32),
      cidfile: "C:/safe/container.cid",
    });
    expect(args).toContain("--init");
    expect(args).toContain("--network=none");
    expect(args).toContain("--read-only");
    expect(args).toContain("--shm-size=1gb");
    expect(args).toContain("--tmpfs=/tmp:rw,nosuid,nodev,size=512m");
    expect(
      args.some((arg) =>
        /--privileged|--ipc=host|--user|docker\.sock/u.test(arg),
      ),
    ).toBe(false);
  });

  it("requires exact image identity and the closed Phase 5 label set", () => {
    const id = `sha256:${"d".repeat(64)}`;
    const labels = imageLabelsV1(manifest);
    expect(
      assertImageInspectionV1(
        [
          {
            Id: id,
            Os: "linux",
            Architecture: "amd64",
            Config: { Labels: labels },
          },
        ],
        id,
        labels,
      ),
    ).toMatchObject({ Id: id });
    expect(() =>
      assertImageInspectionV1(
        [
          {
            Id: id,
            Os: "linux",
            Architecture: "amd64",
            Config: {
              Labels: {
                ...labels,
                "com.app-promo.image-validation.extra": "x",
              },
            },
          },
        ],
        id,
        labels,
      ),
    ).toThrow(/unknown/u);
  });

  it("never cleans a foreign container or foreign run tag", async () => {
    const calls = [];
    const id = `sha256:${"d".repeat(64)}`;
    const ownership = {
      containerId: "1".repeat(64),
      runId: "0".repeat(32),
      derivedImageId: id,
      expectedImageLabels: imageLabelsV1(manifest),
    };
    await expect(
      cleanupContainerV1(ownership, async (_exe, args) => {
        calls.push(args);
        return {
          stdout: Buffer.from(
            JSON.stringify([
              {
                Id: "2".repeat(64),
                Name: `/app-promo-image-validation-${ownership.runId}`,
                Image: id,
                Config: { Image: id, Labels: ownership.expectedImageLabels },
                State: { Running: false },
              },
            ]),
          ),
        };
      }),
    ).rejects.toThrow(/ownership/u);
    expect(calls.some((args) => ["stop", "kill", "rm"].includes(args[1]))).toBe(
      false,
    );

    const imageCalls = [];
    await expect(
      cleanupImageTagV1(
        { buildSucceeded: true, tag: "owned:tag", derivedImageId: id },
        async (_exe, args) => {
          imageCalls.push(args);
          return {
            stdout: Buffer.from(
              JSON.stringify([
                {
                  Id: `sha256:${"e".repeat(64)}`,
                  Os: "linux",
                  Architecture: "amd64",
                },
              ]),
            ),
          };
        },
      ),
    ).rejects.toThrow();
    expect(imageCalls).toHaveLength(1);
  });

  it("rejects every runA/runB cross-ownership dimension", async () => {
    const imageA = `sha256:${"a".repeat(64)}`;
    const imageB = `sha256:${"b".repeat(64)}`;
    const runA = "a".repeat(32);
    const runB = "b".repeat(32);
    const labelsA = imageLabelsV1(manifest);
    const ownershipA = {
      containerId: "1".repeat(64),
      runId: runA,
      derivedImageId: imageA,
      expectedImageLabels: labelsA,
    };
    const validA = {
      Id: ownershipA.containerId,
      Name: `/app-promo-image-validation-${runA}`,
      Image: imageA,
      Config: {
        Image: imageA,
        Labels: {
          ...labelsA,
          "com.app-promo.image-validation.run-id": runA,
          "com.app-promo.image-validation.derived-image-id": imageA,
        },
      },
    };
    expect(() => verifyContainerOwnershipV1(validA, ownershipA)).not.toThrow();
    for (const foreign of [
      { ...validA, Id: "2".repeat(64) },
      { ...validA, Name: `/app-promo-image-validation-${runB}` },
      { ...validA, Image: imageB },
      { ...validA, Config: { ...validA.Config, Image: imageB } },
      {
        ...validA,
        Config: {
          ...validA.Config,
          Labels: {
            ...validA.Config.Labels,
            "com.app-promo.image-validation.run-id": runB,
          },
        },
      },
    ])
      expect(() => verifyContainerOwnershipV1(foreign, ownershipA)).toThrow(
        /ownership/u,
      );

    const parent = await mkdtemp(path.join(os.tmpdir(), "phase5-two-run-"));
    roots.push(parent);
    const ownedA = await createOwnedRunRootV1(path.join(parent, "base"), runA);
    const ownedB = await createOwnedRunRootV1(path.join(parent, "base"), runB);
    await expect(
      removeOwnedRunRootV1({ ...ownedA, runId: runB }),
    ).rejects.toThrow(/ownership/u);
    expect(() =>
      assertOwnedExchangeRootV1(
        ownedA.runRoot,
        path.join(ownedB.runRoot, "exchange"),
      ),
    ).toThrow(/ownership/u);
    await removeOwnedRunRootV1(ownedA);
    await removeOwnedRunRootV1(ownedB);
  });

  it("runs owned top-level cleanup across the complete abnormal lifecycle matrix", async () => {
    const points = [
      "before-docker-spawn",
      "spawn-before-cid",
      "invalid-cidfile",
      "cid-before-ownership-proof",
      "ownership-before-server-spawn",
      "server-readiness",
      "browser-launch-context",
      "fixture-initialize",
      "render",
      "external-request",
      "encode-decode",
      "transfer-verification",
      "writeback",
      "resource-quiescence",
    ];
    for (const point of points) {
      const primary = new ImageValidationFailureV1(
        "renderer_failure",
        "renderer",
        point,
      );
      const calls = [];
      await expect(
        runWithOwnedRunRootV1({
          basePath: "C:/owned-base",
          runId: "a".repeat(32),
          createOwnedRunRoot: async () => ({
            basePath: "C:/owned-base",
            runRoot: "C:/owned-base/owned-run",
            runId: "a".repeat(32),
          }),
          operation: async () => {
            calls.push(`operation:${point}`);
            throw primary;
          },
          removeOwnedRunRoot: async () => {
            calls.push(`cleanup:${point}`);
          },
        }),
      ).rejects.toBe(primary);
      expect(calls).toEqual([`operation:${point}`, `cleanup:${point}`]);
      expect(primary.secondaryFailures).toBeUndefined();
    }

    const successCalls = [];
    await expect(
      runWithOwnedRunRootV1({
        basePath: "C:/owned-base",
        runId: "b".repeat(32),
        createOwnedRunRoot: async () => ({
          basePath: "C:/owned-base",
          runRoot: "C:/owned-base/owned-run",
          runId: "b".repeat(32),
        }),
        operation: async () => {
          successCalls.push("operation");
          return "complete";
        },
        removeOwnedRunRoot: async () => {
          successCalls.push("cleanup");
        },
      }),
    ).resolves.toBe("complete");
    expect(successCalls).toEqual(["operation", "cleanup"]);
  });

  it("allows only loopback validation HTTP(S) and non-network schemes", () => {
    expect(isAllowedValidationRequestUrlV1("http://127.0.0.1:43175/a")).toBe(
      true,
    );
    expect(isAllowedValidationRequestUrlV1("data:text/plain,ok")).toBe(true);
    expect(isAllowedValidationRequestUrlV1("https://example.invalid/x")).toBe(
      false,
    );
    expect(isAllowedValidationRequestUrlV1("http://127.0.0.1:43176/x")).toBe(
      false,
    );
  });

  it("accepts only canonical closed failure envelopes and redacts malformed output", () => {
    const value = {
      code: "browser_resource_failure",
      stage: "external_request",
      message: "An external browser request was rejected.",
    };
    const bytes = Buffer.from(
      `${canonicalJsonBytesV1(value).toString("utf8")}\n`,
    );
    expect(parseRuntimeFailureLinesV1(bytes)).toEqual([value]);
    expect(
      parseRuntimeFailureLinesV1(
        Buffer.from(`${JSON.stringify({ ...value, secret: "x" })}\n`),
      ),
    ).toBeNull();
    expect(
      parseRuntimeFailureLinesV1(
        Buffer.from(`${JSON.stringify({ ...value, code: "unknown" })}\n`),
      ),
    ).toBeNull();
    expect(
      parseRuntimeFailureLinesV1(Buffer.from(`${JSON.stringify(value)}\r\n`)),
    ).toBeNull();
    expect(PLAYWRIGHT_BASE_IMAGE_REFERENCE).toContain("@sha256:");
  });
});

describe("Task 5 canonical matrix, CI, and immutable evidence", () => {
  it("keeps base proof sequence-bound to immutable pull then compound-reference inspect", async () => {
    expect(pullArgsV1()).toEqual([
      "image",
      "pull",
      "--platform=linux/amd64",
      PLAYWRIGHT_BASE_IMAGE_REFERENCE,
    ]);
    expect(baseInspectArgsV1()).toEqual([
      "image",
      "inspect",
      PLAYWRIGHT_BASE_IMAGE_REFERENCE,
    ]);
    expect(baseInspectArgsV1()).not.toContain("--platform=linux/amd64");
    expect(PLAYWRIGHT_IMAGE_DIGEST).toBe(
      "sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27",
    );
    expect(PLAYWRIGHT_LINUX_AMD64_MANIFEST_DIGEST).toBe(
      "sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7",
    );
    expect(PLAYWRIGHT_LINUX_AMD64_CONFIG_DIGEST).toBe(
      "sha256:2c1f4e0fd6450f43ddb46d60c2a6df30855a8588e165b1f2559fb0eda8d7ff35",
    );
    const calls = [];
    await expect(
      verifyBaseImageV1(async (_executable, args) => {
        calls.push(args);
        if (args[0] === "version") return { stdout: Buffer.alloc(0) };
        throw new Error("immutable pull failed");
      }),
    ).rejects.toMatchObject({
      code: "unsupported_environment",
      stage: "base_image",
    });
    expect(calls).toEqual([["version"], pullArgsV1()]);
    expect(calls).not.toContainEqual(baseInspectArgsV1());
  });

  it("keeps typecheck clean-checkout safe through dependency builds", async () => {
    const turbo = JSON.parse(
      await readFile(path.resolve("turbo.json"), "utf8"),
    );
    expect(turbo.tasks.build.dependsOn).toEqual(["^build"]);
    expect(turbo.tasks.typecheck.dependsOn).toEqual(["^build", "^typecheck"]);

    const workflow = await readFile(
      path.resolve(".github/workflows/ci.yml"),
      "utf8",
    );
    expect(workflow).toContain(
      "- name: Typecheck\n        run: pnpm typecheck",
    );
    expect(workflow).toContain(
      "- name: Build all workspaces\n        run: pnpm build",
    );
    expect(workflow).not.toContain("image:validate:update");
  });

  it("keeps the canonical failure matrix symmetric with the closed unions", async () => {
    const architecture = await readFile(
      path.resolve("docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md"),
      "utf8",
    );
    const matrixStart = architecture.indexOf(
      "| Operation | Command/phase scope | Primary code | Stage |",
    );
    const matrixEnd = architecture.indexOf("\n\n", matrixStart);
    const matrix = architecture.slice(matrixStart, matrixEnd);
    const rows = [
      ...matrix.matchAll(
        /^\| [^\n]+ \| [^\n]+ \| `([^`]+)` \| `([^`]+)` \|[^\n]*$/gmu,
      ),
    ];
    const codes = new Set(rows.map((match) => match[1]));
    const stages = new Set(rows.map((match) => match[2]));
    expect([...codes].sort()).toEqual([...FAILURE_CODES].sort());
    expect([...stages].sort()).toEqual([...FAILURE_STAGES].sort());
  });

  it("binds every operation family to exercised production paths and precedence proofs", async () => {
    const architecture = await readFile(
      path.resolve("docs/architecture/LOCAL_TEST_IMAGE_OUTPUT_VALIDATION.md"),
      "utf8",
    );
    const evidence = [
      {
        operationId: "repository/source/context",
        operation: "source-files manifest discovery and exact set",
        source: "scripts/image-validation/context.mjs",
        sourceMarkers: [
          "buildSanitizedContextV1",
          "verifyContextFileIdentitiesV1",
        ],
        test: "scripts/image-validation/test/task5-hardening.test.mjs",
        testMarkers: ["post-copy identity tamper", "non-regular context"],
        precedenceClass: "primary",
      },
      {
        operationId: "base/derived/oci/CID ownership",
        operation: "container CID/name/image/full-label ownership",
        source: "scripts/image-validation/host.mjs",
        sourceMarkers: ["verifyBaseImageV1", "verifyContainerOwnershipV1"],
        test: "scripts/image-validation/test/task5-hardening.test.mjs",
        testMarkers: ["closed Phase 5 label set", "runA/runB"],
        precedenceClass: "primary",
      },
      {
        operationId: "bootstrap/profile/resource/fixture/golden",
        operation: "resource manifest and byte integrity",
        source: "scripts/image-validation/task4-context.mjs",
        sourceMarkers: ["collectTask4InputsV1", "parseProfileRegistryV1"],
        test: "scripts/image-validation/test/task3-catalog.test.mjs",
        testMarkers: ["validates exact resources", "rejects unknown profile"],
        precedenceClass: "primary",
      },
      {
        operationId: "server/browser/page/external request",
        operation: "intercepted external HTTP(S) request",
        source: "scripts/image-validation/runtime.mjs",
        sourceMarkers: ["waitForReadinessV1", "externalRequestFailureV1"],
        test: "scripts/image-validation/test/task5-live-hardening.test.mjs",
        testMarkers: ["applyExternalRequestProjectionV1", "external_request"],
        precedenceClass: "primary",
      },
      {
        operationId: "bridge/resource mapping",
        operation: "resource mapping/preparation/finalizer setup",
        source: "apps/web/app/dev/image-output-validation/browser-bridge.ts",
        sourceMarkers: [
          "registerRetainedMappingV1",
          "cleanupFailedInitializationV1",
        ],
        test: "apps/web/app/dev/image-output-validation/browser-bridge.test.ts",
        testMarkers: [
          "malformed resource-manifest",
          "finalizers until real mapping",
        ],
        precedenceClass: "primary",
      },
      {
        operationId: "render/frame/encode/blob/decode/pixel",
        operation: "pre-encode versus decoded actual RGBA",
        source: "apps/web/app/dev/image-output-validation/browser-bridge.ts",
        sourceMarkers: ["canvasToPng", "decodePngToRgbaV1", "compareRgbaV1"],
        test: "apps/web/app/dev/image-output-validation/browser-bridge.test.ts",
        testMarkers: [
          "late toBlob and arrayBuffer",
          "late ImageBitmap exactly once",
        ],
        precedenceClass: "primary",
      },
      {
        operationId: "update transfer",
        operation: "update transfer schema/hash/exact payload",
        source: "scripts/image-validation/task4-host.mjs",
        sourceMarkers: ["verifyExchangeV1", "writeGoldensV1"],
        test: "scripts/image-validation/test/task4-contracts-writer.test.mjs",
        testMarkers: [
          "complete Update Transfer V1 tamper matrix",
          "rolls back",
        ],
        precedenceClass: "primary",
      },
      {
        operationId: "inspect transfer/writeback/rollback",
        operation: "inspect transfer schema/hash/exact payload",
        source: "scripts/image-validation/task4-host.mjs",
        sourceMarkers: ["writeInspectV1", "processTask4ExchangeV1"],
        test: "scripts/image-validation/test/task4-safety.test.mjs",
        testMarkers: ["complete Inspect Result V3 tamper matrix", "primary"],
        precedenceClass: "primary+secondary",
      },
      {
        operationId: "quiescence/container/image/run-root cleanup",
        operation: "verified host-run-root removal",
        source: "scripts/image-validation/host.mjs",
        sourceMarkers: [
          "cleanupContainerV1",
          "cleanupImageTagV1",
          "runWithOwnedRunRootV1",
        ],
        test: "scripts/image-validation/test/run-root-lifecycle.test.mjs",
        testMarkers: [
          "records run-root cleanup only as secondary",
          "sole failure",
        ],
        precedenceClass: "primary+secondary",
      },
      {
        operationId: "command total timeout",
        operation: "command-total deadline",
        source: "scripts/image-validation/host.mjs",
        sourceMarkers: ["COMMAND_TOTAL_TIMEOUT_MS", "commandDeadline"],
        test: "scripts/image-validation/test/task5-hardening.test.mjs",
        testMarkers: [
          "canonical failure matrix symmetric",
          "precedence proofs",
        ],
        precedenceClass: "fallback-primary",
      },
    ];

    for (const item of evidence) {
      expect(item.operationId.length).toBeGreaterThan(0);
      expect(architecture).toContain(`| ${item.operation} |`);
      expect(["primary", "primary+secondary", "fallback-primary"]).toContain(
        item.precedenceClass,
      );
      const [source, test] = await Promise.all([
        readFile(path.resolve(item.source), "utf8"),
        readFile(path.resolve(item.test), "utf8"),
      ]);
      for (const marker of item.sourceMarkers) expect(source).toContain(marker);
      for (const marker of item.testMarkers) expect(test).toContain(marker);
    }
  });

  it("freezes the existing CI workflow around read-only authoritative validation", async () => {
    const workflow = await readFile(
      path.resolve(".github/workflows/ci.yml"),
      "utf8",
    );
    const jobEnvStart = workflow.indexOf(
      "    env:\n",
      workflow.indexOf("jobs:"),
    );
    const stepsStart = workflow.indexOf("    steps:\n", jobEnvStart);
    const jobEnv = workflow.slice(jobEnvStart, stepsStart);
    expect(jobEnvStart).toBeGreaterThan(-1);
    expect(stepsStart).toBeGreaterThan(jobEnvStart);
    expect(jobEnv).not.toContain("${{ runner.temp }}");
    expect(jobEnv).not.toMatch(/^\s+(?:STORAGE_ROOT|TEMP_STORAGE_ROOT):/gmu);

    const setupIndex = workflow.indexOf("- name: Set up Node.js and pnpm");
    const storageIndex = workflow.indexOf(
      "- name: Configure runner-local storage paths",
    );
    const installIndex = workflow.indexOf(
      "- name: Install frozen dependencies",
    );
    expect(setupIndex).toBeGreaterThan(-1);
    expect(storageIndex).toBeGreaterThan(setupIndex);
    expect(installIndex).toBeGreaterThan(storageIndex);
    expect(workflow).toContain(
      'echo "STORAGE_ROOT=${RUNNER_TEMP}/app-promo/storage" >> "$GITHUB_ENV"',
    );
    expect(workflow).toContain(
      'echo "TEMP_STORAGE_ROOT=${RUNNER_TEMP}/app-promo/tmp" >> "$GITHUB_ENV"',
    );
    expect(workflow).toContain("pnpm install --frozen-lockfile");
    expect(workflow).toContain("pnpm image:validate:prepare");
    expect(workflow.match(/image:validate:profile-probe/gmu)).toHaveLength(2);
    expect(workflow).toContain(
      'cmp --silent "${probe_dir}/probe-1.json" "${probe_dir}/probe-2.json"',
    );
    expect(workflow).not.toMatch(/probe_(?:one|two)="\$\(/u);
    expect(workflow).toContain("pnpm image:validate");
    expect(workflow).not.toContain("image:validate:update");
    expect(workflow).not.toMatch(
      /docker\s+(?:system|image|container)\s+prune/u,
    );
    expect(workflow).toContain("permissions:\n  contents: read");
  });

  it("keeps frozen profile and committed golden bytes exact", async () => {
    const profile = JSON.parse(
      await readFile(
        path.resolve("test/image-output-validation/profiles.json"),
        "utf8",
      ),
    );
    expect(profile.activeProfileId).toBe("linux-x64-726837e5b87a");
    expect(profile.profiles[0].profileFingerprintSha256).toBe(
      "726837e5b87a94acb94357ef82efd39932c9985732a95237b069862bdd6b2acf",
    );
    const expected = {
      "animated--t0.png":
        "aec7a36821cef21c15179ed64686b5c62376f049cc2aface7f66419563da5de5",
      "animated--t1000.png":
        "4301589918343ba1db5b5fa1a4ca690c6796a694e72b621c1765cfcbb1096985",
      "animated--t500.png":
        "817921500af681da33af6594b88a8a1c29a1c69be4bb38e326eeec58d14824b7",
      "group-responsive--t0.png":
        "e53a7aa3ecb3b0ae8bbff9d2716c0a84a407a70285ab3834c517303be405b794",
      "manifest.json":
        "74b4665108a46a982ac569ee3ba4acb67ba616487f4fc2dccfddfd2e29b23bd3",
      "media-device--t0.png":
        "ae64931fe7318b92f5b82d985ccd33724ffa1063b21e11217e89aca0abf043f0",
      "static-core--t0.png":
        "fa1143b5ef7d9d05c22d9f02dbebec71e2d96962296ee92240e188ac8b24bb50",
      "text-font--t0.png":
        "dcf3873a3b99db03f8534e6b3c0063bcac030b4ad8c189f74bf192865d40766e",
      "transition--t500.png":
        "464110068e31472a2545ffb5a4fea55c22c8b0f885376ed6c122350c777648f8",
    };
    const root = path.resolve(
      "test/image-output-validation/goldens/linux-x64-726837e5b87a",
    );
    for (const [name, hash] of Object.entries(expected))
      expect(sha256HexV1(await readFile(path.join(root, name)))).toBe(hash);
  });
});

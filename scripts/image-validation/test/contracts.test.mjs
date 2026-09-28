import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import {
  canonicalJsonBytesV1,
  compareCanonicalPathV1,
  computeOsIdentityV1,
  parseEnvironmentAttestationLineV1,
  parseEnvironmentBootstrapV1,
  parseSourceFilesManifestV1,
} from "../contracts.mjs";
import { discoverRepositoryRootV1 } from "../filesystem.mjs";

describe("Phase 5 Task 2 canonical contracts", () => {
  it("validates the frozen bootstrap and hashes semantic JSON", async () => {
    const root = await discoverRepositoryRootV1(import.meta.url);
    const bytes = await readFile(
      `${root}/test/image-output-validation/environment-bootstrap.json`,
    );
    const parsed = parseEnvironmentBootstrapV1(bytes);
    const reordered = Buffer.from(
      JSON.stringify({ ...parsed.value, version: 1 }),
    );
    expect(parseEnvironmentBootstrapV1(reordered).sha256).toBe(parsed.sha256);
    expect(parsed.sha256).toBe(
      "54f1f380b104dfe438c4ec6c506edf301dd2504f5d68634709c84e31fe7ed5bf",
    );
  });

  it.each([
    [
      "BOM",
      (value) =>
        Buffer.concat([
          Buffer.from([0xef, 0xbb, 0xbf]),
          canonicalJsonBytesV1(value),
        ]),
    ],
    [
      "unknown key",
      (value) => canonicalJsonBytesV1({ ...value, unexpected: true }),
    ],
    [
      "wrong version",
      (value) => canonicalJsonBytesV1({ ...value, version: 2 }),
    ],
    [
      "wrong digest",
      (value) =>
        canonicalJsonBytesV1({
          ...value,
          linuxContainerImage: {
            ...value.linuxContainerImage,
            digest: "sha256:bad",
          },
        }),
    ],
    [
      "stale singular image-ID key",
      (value) => {
        const stale = { ...value };
        delete stale.linuxAmd64ConfigDigest;
        delete stale.linuxAmd64ManifestDigest;
        stale.expectedLinuxAmd64ImageId =
          "sha256:bc6ab0d6d44ff4826e4cb8c1e6d801e185bfc42bb0753f8e2a30efc70db054c7";
        return canonicalJsonBytesV1(stale);
      },
    ],
    [
      "wrong linux/amd64 manifest digest",
      (value) =>
        canonicalJsonBytesV1({
          ...value,
          linuxAmd64ManifestDigest: `sha256:${"0".repeat(64)}`,
        }),
    ],
    [
      "wrong linux/amd64 config digest",
      (value) =>
        canonicalJsonBytesV1({
          ...value,
          linuxAmd64ConfigDigest: `sha256:${"0".repeat(64)}`,
        }),
    ],
    [
      "wrong platform",
      (value) => canonicalJsonBytesV1({ ...value, platform: "windows" }),
    ],
    [
      "wrong raster",
      (value) => canonicalJsonBytesV1({ ...value, rasterContractId: "other" }),
    ],
    [
      "wrong Playwright",
      (value) =>
        canonicalJsonBytesV1({ ...value, playwrightVersion: "1.62.0" }),
    ],
  ])("rejects %s", async (_name, mutate) => {
    const root = await discoverRepositoryRootV1(import.meta.url);
    const value = JSON.parse(
      await readFile(
        `${root}/test/image-output-validation/environment-bootstrap.json`,
        "utf8",
      ),
    );
    expect(() => parseEnvironmentBootstrapV1(mutate(value))).toThrow();
  });

  it("uses Unicode code-unit ordering and validates the source allowlist", async () => {
    expect(["b", "A", "a"].sort(compareCanonicalPathV1)).toEqual([
      "A",
      "a",
      "b",
    ]);
    const root = await discoverRepositoryRootV1(import.meta.url);
    const manifest = parseSourceFilesManifestV1(
      await readFile(`${root}/scripts/image-validation/source-files.json`),
    );
    expect(manifest.files.length).toBeGreaterThan(100);
    expect(manifest.files.some((entry) => entry.includes(".env"))).toBe(false);
    expect(manifest.files.some((entry) => entry.includes("node_modules"))).toBe(
      false,
    );
    expect(manifest.files.some((entry) => entry.includes(".test."))).toBe(
      false,
    );
  });

  it("accepts exactly one canonical profile-probe JSON line", async () => {
    const root = await discoverRepositoryRootV1(import.meta.url);
    const bootstrap = parseEnvironmentBootstrapV1(
      await readFile(
        `${root}/test/image-output-validation/environment-bootstrap.json`,
      ),
    );
    const attestation = {
      version: 1,
      platform: "linux",
      arch: "x64",
      osIdentity: computeOsIdentityV1(bootstrap.value),
      linuxContainerImage: bootstrap.value.linuxContainerImage,
      playwrightVersion: "1.63.0",
      chromiumExecutableSha256: "a".repeat(64),
      chromiumVersion: "Chromium 1",
      nodeVersion: "v24.0.0",
      locale: "en-US",
      timezone: "UTC",
      deviceScaleFactor: 1,
      rasterContractId: "pw-1.63.0-noble-amd64-v1",
      environmentBootstrapSha256: bootstrap.sha256,
    };
    const line = Buffer.concat([
      canonicalJsonBytesV1(attestation),
      Buffer.from("\n"),
    ]);
    expect(parseEnvironmentAttestationLineV1(line, bootstrap)).toEqual(
      attestation,
    );
    expect(() =>
      parseEnvironmentAttestationLineV1(
        Buffer.from(`${line.toString("utf8")}\n`),
        bootstrap,
      ),
    ).toThrow();
    expect(() =>
      parseEnvironmentAttestationLineV1(
        Buffer.concat([
          canonicalJsonBytesV1({ ...attestation, extra: true }),
          Buffer.from("\n"),
        ]),
        bootstrap,
      ),
    ).toThrow();
  });
});

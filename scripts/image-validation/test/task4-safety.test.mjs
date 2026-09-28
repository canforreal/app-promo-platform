import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { verifyTask3CatalogV1 } from "../catalog.mjs";
import {
  canonicalJsonBytesV1,
  compareCanonicalPathV1,
  sha256HexV1,
} from "../contracts.mjs";
import { discoverRepositoryRootV1 } from "../filesystem.mjs";
import {
  canonicalTuplesV1,
  parseGoldenManifestV1,
  transferFileV1,
} from "../task4-contracts.mjs";
import { processTask4ExchangeV1 } from "../task4-host.mjs";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 7]);
const roots = [];

afterEach(async () => {
  for (const root of roots.splice(0))
    await rm(root, { recursive: true, force: true });
});

async function setup() {
  const repo = await discoverRepositoryRootV1(import.meta.url);
  const verified = await verifyTask3CatalogV1(repo);
  const root = await mkdtemp(path.join(os.tmpdir(), "task4-safety-"));
  roots.push(root);
  return {
    root,
    catalog: {
      ...verified,
      selected: verified.profiles.profiles[0],
      tuples: canonicalTuplesV1(verified.fixtures),
    },
  };
}

function bindings(catalog) {
  return {
    profileId: catalog.selected.profileId,
    profileFingerprintSha256: catalog.selected.profileFingerprintSha256,
    resourceManifestSha256: catalog.resourceManifestSha256,
    fixtureRegistrySha256: catalog.fixtureRegistrySha256,
  };
}

async function exchange(root, result, files, extra = null) {
  const exchangeRoot = path.join(root, "exchange");
  await mkdir(path.join(exchangeRoot, "payload"), { recursive: true });
  for (const [relative, bytes] of files) {
    const target = path.join(exchangeRoot, "payload", ...relative.split("/"));
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, bytes);
  }
  const bytes = canonicalJsonBytesV1(result);
  await writeFile(path.join(exchangeRoot, "result.json"), bytes);
  await writeFile(
    path.join(exchangeRoot, "result.sha256"),
    `${sha256HexV1(bytes)}\n`,
  );
  if (extra !== null) await writeFile(path.join(exchangeRoot, extra), "x");
  return exchangeRoot;
}

function inspectPayload(catalog, mismatchIndex = -1) {
  const files = [];
  const mismatches = [];
  for (const [index, tuple] of catalog.tuples.entries()) {
    const base = `artifacts/${catalog.selected.profileId}/${tuple.fixtureId}--t${tuple.timeMs}`;
    const mismatch = index === mismatchIndex;
    const diff = mismatch ? Buffer.concat([PNG, Buffer.from([9])]) : null;
    const diagnostic = {
      schemaVersion: 1,
      profileId: catalog.selected.profileId,
      profileFingerprintSha256: catalog.selected.profileFingerprintSha256,
      fixtureId: tuple.fixtureId,
      timeMs: tuple.timeMs,
      width: tuple.width,
      height: tuple.height,
      outcome: mismatch ? "pixel_mismatch" : "match",
      mismatchPixelCount: mismatch ? 1 : 0,
      actualSha256: sha256HexV1(PNG),
      expectedSha256: sha256HexV1(PNG),
      diffSha256: diff === null ? null : sha256HexV1(diff),
    };
    files.push(
      [`${base}.actual.png`, PNG],
      [`${base}.expected.png`, PNG],
      [`${base}.json`, canonicalJsonBytesV1(diagnostic)],
    );
    if (diff !== null) {
      files.push([`${base}.diff.png`, diff]);
      mismatches.push({
        fixtureId: tuple.fixtureId,
        timeMs: tuple.timeMs,
        mismatchPixelCount: 1,
      });
    }
  }
  files.sort(([a], [b]) => compareCanonicalPathV1(a, b));
  return {
    files,
    result: {
      schemaVersion: 3,
      command: "inspect",
      ...bindings(catalog),
      outcome:
        mismatches.length === 0
          ? {
              kind: "match",
              mismatchCount: 0,
              primaryFailure: null,
              mismatches: [],
            }
          : {
              kind: "pixel_mismatch",
              mismatchCount: mismatches.length,
              primaryFailure: {
                code: "pixel_golden_mismatch",
                stage: "pixel_compare",
                fixtureId: mismatches[0].fixtureId,
                timeMs: mismatches[0].timeMs,
              },
              mismatches,
            },
      files: files.map(([relative, bytes]) => transferFileV1(relative, bytes)),
    },
  };
}

describe("Task 4 transfer and inspect safety", () => {
  it("rejects an unexpected exchange entry before destination mutation", async () => {
    const { root, catalog } = await setup();
    const payload = inspectPayload(catalog);
    const exchangeRoot = await exchange(
      root,
      payload.result,
      payload.files,
      "unexpected.txt",
    );
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        exchangeRoot,
        command: "inspect",
        runId: "6".repeat(32),
        catalog,
      }),
    ).rejects.toMatchObject({
      code: "filesystem_write_failure",
      stage: "host_writeback",
    });
    await expect(
      readdir(path.join(root, ".artifacts/image-output-validation")),
    ).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("installs all mismatch artifacts while leaving canonical goldens untouched", async () => {
    const { root, catalog } = await setup();
    const golden = path.join(
      root,
      "test/image-output-validation/goldens",
      catalog.selected.profileId,
      "sentinel.txt",
    );
    await mkdir(path.dirname(golden), { recursive: true });
    await writeFile(golden, "untouched");
    const payload = inspectPayload(catalog, 0);
    const exchangeRoot = await exchange(root, payload.result, payload.files);
    const summary = await processTask4ExchangeV1({
      repoRoot: root,
      exchangeRoot,
      command: "inspect",
      runId: "7".repeat(32),
      catalog,
    });
    expect(summary).toMatchObject({
      outcome: "pixel_mismatch",
      mismatchCount: 1,
      artifactFileCount: 25,
    });
    expect(await readFile(golden, "utf8")).toBe("untouched");
    expect(
      await readdir(
        path.join(
          root,
          ".artifacts/image-output-validation",
          catalog.selected.profileId,
        ),
      ),
    ).toHaveLength(25);
  });

  it("refuses unexpected existing artifact content and stage collisions", async () => {
    const { root, catalog } = await setup();
    const payload = inspectPayload(catalog);
    const firstExchange = await exchange(root, payload.result, payload.files);
    const artifactRoot = path.join(root, ".artifacts/image-output-validation");
    const destination = path.join(artifactRoot, catalog.selected.profileId);
    await mkdir(destination, { recursive: true });
    await writeFile(path.join(destination, "unknown.txt"), "x");
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        exchangeRoot: firstExchange,
        command: "inspect",
        runId: "8".repeat(32),
        catalog,
      }),
    ).rejects.toMatchObject({ code: "filesystem_write_failure" });
    expect(await readFile(path.join(destination, "unknown.txt"), "utf8")).toBe(
      "x",
    );

    await rm(destination, { recursive: true });
    await mkdir(path.join(artifactRoot, `.inspect-stage-${"9".repeat(32)}`));
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        exchangeRoot: firstExchange,
        command: "inspect",
        runId: "9".repeat(32),
        catalog,
      }),
    ).rejects.toMatchObject({ code: "filesystem_write_failure" });
    await expect(readdir(destination)).rejects.toMatchObject({
      code: "ENOENT",
    });
  });

  it("keeps a trusted pixel mismatch primary when artifact write-back fails", async () => {
    const { root, catalog } = await setup();
    const payload = inspectPayload(catalog, 0);
    const exchangeRoot = await exchange(root, payload.result, payload.files);
    const destination = path.join(
      root,
      ".artifacts/image-output-validation",
      catalog.selected.profileId,
    );
    await mkdir(destination, { recursive: true });
    await writeFile(path.join(destination, "unknown.txt"), "x");
    let observed;
    try {
      await processTask4ExchangeV1({
        repoRoot: root,
        exchangeRoot,
        command: "inspect",
        runId: "a".repeat(32),
        catalog,
      });
    } catch (error) {
      observed = error;
    }
    expect(observed).toMatchObject({
      code: "pixel_golden_mismatch",
      stage: "pixel_compare",
    });
    expect(observed.secondaryFailures).toEqual([
      expect.objectContaining({
        code: "filesystem_write_failure",
        stage: "host_writeback",
      }),
    ]);
    expect(await readFile(path.join(destination, "unknown.txt"), "utf8")).toBe(
      "x",
    );
  });

  it("rejects a mismatch result whose exact staged set omits the diff", async () => {
    const { root, catalog } = await setup();
    const payload = inspectPayload(catalog, 0);
    payload.files = payload.files.filter(
      ([relative]) => !relative.endsWith(".diff.png"),
    );
    payload.result.files = payload.result.files.filter(
      (file) => !file.relativePath.endsWith(".diff.png"),
    );
    const exchangeRoot = await exchange(root, payload.result, payload.files);
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        exchangeRoot,
        command: "inspect",
        runId: "b".repeat(32),
        catalog,
      }),
    ).rejects.toMatchObject({
      code: "pixel_golden_mismatch",
      stage: "pixel_compare",
      secondaryFailures: [
        expect.objectContaining({
          code: "filesystem_write_failure",
          stage: "host_writeback",
        }),
      ],
    });
  });

  it("rejects a match result whose exact staged set contains a diff", async () => {
    const { root, catalog } = await setup();
    const payload = inspectPayload(catalog);
    const tuple = catalog.tuples[0];
    const relative =
      `artifacts/${catalog.selected.profileId}/${tuple.fixtureId}` +
      `--t${tuple.timeMs}.diff.png`;
    payload.files.push([relative, PNG]);
    payload.files.sort(([a], [b]) => compareCanonicalPathV1(a, b));
    payload.result.files = payload.files.map(([file, bytes]) =>
      transferFileV1(file, bytes),
    );
    const exchangeRoot = await exchange(root, payload.result, payload.files);
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        exchangeRoot,
        command: "inspect",
        runId: "c".repeat(32),
        catalog,
      }),
    ).rejects.toMatchObject({
      code: "filesystem_write_failure",
      stage: "host_writeback",
    });
  });
});

describe("Task 4 manifest edge cases", () => {
  it("rejects wrong time, unsafe filename, duplicate tuple, and raw SHA shape", async () => {
    const { catalog } = await setup();
    const base = {
      version: 1,
      ...bindings(catalog),
      entries: catalog.tuples.map((tuple) => ({
        ...tuple,
        fileName: `${tuple.fixtureId}--t${tuple.timeMs}.png`,
        sha256: "a".repeat(64),
      })),
    };
    for (const entries of [
      base.entries.map((entry, index) =>
        index === 0 ? { ...entry, timeMs: 1 } : entry,
      ),
      base.entries.map((entry, index) =>
        index === 0 ? { ...entry, fileName: "../unsafe.png" } : entry,
      ),
      base.entries.map((entry, index) =>
        index === 1 ? { ...base.entries[0] } : entry,
      ),
      base.entries.map((entry, index) =>
        index === 0 ? { ...entry, sha256: "A".repeat(64) } : entry,
      ),
    ])
      expect(() =>
        parseGoldenManifestV1(
          { ...base, entries },
          { profile: catalog.selected, fixtures: catalog.fixtures },
        ),
      ).toThrow();
  });
});

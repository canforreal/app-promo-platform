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

async function rewriteInspectResultV1(exchangeRoot, mutate) {
  const resultPath = path.join(exchangeRoot, "result.json");
  const current = JSON.parse(await readFile(resultPath, "utf8"));
  const next = mutate(current);
  const bytes = canonicalJsonBytesV1(next);
  await writeFile(resultPath, bytes);
  await writeFile(
    path.join(exchangeRoot, "result.sha256"),
    `${sha256HexV1(bytes)}\n`,
  );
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
  it("rejects the complete Inspect Result V3 tamper matrix before destination mutation", async () => {
    const mutations = [
      [
        "result hash",
        async (root) =>
          writeFile(path.join(root, "result.sha256"), `${"0".repeat(64)}\n`),
      ],
      [
        "raw result",
        async (root) => {
          const target = path.join(root, "result.json");
          const bytes = Buffer.concat([
            await readFile(target),
            Buffer.from(" "),
          ]);
          await writeFile(target, bytes);
          await writeFile(
            path.join(root, "result.sha256"),
            `${sha256HexV1(bytes)}\n`,
          );
        },
      ],
      [
        "unknown",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            unknown: true,
          })),
      ],
      [
        "schema",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            schemaVersion: 2,
          })),
      ],
      [
        "command",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            command: "update",
          })),
      ],
      [
        "profile",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            profileId: "wrong",
          })),
      ],
      [
        "profile fingerprint",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            profileFingerprintSha256: "0".repeat(64),
          })),
      ],
      [
        "resource binding",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            resourceManifestSha256: "0".repeat(64),
          })),
      ],
      [
        "fixture binding",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            fixtureRegistrySha256: "0".repeat(64),
          })),
      ],
      [
        "descriptor missing",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            files: value.files.slice(1),
          })),
      ],
      [
        "descriptor extra",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            files: [
              ...value.files,
              { ...value.files[0], relativePath: "artifacts/x/extra.png" },
            ],
          })),
      ],
      [
        "descriptor duplicate",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            files: [...value.files, value.files[0]],
          })),
      ],
      [
        "descriptor unsorted",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            files: [...value.files].reverse(),
          })),
      ],
      [
        "unsafe path",
        (root) =>
          rewriteInspectResultV1(root, (value) => ({
            ...value,
            files: value.files.map((file, index) =>
              index === 0 ? { ...file, relativePath: "../escape.png" } : file,
            ),
          })),
      ],
      [
        "payload missing",
        async (root) => {
          const result = JSON.parse(
            await readFile(path.join(root, "result.json"), "utf8"),
          );
          await rm(
            path.join(
              root,
              "payload",
              ...result.files[0].relativePath.split("/"),
            ),
          );
        },
      ],
      [
        "payload extra",
        async (root) => writeFile(path.join(root, "payload", "extra.txt"), "x"),
      ],
      [
        "payload raw sha",
        async (root) => {
          const result = JSON.parse(
            await readFile(path.join(root, "result.json"), "utf8"),
          );
          const target = path.join(
            root,
            "payload",
            ...result.files[0].relativePath.split("/"),
          );
          await writeFile(
            target,
            Buffer.concat([await readFile(target), Buffer.from([1])]),
          );
        },
      ],
    ];
    for (const [name, mutate] of mutations) {
      const { root, catalog } = await setup();
      const payload = inspectPayload(catalog);
      const exchangeRoot = await exchange(root, payload.result, payload.files);
      await mutate(exchangeRoot);
      await expect(
        processTask4ExchangeV1({
          repoRoot: root,
          exchangeRoot,
          command: "inspect",
          runId: "5".repeat(32),
          catalog,
        }),
        name,
      ).rejects.toBeDefined();
      await expect(
        readdir(path.join(root, ".artifacts/image-output-validation")),
      ).rejects.toMatchObject({ code: "ENOENT" });
    }
  });

  it("rejects mismatch-summary and diagnostic drift before destination mutation", async () => {
    const mutationKinds = [
      "unknown tuple",
      "unsupported time",
      "duplicate mismatch",
      "unsorted mismatch",
      "count drift",
      "primary drift",
      "diagnostic actual sha",
      "diagnostic expected sha",
      "diagnostic diff sha",
      "diagnostic mismatch count",
      "diagnostic outcome",
      "actual png",
      "expected png",
      "diff png",
    ];
    for (const kind of mutationKinds) {
      const { root, catalog } = await setup();
      const payload = inspectPayload(catalog, 0);
      const exchangeRoot = await exchange(root, payload.result, payload.files);
      if (kind.includes("diagnostic") || kind.endsWith("png")) {
        const suffix = kind.startsWith("actual")
          ? ".actual.png"
          : kind.startsWith("expected")
            ? ".expected.png"
            : kind.startsWith("diff")
              ? ".diff.png"
              : ".json";
        const descriptor = payload.result.files.find((file) =>
          file.relativePath.endsWith(suffix),
        );
        const target = path.join(
          exchangeRoot,
          "payload",
          ...descriptor.relativePath.split("/"),
        );
        if (suffix === ".json") {
          const diagnostic = JSON.parse(await readFile(target, "utf8"));
          if (kind === "diagnostic actual sha")
            diagnostic.actualSha256 = "0".repeat(64);
          if (kind === "diagnostic expected sha")
            diagnostic.expectedSha256 = "0".repeat(64);
          if (kind === "diagnostic diff sha")
            diagnostic.diffSha256 = "0".repeat(64);
          if (kind === "diagnostic mismatch count")
            diagnostic.mismatchPixelCount += 1;
          if (kind === "diagnostic outcome") diagnostic.outcome = "match";
          await writeFile(target, canonicalJsonBytesV1(diagnostic));
        } else
          await writeFile(
            target,
            Buffer.concat([await readFile(target), Buffer.from([2])]),
          );
      } else {
        await rewriteInspectResultV1(exchangeRoot, (value) => {
          const outcome = structuredClone(value.outcome);
          if (kind === "unknown tuple")
            outcome.mismatches[0].fixtureId = "unknown";
          if (kind === "unsupported time") outcome.mismatches[0].timeMs += 1;
          if (kind === "duplicate mismatch")
            outcome.mismatches.push({ ...outcome.mismatches[0] });
          if (kind === "unsorted mismatch")
            outcome.mismatches = [
              {
                ...outcome.mismatches[0],
                fixtureId: catalog.tuples[1].fixtureId,
                timeMs: catalog.tuples[1].timeMs,
              },
              outcome.mismatches[0],
            ];
          if (kind === "count drift") outcome.mismatchCount += 1;
          if (kind === "primary drift")
            outcome.primaryFailure.fixtureId = "wrong";
          return { ...value, outcome };
        });
      }
      await expect(
        processTask4ExchangeV1({
          repoRoot: root,
          exchangeRoot,
          command: "inspect",
          runId: "6".repeat(32),
          catalog,
        }),
      ).rejects.toBeDefined();
      await expect(
        readdir(path.join(root, ".artifacts/image-output-validation")),
      ).rejects.toMatchObject({ code: "ENOENT" });
    }
  });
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

import {
  lstat,
  mkdtemp,
  mkdir,
  readFile,
  readdir,
  rm,
  symlink,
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
  goldenFileNameV1,
  goldenManifestBytesV1,
  canonicalTuplesV1,
  parseDiagnosticV1,
  parseGoldenManifestV1,
  parseInspectResultV3,
  parseUpdateTransferV1,
  transferFileV1,
} from "../task4-contracts.mjs";
import { processTask4ExchangeV1 } from "../task4-host.mjs";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1]);
const roots = [];
afterEach(async () => {
  for (const root of roots.splice(0))
    await rm(root, { recursive: true, force: true });
});
async function setup() {
  const repo = await discoverRepositoryRootV1(import.meta.url);
  const verified = await verifyTask3CatalogV1(repo);
  const catalog = {
    ...verified,
    selected: verified.profiles.profiles[0],
    tuples: canonicalTuplesV1(verified.fixtures),
  };
  const root = await mkdtemp(path.join(os.tmpdir(), "task4-writer-"));
  const runRoot = await mkdtemp(path.join(os.tmpdir(), "task4-run-"));
  roots.push(root, runRoot);
  return { catalog, root, runRoot };
}
function bindings(catalog) {
  return {
    profileId: catalog.selected.profileId,
    profileFingerprintSha256: catalog.selected.profileFingerprintSha256,
    resourceManifestSha256: catalog.resourceManifestSha256,
    fixtureRegistrySha256: catalog.fixtureRegistrySha256,
  };
}
function manifest(catalog) {
  return {
    version: 1,
    ...bindings(catalog),
    entries: catalog.tuples.map((tuple) => ({
      ...tuple,
      fileName: goldenFileNameV1(tuple.fixtureId, tuple.timeMs),
      sha256: sha256HexV1(PNG),
    })),
  };
}
async function exchange(root, result, files) {
  const exchange = path.join(root, "exchange");
  await mkdir(path.join(exchange, "payload"), { recursive: true });
  for (const [relative, bytes] of files) {
    const target = path.join(exchange, "payload", ...relative.split("/"));
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, bytes);
  }
  const resultBytes = canonicalJsonBytesV1(result);
  await writeFile(path.join(exchange, "result.json"), resultBytes);
  await writeFile(
    path.join(exchange, "result.sha256"),
    `${sha256HexV1(resultBytes)}\n`,
  );
  return exchange;
}

async function updateRequest(root, catalog, pngBytes) {
  const value = {
    ...manifest(catalog),
    entries: manifest(catalog).entries.map((entry) => ({
      ...entry,
      sha256: sha256HexV1(pngBytes),
    })),
  };
  const files = value.entries.map((entry) => [
    `goldens/${catalog.selected.profileId}/${entry.fileName}`,
    pngBytes,
  ]);
  files.push([
    `goldens/${catalog.selected.profileId}/manifest.json`,
    goldenManifestBytesV1(value),
  ]);
  files.sort(([a], [b]) => compareCanonicalPathV1(a, b));
  return {
    value,
    exchangeRoot: await exchange(
      root,
      {
        schemaVersion: 1,
        command: "update",
        ...bindings(catalog),
        files: files.map(([relative, bytes]) =>
          transferFileV1(relative, bytes),
        ),
      },
      files,
    ),
  };
}

async function rewriteExchangeResultV1(exchangeRoot, mutate) {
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

describe("Task 4 strict contracts", () => {
  it("accepts exactly the eight canonically ordered Golden Manifest entries", async () => {
    const { catalog } = await setup();
    expect(
      parseGoldenManifestV1(manifest(catalog), {
        profile: catalog.selected,
        fixtures: catalog.fixtures,
      }).entries,
    ).toHaveLength(8);
  });
  it("rejects unknown keys, missing/extra coverage, wrong order, dimensions, profile, and SHA", async () => {
    const { catalog } = await setup();
    const base = manifest(catalog);
    for (const mutate of [
      (v) => ({ ...v, unknown: true }),
      (v) => ({ ...v, entries: v.entries.slice(1) }),
      (v) => ({ ...v, entries: [...v.entries, v.entries[0]] }),
      (v) => ({ ...v, entries: [...v.entries].reverse() }),
      (v) => ({
        ...v,
        entries: v.entries.map((e, i) =>
          i ? e : { ...e, width: e.width + 1 },
        ),
      }),
      (v) => ({ ...v, profileId: "wrong" }),
      (v) => ({
        ...v,
        entries: v.entries.map((e, i) => (i ? e : { ...e, sha256: "x" })),
      }),
    ])
      expect(() =>
        parseGoldenManifestV1(mutate(base), {
          profile: catalog.selected,
          fixtures: catalog.fixtures,
        }),
      ).toThrow();
  });
  it("enforces Diagnostic JSON V1 match/mismatch nullability", () => {
    const base = {
      schemaVersion: 1,
      profileId: "profile",
      profileFingerprintSha256: "a".repeat(64),
      fixtureId: "fixture",
      timeMs: 0,
      width: 1,
      height: 1,
      actualSha256: "b".repeat(64),
      expectedSha256: "c".repeat(64),
    };
    expect(
      parseDiagnosticV1({
        ...base,
        outcome: "match",
        mismatchPixelCount: 0,
        diffSha256: null,
      }).outcome,
    ).toBe("match");
    expect(() =>
      parseDiagnosticV1({
        ...base,
        outcome: "match",
        mismatchPixelCount: 0,
        diffSha256: "d".repeat(64),
      }),
    ).toThrow();
    expect(
      parseDiagnosticV1({
        ...base,
        outcome: "pixel_mismatch",
        mismatchPixelCount: 1,
        diffSha256: "d".repeat(64),
      }).outcome,
    ).toBe("pixel_mismatch");
    expect(() =>
      parseDiagnosticV1({
        ...base,
        outcome: "pixel_mismatch",
        mismatchPixelCount: 1,
        diffSha256: null,
      }),
    ).toThrow();
  });
  it("rejects unknown, unsafe, duplicate, unsorted, bad-hash and wrong-binding transfer data", async () => {
    const { catalog } = await setup();
    const bind = bindings(catalog);
    const file = transferFileV1("goldens/x/a.png", PNG);
    const exact = {
      schemaVersion: 1,
      command: "update",
      ...bind,
      files: [file],
    };
    expect(parseUpdateTransferV1(exact, bind).files).toHaveLength(1);
    for (const value of [
      { ...exact, unknown: true },
      { ...exact, files: [{ ...file, relativePath: "../a" }] },
      { ...exact, files: [file, file] },
      { ...exact, files: [{ ...file, sha256: "x" }] },
      { ...exact, profileId: "wrong" },
    ])
      expect(() => parseUpdateTransferV1(value, bind)).toThrow();
  });
  it("validates Inspect Result V3 match and mismatch unions", async () => {
    const { catalog } = await setup();
    const bind = bindings(catalog);
    expect(
      parseInspectResultV3(
        {
          schemaVersion: 3,
          command: "inspect",
          ...bind,
          outcome: {
            kind: "match",
            mismatchCount: 0,
            primaryFailure: null,
            mismatches: [],
          },
          files: [],
        },
        bind,
        catalog.tuples,
      ).outcome.kind,
    ).toBe("match");
    expect(() =>
      parseInspectResultV3(
        {
          schemaVersion: 3,
          command: "inspect",
          ...bind,
          outcome: {
            kind: "pixel_mismatch",
            mismatchCount: 0,
            primaryFailure: null,
            mismatches: [],
          },
          files: [],
        },
        bind,
        catalog.tuples,
      ),
    ).toThrow();
  });
  it("binds mismatch summaries to the exact canonical tuple subset", async () => {
    const { catalog } = await setup();
    const bind = bindings(catalog);
    const item = (tuple) => ({
      fixtureId: tuple.fixtureId,
      timeMs: tuple.timeMs,
      mismatchPixelCount: 1,
    });
    const result = (mismatches) => ({
      schemaVersion: 3,
      command: "inspect",
      ...bind,
      outcome: {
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
      files: [],
    });
    expect(
      parseInspectResultV3(
        result([item(catalog.tuples[0])]),
        bind,
        catalog.tuples,
      ).outcome.mismatchCount,
    ).toBe(1);
    for (const mismatches of [
      [{ fixtureId: "unknown", timeMs: 0, mismatchPixelCount: 1 }],
      [
        {
          fixtureId: catalog.tuples[0].fixtureId,
          timeMs: catalog.tuples[0].timeMs + 1,
          mismatchPixelCount: 1,
        },
      ],
      [item(catalog.tuples[0]), item(catalog.tuples[0])],
      [item(catalog.tuples[1]), item(catalog.tuples[0])],
    ])
      expect(() =>
        parseInspectResultV3(result(mismatches), bind, catalog.tuples),
      ).toThrow();
  });
});

describe("Task 4 host transactions", () => {
  it("rejects the complete Update Transfer V1 tamper matrix before mutation", async () => {
    const mutations = [
      [
        "result hash",
        async (exchangeRoot) =>
          writeFile(
            path.join(exchangeRoot, "result.sha256"),
            `${"0".repeat(64)}\n`,
          ),
      ],
      [
        "result hash grammar",
        async (exchangeRoot) =>
          writeFile(path.join(exchangeRoot, "result.sha256"), "bad\n"),
      ],
      [
        "raw result bytes",
        async (exchangeRoot) => {
          const target = path.join(exchangeRoot, "result.json");
          const bytes = await readFile(target);
          const tampered = Buffer.concat([bytes, Buffer.from(" ")]);
          await writeFile(target, tampered);
          await writeFile(
            path.join(exchangeRoot, "result.sha256"),
            `${sha256HexV1(tampered)}\n`,
          );
        },
      ],
      [
        "unknown key",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            unknown: true,
          })),
      ],
      [
        "schema",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            schemaVersion: 2,
          })),
      ],
      [
        "command",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            command: "inspect",
          })),
      ],
      [
        "profile",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            profileId: "wrong",
          })),
      ],
      [
        "profile fingerprint",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            profileFingerprintSha256: "0".repeat(64),
          })),
      ],
      [
        "resource binding",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            resourceManifestSha256: "0".repeat(64),
          })),
      ],
      [
        "fixture binding",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            fixtureRegistrySha256: "0".repeat(64),
          })),
      ],
      [
        "unsorted descriptors",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            files: [...value.files].reverse(),
          })),
      ],
      [
        "duplicate descriptor",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            files: [...value.files, value.files[0]],
          })),
      ],
      [
        "missing descriptor",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            files: value.files.slice(1),
          })),
      ],
      [
        "extra descriptor",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            files: [
              ...value.files,
              { ...value.files[0], relativePath: "goldens/x/extra.png" },
            ],
          })),
      ],
      [
        "descriptor length",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            files: value.files.map((file, index) =>
              index === 0 ? { ...file, byteLength: file.byteLength + 1 } : file,
            ),
          })),
      ],
      [
        "descriptor sha",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            files: value.files.map((file, index) =>
              index === 0 ? { ...file, sha256: "0".repeat(64) } : file,
            ),
          })),
      ],
      [
        "unsafe relative",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            files: value.files.map((file, index) =>
              index === 0 ? { ...file, relativePath: "../escape.png" } : file,
            ),
          })),
      ],
      [
        "absolute relative",
        (exchangeRoot) =>
          rewriteExchangeResultV1(exchangeRoot, (value) => ({
            ...value,
            files: value.files.map((file, index) =>
              index === 0 ? { ...file, relativePath: "/escape.png" } : file,
            ),
          })),
      ],
      [
        "payload missing",
        async (exchangeRoot) => {
          const result = JSON.parse(
            await readFile(path.join(exchangeRoot, "result.json"), "utf8"),
          );
          await rm(
            path.join(
              exchangeRoot,
              "payload",
              ...result.files[0].relativePath.split("/"),
            ),
          );
        },
      ],
      [
        "payload extra",
        async (exchangeRoot) =>
          writeFile(path.join(exchangeRoot, "payload", "extra.txt"), "x"),
      ],
      [
        "payload sha",
        async (exchangeRoot) => {
          const result = JSON.parse(
            await readFile(path.join(exchangeRoot, "result.json"), "utf8"),
          );
          await writeFile(
            path.join(
              exchangeRoot,
              "payload",
              ...result.files[0].relativePath.split("/"),
            ),
            Buffer.concat([PNG, Buffer.from([9])]),
          );
        },
      ],
    ];
    for (const [name, mutate] of mutations) {
      const { catalog, root, runRoot } = await setup();
      const request = await updateRequest(root, catalog, PNG);
      await mutate(request.exchangeRoot);
      await expect(
        processTask4ExchangeV1({
          repoRoot: root,
          runRoot,
          exchangeRoot: request.exchangeRoot,
          command: "update",
          runId: "9".repeat(32),
          catalog,
        }),
        name,
      ).rejects.toMatchObject({
        code: "filesystem_write_failure",
        stage: "host_writeback",
      });
      await expect(
        lstat(
          path.join(
            root,
            "test/image-output-validation/goldens",
            catalog.selected.profileId,
          ),
        ),
      ).rejects.toMatchObject({ code: "ENOENT" });
    }
  });
  it("creates the complete golden set with manifest last contract and reuses unchanged bytes", async () => {
    const { catalog, root, runRoot } = await setup();
    const value = manifest(catalog);
    const files = value.entries.map((e) => [
      `goldens/${catalog.selected.profileId}/${e.fileName}`,
      PNG,
    ]);
    files.push([
      `goldens/${catalog.selected.profileId}/manifest.json`,
      goldenManifestBytesV1(value),
    ]);
    files.sort(([a], [b]) => compareCanonicalPathV1(a, b));
    const descriptors = files.map(([p, b]) => transferFileV1(p, b));
    const exchangeRoot = await exchange(
      root,
      {
        schemaVersion: 1,
        command: "update",
        ...bindings(catalog),
        files: descriptors,
      },
      files,
    );
    const first = await processTask4ExchangeV1({
      repoRoot: root,
      runRoot,
      exchangeRoot,
      command: "update",
      runId: "1".repeat(32),
      catalog,
    });
    expect(first.createdCount).toBe(8);
    const secondRunRoot = await mkdtemp(path.join(os.tmpdir(), "task4-run-"));
    roots.push(secondRunRoot);
    const second = await processTask4ExchangeV1({
      repoRoot: root,
      runRoot: secondRunRoot,
      exchangeRoot,
      command: "update",
      runId: "3".repeat(32),
      catalog,
    });
    expect(second.unchangedByteCount).toBe(8);
    expect(
      await readdir(
        path.join(
          root,
          "test/image-output-validation/goldens",
          catalog.selected.profileId,
        ),
      ),
    ).toHaveLength(9);
  });

  it("rolls back a golden replacement failure before manifest commit", async () => {
    const { catalog, root, runRoot } = await setup();
    const firstManifest = manifest(catalog);
    const firstFiles = firstManifest.entries.map((entry) => [
      `goldens/${catalog.selected.profileId}/${entry.fileName}`,
      PNG,
    ]);
    firstFiles.push([
      `goldens/${catalog.selected.profileId}/manifest.json`,
      goldenManifestBytesV1(firstManifest),
    ]);
    firstFiles.sort(([a], [b]) => compareCanonicalPathV1(a, b));
    const firstExchange = await exchange(
      root,
      {
        schemaVersion: 1,
        command: "update",
        ...bindings(catalog),
        files: firstFiles.map(([p, b]) => transferFileV1(p, b)),
      },
      firstFiles,
    );
    await processTask4ExchangeV1({
      repoRoot: root,
      runRoot,
      exchangeRoot: firstExchange,
      command: "update",
      runId: "4".repeat(32),
      catalog,
    });
    const png2 = Buffer.concat([PNG, Buffer.from([2])]);
    const secondManifest = {
      ...firstManifest,
      entries: firstManifest.entries.map((entry) => ({
        ...entry,
        sha256: sha256HexV1(png2),
      })),
    };
    const secondFiles = secondManifest.entries.map((entry) => [
      `goldens/${catalog.selected.profileId}/${entry.fileName}`,
      png2,
    ]);
    secondFiles.push([
      `goldens/${catalog.selected.profileId}/manifest.json`,
      goldenManifestBytesV1(secondManifest),
    ]);
    secondFiles.sort(([a], [b]) => compareCanonicalPathV1(a, b));
    const secondRoot = await mkdtemp(path.join(os.tmpdir(), "task4-exchange-"));
    roots.push(secondRoot);
    const secondExchange = await exchange(
      secondRoot,
      {
        schemaVersion: 1,
        command: "update",
        ...bindings(catalog),
        files: secondFiles.map(([p, b]) => transferFileV1(p, b)),
      },
      secondFiles,
    );
    const firstEntry = firstManifest.entries[0];
    const target = path.join(
      root,
      "test/image-output-validation/goldens",
      catalog.selected.profileId,
      firstEntry.fileName,
    );
    const secondRunRoot = await mkdtemp(path.join(os.tmpdir(), "task4-run-"));
    roots.push(secondRunRoot);
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        runRoot: secondRunRoot,
        exchangeRoot: secondExchange,
        command: "update",
        runId: "5".repeat(32),
        catalog,
        testHooks: {
          onStep(name) {
            if (name === "before-png-rename")
              throw new Error("injected PNG rename failure");
          },
        },
      }),
    ).rejects.toMatchObject({
      code: "filesystem_write_failure",
      stage: "host_writeback",
    });
    expect(await readFile(target)).toEqual(PNG);
  });
  it("completely replaces inspect artifacts and removes a stale diff", async () => {
    const { catalog, root } = await setup();
    const profile = catalog.selected.profileId;
    const destination = path.join(
      root,
      ".artifacts/image-output-validation",
      profile,
    );
    await mkdir(destination, { recursive: true });
    await writeFile(
      path.join(
        destination,
        `${catalog.tuples[0].fixtureId}--t${catalog.tuples[0].timeMs}.diff.png`,
      ),
      PNG,
    );
    const files = [];
    for (const tuple of catalog.tuples) {
      const base = `artifacts/${profile}/${tuple.fixtureId}--t${tuple.timeMs}`;
      const diagnostic = {
        schemaVersion: 1,
        profileId: profile,
        profileFingerprintSha256: catalog.selected.profileFingerprintSha256,
        fixtureId: tuple.fixtureId,
        timeMs: tuple.timeMs,
        width: tuple.width,
        height: tuple.height,
        outcome: "match",
        mismatchPixelCount: 0,
        actualSha256: sha256HexV1(PNG),
        expectedSha256: sha256HexV1(PNG),
        diffSha256: null,
      };
      files.push(
        [`${base}.actual.png`, PNG],
        [`${base}.expected.png`, PNG],
        [`${base}.json`, canonicalJsonBytesV1(diagnostic)],
      );
    }
    files.sort(([a], [b]) => compareCanonicalPathV1(a, b));
    const descriptors = files.map(([p, b]) => transferFileV1(p, b));
    const exchangeRoot = await exchange(
      root,
      {
        schemaVersion: 3,
        command: "inspect",
        ...bindings(catalog),
        outcome: {
          kind: "match",
          mismatchCount: 0,
          primaryFailure: null,
          mismatches: [],
        },
        files: descriptors,
      },
      files,
    );
    const summary = await processTask4ExchangeV1({
      repoRoot: root,
      exchangeRoot,
      command: "inspect",
      runId: "2".repeat(32),
      catalog,
    });
    expect(summary.artifactFileCount).toBe(24);
    expect(await readdir(destination)).toHaveLength(24);
    expect(
      (await readdir(path.dirname(destination))).filter((x) =>
        x.startsWith(".inspect-"),
      ),
    ).toEqual([]);
  });
});

describe("Task 4 golden transaction fault injection", () => {
  it.each([
    ["before-directory-create", null],
    ["after-directory-create", "test/image-output-validation/goldens"],
    ["after-directory-create", "profile"],
    ["before-png-temp-write", null],
    ["after-png-temp-write", null],
    ["before-png-rename", null],
    ["before-manifest-temp-write", null],
    ["after-manifest-temp-write", null],
    ["before-manifest-rename", null],
    ["before-obsolete-cleanup", null],
  ])("restores the initial absent state after %s", async (point, detail) => {
    const { catalog, root, runRoot } = await setup();
    const requestRoot = await mkdtemp(path.join(os.tmpdir(), "task4-request-"));
    roots.push(requestRoot);
    const request = await updateRequest(requestRoot, catalog, PNG);
    let count = 0;
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        runRoot,
        exchangeRoot: request.exchangeRoot,
        command: "update",
        runId: "b".repeat(32),
        catalog,
        testHooks: {
          onStep(name, observedDetail) {
            if (name !== point) return;
            if (
              detail === "profile" &&
              observedDetail !==
                `test/image-output-validation/goldens/${catalog.selected.profileId}`
            )
              return;
            if (detail && detail !== "profile" && observedDetail !== detail)
              return;
            count++;
            throw new Error(`injected ${point}`);
          },
        },
      }),
    ).rejects.toMatchObject({
      code: "filesystem_write_failure",
      stage: "host_writeback",
    });
    expect(count).toBe(1);
    await expect(
      lstat(path.join(root, "test/image-output-validation/goldens")),
    ).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("persists original bytes in OS-temp before mutation and restores them", async () => {
    const { catalog, root, runRoot } = await setup();
    const firstRequestRoot = await mkdtemp(
      path.join(os.tmpdir(), "task4-request-"),
    );
    roots.push(firstRequestRoot);
    const first = await updateRequest(firstRequestRoot, catalog, PNG);
    await processTask4ExchangeV1({
      repoRoot: root,
      runRoot,
      exchangeRoot: first.exchangeRoot,
      command: "update",
      runId: "c".repeat(32),
      catalog,
    });
    const secondRunRoot = await mkdtemp(path.join(os.tmpdir(), "task4-run-"));
    const secondRequestRoot = await mkdtemp(
      path.join(os.tmpdir(), "task4-request-"),
    );
    roots.push(secondRunRoot, secondRequestRoot);
    const changed = Buffer.concat([PNG, Buffer.from([3])]);
    const second = await updateRequest(secondRequestRoot, catalog, changed);
    let backedUp = 0;
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        runRoot: secondRunRoot,
        exchangeRoot: second.exchangeRoot,
        command: "update",
        runId: "d".repeat(32),
        catalog,
        testHooks: {
          onStep(name) {
            if (name === "after-original-backup") backedUp++;
            if (name === "before-manifest-rename")
              throw new Error("injected manifest rename failure");
          },
        },
      }),
    ).rejects.toMatchObject({ code: "filesystem_write_failure" });
    expect(backedUp).toBe(9);
    const profileRoot = path.join(
      root,
      "test/image-output-validation/goldens",
      catalog.selected.profileId,
    );
    for (const entry of first.value.entries)
      expect(await readFile(path.join(profileRoot, entry.fileName))).toEqual(
        PNG,
      );
    expect(await readFile(path.join(profileRoot, "manifest.json"))).toEqual(
      goldenManifestBytesV1(first.value),
    );
  });

  it("removes a partially-written mid-PNG temp and restores absent directories", async () => {
    const { catalog, root, runRoot } = await setup();
    const requestRoot = await mkdtemp(path.join(os.tmpdir(), "task4-request-"));
    roots.push(requestRoot);
    const request = await updateRequest(requestRoot, catalog, PNG);
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        runRoot,
        exchangeRoot: request.exchangeRoot,
        command: "update",
        runId: "1".repeat(32),
        catalog,
        testHooks: {
          async writeTemporaryFile({ phase, target, bytes }) {
            if (phase === "png") {
              await writeFile(target, bytes.subarray(0, 4), { flag: "wx" });
              throw new Error("injected partial PNG write failure");
            }
            await writeFile(target, bytes, { flag: "wx" });
          },
        },
      }),
    ).rejects.toMatchObject({ code: "filesystem_write_failure" });
    await expect(
      lstat(path.join(root, "test/image-output-validation/goldens")),
    ).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("commits manifest after every PNG", async () => {
    const { catalog, root, runRoot } = await setup();
    const requestRoot = await mkdtemp(path.join(os.tmpdir(), "task4-request-"));
    roots.push(requestRoot);
    const request = await updateRequest(requestRoot, catalog, PNG);
    const commits = [];
    await processTask4ExchangeV1({
      repoRoot: root,
      runRoot,
      exchangeRoot: request.exchangeRoot,
      command: "update",
      runId: "2".repeat(32),
      catalog,
      testHooks: {
        onStep(name, detail) {
          if (name === "after-png-rename" || name === "after-manifest-rename")
            commits.push([name, detail]);
        },
      },
    });
    expect(commits).toHaveLength(9);
    expect(
      commits.slice(0, 8).every(([name]) => name === "after-png-rename"),
    ).toBe(true);
    expect(commits[8][0]).toBe("after-manifest-rename");
  });

  it("keeps a mutation primary when original-byte restoration fails", async () => {
    const { catalog, root, runRoot } = await setup();
    const firstRequestRoot = await mkdtemp(
      path.join(os.tmpdir(), "task4-request-"),
    );
    roots.push(firstRequestRoot);
    const first = await updateRequest(firstRequestRoot, catalog, PNG);
    await processTask4ExchangeV1({
      repoRoot: root,
      runRoot,
      exchangeRoot: first.exchangeRoot,
      command: "update",
      runId: "3".repeat(32),
      catalog,
    });
    const secondRunRoot = await mkdtemp(path.join(os.tmpdir(), "task4-run-"));
    const secondRequestRoot = await mkdtemp(
      path.join(os.tmpdir(), "task4-request-"),
    );
    roots.push(secondRunRoot, secondRequestRoot);
    const second = await updateRequest(
      secondRequestRoot,
      catalog,
      Buffer.concat([PNG, Buffer.from([4])]),
    );
    let restoreFailureInjected = false;
    let observed;
    try {
      await processTask4ExchangeV1({
        repoRoot: root,
        runRoot: secondRunRoot,
        exchangeRoot: second.exchangeRoot,
        command: "update",
        runId: "4".repeat(32),
        catalog,
        testHooks: {
          onStep(name) {
            if (name === "before-manifest-rename")
              throw new Error("injected manifest failure");
            if (!restoreFailureInjected && name === "before-rollback-target") {
              restoreFailureInjected = true;
              throw new Error("injected original restore failure");
            }
          },
        },
      });
    } catch (error) {
      observed = error;
    }
    expect(observed).toMatchObject({
      code: "filesystem_write_failure",
      stage: "host_writeback",
      secondaryFailures: [
        expect.objectContaining({
          code: "filesystem_write_failure",
          stage: "host_writeback",
        }),
      ],
    });
  });

  it.each([
    "before-rollback-temp-remove",
    "before-rollback-target",
    "before-rollback-directory-remove",
  ])("keeps the primary and reports %s as secondary", async (rollbackPoint) => {
    const { catalog, root, runRoot } = await setup();
    const requestRoot = await mkdtemp(path.join(os.tmpdir(), "task4-request-"));
    roots.push(requestRoot);
    const request = await updateRequest(requestRoot, catalog, PNG);
    let injectedPrimary = false;
    let injectedRollback = false;
    let observed;
    try {
      await processTask4ExchangeV1({
        repoRoot: root,
        runRoot,
        exchangeRoot: request.exchangeRoot,
        command: "update",
        runId: "e".repeat(32),
        catalog,
        testHooks: {
          onStep(name) {
            if (!injectedPrimary && name === "before-png-rename") {
              injectedPrimary = true;
              throw new Error("injected primary");
            }
            if (!injectedRollback && name === rollbackPoint) {
              injectedRollback = true;
              throw new Error("injected rollback");
            }
          },
        },
      });
    } catch (error) {
      observed = error;
    }
    expect(observed).toMatchObject({
      code: "filesystem_write_failure",
      stage: "host_writeback",
    });
    expect(observed.secondaryFailures).toEqual([
      expect.objectContaining({
        code: "filesystem_write_failure",
        stage: "host_writeback",
      }),
    ]);
  });
});

describe("Task 4 existing golden integrity preflight", () => {
  it.each([
    ["missing", "golden_missing"],
    ["sha", "golden_manifest_failure"],
    ["signature", "golden_manifest_failure"],
    ["extra", "golden_manifest_failure"],
    ["orphan", "golden_manifest_failure"],
    ["subdirectory", "golden_manifest_failure"],
    ["symlink", "filesystem_path_failure"],
  ])("rejects %s without repairing the destination", async (kind, code) => {
    const { catalog, root, runRoot } = await setup();
    const firstRequestRoot = await mkdtemp(
      path.join(os.tmpdir(), "task4-request-"),
    );
    roots.push(firstRequestRoot);
    const first = await updateRequest(firstRequestRoot, catalog, PNG);
    await processTask4ExchangeV1({
      repoRoot: root,
      runRoot,
      exchangeRoot: first.exchangeRoot,
      command: "update",
      runId: "f".repeat(32),
      catalog,
    });
    const profileRoot = path.join(
      root,
      "test/image-output-validation/goldens",
      catalog.selected.profileId,
    );
    const target = path.join(profileRoot, first.value.entries[0].fileName);
    if (kind === "missing") await rm(target);
    if (kind === "sha")
      await writeFile(target, Buffer.concat([PNG, Buffer.from([8])]));
    if (kind === "signature") await writeFile(target, Buffer.from("bad"));
    if (kind === "extra")
      await writeFile(path.join(profileRoot, "extra.txt"), "x");
    if (kind === "orphan")
      await writeFile(path.join(profileRoot, "orphan.png"), PNG);
    if (kind === "subdirectory") await mkdir(path.join(profileRoot, "nested"));
    if (kind === "symlink") {
      await rm(target);
      const linkTarget = path.join(root, "link-target");
      await mkdir(linkTarget);
      await symlink(linkTarget, target, "junction");
    }
    const observedBefore = await readdir(profileRoot);
    const secondRunRoot = await mkdtemp(path.join(os.tmpdir(), "task4-run-"));
    const secondRequestRoot = await mkdtemp(
      path.join(os.tmpdir(), "task4-request-"),
    );
    roots.push(secondRunRoot, secondRequestRoot);
    const second = await updateRequest(secondRequestRoot, catalog, PNG);
    await expect(
      processTask4ExchangeV1({
        repoRoot: root,
        runRoot: secondRunRoot,
        exchangeRoot: second.exchangeRoot,
        command: "update",
        runId: "0".repeat(32),
        catalog,
      }),
    ).rejects.toMatchObject({ code });
    expect(await readdir(profileRoot)).toEqual(observedBefore);
    if (kind === "missing")
      await expect(readFile(target)).rejects.toMatchObject({ code: "ENOENT" });
    if (kind === "sha")
      expect(await readFile(target)).toEqual(
        Buffer.concat([PNG, Buffer.from([8])]),
      );
    if (kind === "signature")
      expect(await readFile(target)).toEqual(Buffer.from("bad"));
  });
});

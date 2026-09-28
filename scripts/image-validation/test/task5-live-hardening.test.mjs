import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  BUILD_CONTEXT_PATH,
  SOURCE_IDENTITY_PATH,
  verifyContextExactSetsV1,
} from "../context.mjs";
import {
  buildContextHashV1,
  canonicalJsonBytesV1,
  compareCanonicalPathV1,
  sha256HexV1,
  sourceIdentityHashV1,
} from "../contracts.mjs";
import { discoverRepositoryRootV1 } from "../filesystem.mjs";
import { runImageValidationFoundationV1 } from "../host.mjs";

const PAGE_PATH = "apps/web/app/dev/image-output-validation/page.tsx";

const native = (root, relative) => path.join(root, ...relative.split("/"));

async function snapshot(root) {
  const result = {};
  for (const name of (await readdir(root)).sort())
    result[name] = sha256HexV1(await readFile(path.join(root, name)));
  return result;
}

async function applyExternalRequestProjectionV1(context) {
  const pagePath = native(context.contextRoot, PAGE_PATH);
  const original = await readFile(pagePath, "utf8");
  const marker = "return <ImageOutputValidationBridgeHost />;";
  if (!original.includes(marker))
    throw new Error("The validation page projection marker is unavailable.");
  const projectedBytes = Buffer.from(
    original.replace(
      marker,
      'return (<><ImageOutputValidationBridgeHost /><img src="https://example.invalid/task5-external-request-proof.png" alt="" /></>);',
    ),
  );
  await writeFile(pagePath, projectedBytes);

  const sourcePath = native(context.contextRoot, SOURCE_IDENTITY_PATH);
  const source = JSON.parse(await readFile(sourcePath, "utf8"));
  const sourceFiles = source.files.map((entry) =>
    entry.path === PAGE_PATH
      ? {
          ...entry,
          byteLength: projectedBytes.byteLength,
          sha256: sha256HexV1(projectedBytes),
        }
      : entry,
  );
  const sourceIdentity = {
    version: 1,
    files: sourceFiles,
    repositorySourceIdentitySha256: sourceIdentityHashV1(sourceFiles),
  };
  const sourceBytes = canonicalJsonBytesV1(sourceIdentity);
  await writeFile(sourcePath, sourceBytes);

  const manifestPath = native(context.contextRoot, BUILD_CONTEXT_PATH);
  const current = JSON.parse(await readFile(manifestPath, "utf8"));
  const replacements = new Map([
    [PAGE_PATH, projectedBytes],
    [SOURCE_IDENTITY_PATH, sourceBytes],
  ]);
  const base = {
    ...current,
    repositorySourceIdentitySha256:
      sourceIdentity.repositorySourceIdentitySha256,
    files: current.files
      .map((entry) => {
        const bytes = replacements.get(entry.path);
        return bytes
          ? {
              ...entry,
              byteLength: bytes.byteLength,
              sha256: sha256HexV1(bytes),
            }
          : entry;
      })
      .sort((left, right) => compareCanonicalPathV1(left.path, right.path)),
  };
  delete base.buildContextSha256;
  const manifest = {
    ...base,
    buildContextSha256: buildContextHashV1(base),
  };
  await writeFile(manifestPath, canonicalJsonBytesV1(manifest));
  await verifyContextExactSetsV1(
    context.contextRoot,
    context.contextFileSet,
    context.contextDirectorySet,
  );
  return { ...context, sourceIdentity, manifest };
}

describe.skipIf(process.env.APP_PROMO_TASK5_LIVE_HARDENING !== "1")(
  "Task 5 private live external-request proof",
  () => {
    it("rejects the shadow-only external request and leaves goldens immutable", async () => {
      const repoRoot = await discoverRepositoryRootV1(import.meta.url);
      const goldenRoot = path.join(
        repoRoot,
        "test/image-output-validation/goldens/linux-x64-726837e5b87a",
      );
      const before = await snapshot(goldenRoot);
      await expect(
        runImageValidationFoundationV1("prepare", {
          task5ContextProjection: applyExternalRequestProjectionV1,
        }),
      ).rejects.toMatchObject({
        code: "browser_resource_failure",
        stage: "external_request",
      });
      expect(await snapshot(goldenRoot)).toEqual(before);
    }, 900_000);
  },
);

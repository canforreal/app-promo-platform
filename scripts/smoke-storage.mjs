import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  LocalDiskStorage,
  StorageError,
} from "../packages/storage/dist/index.js";

const root = await mkdtemp(join(tmpdir(), "app-promo-storage-smoke-"));

try {
  const storage = await LocalDiskStorage.create(join(root, "persistent"));
  const key = "private/smoke/probe.txt";
  const expected = new TextEncoder().encode("phase-0-storage-smoke");

  await storage.put(key, expected);
  assert.equal(await storage.exists(key), true);
  assert.deepEqual(await storage.get(key), expected);
  assert.equal(await storage.delete(key), true);
  assert.equal(await storage.exists(key), false);

  await assert.rejects(
    storage.put("../../outside.txt", expected),
    (error) => error instanceof StorageError && error.code === "INVALID_KEY",
  );

  console.log("LocalDiskStorage smoke test passed.");
} finally {
  await rm(root, { force: true, recursive: true });
}

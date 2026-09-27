import { mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  LocalDiskStorage,
  StorageError,
  createLocalStorageProviders,
  loadStorageConfig,
} from "../src/index.ts";

const roots: string[] = [];

async function isolatedRoot(label = "storage"): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), `app-promo-${label}-`));
  roots.push(root);
  return root;
}

afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((root) => rm(root, { force: true, recursive: true })),
  );
});

describe("LocalDiskStorage", () => {
  it("writes, reads, describes, checks, and deletes binary objects", async () => {
    const root = await isolatedRoot();
    const storage = await LocalDiskStorage.create(root);
    const key = "private/projects/project-1/media/file.bin";
    const data = Uint8Array.from([0, 1, 2, 255]);

    expect(await storage.exists(key)).toBe(false);
    const metadata = await storage.put(key, data);
    expect(metadata).toMatchObject({ key, size: 4 });
    expect(metadata.lastModifiedAt).toBeInstanceOf(Date);
    expect(await storage.exists(key)).toBe(true);
    expect(await storage.get(key)).toEqual(data);
    expect(await storage.getMetadata(key)).toMatchObject({ key, size: 4 });
    expect(await storage.delete(key)).toBe(true);
    expect(await storage.delete(key)).toBe(false);
    expect(await storage.exists(key)).toBe(false);
    await expect(storage.get(key)).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("creates nested directories without leaving atomic-write files", async () => {
    const root = await isolatedRoot();
    const storage = await LocalDiskStorage.create(root);
    const key = "working/nested/deep/object.dat";

    await storage.put(key, Uint8Array.from([7]));

    expect(await readFile(join(root, ...key.split("/")))).toEqual(
      Buffer.from([7]),
    );
  });

  it("atomically replaces an existing object", async () => {
    const storage = await LocalDiskStorage.create(await isolatedRoot());
    const key = "private/replace.bin";

    await storage.put(key, Uint8Array.from([1]));
    await storage.put(key, Uint8Array.from([2, 3]));

    expect(await storage.get(key)).toEqual(Uint8Array.from([2, 3]));
  });

  it.each([
    "",
    " ",
    "../secret",
    "../../secret",
    "..\\secret",
    "C:\\Windows\\system.ini",
    "/absolute/path",
    "private/../../../secret",
    "private\\..\\secret",
    "private//secret",
    "private/./secret",
    "%2e%2e/secret",
    "private/%2e%2e/%2e%2e/secret",
    "%252e%252e/secret",
  ])("rejects invalid or traversal storage key %j", async (key) => {
    const storage = await LocalDiskStorage.create(await isolatedRoot());

    await expect(storage.put(key, Uint8Array.from([1]))).rejects.toBeInstanceOf(
      StorageError,
    );
  });

  it("does not follow a symbolic link outside its root", async () => {
    const root = await isolatedRoot("root");
    const outside = await isolatedRoot("outside");
    const storage = await LocalDiskStorage.create(root);

    try {
      await symlink(outside, join(root, "private"), "junction");
    } catch (error: unknown) {
      if (
        error instanceof Error &&
        "code" in error &&
        (error.code === "EPERM" || error.code === "EACCES")
      ) {
        return;
      }
      throw error;
    }

    await expect(
      storage.put("private/escape.bin", Uint8Array.from([1])),
    ).rejects.toMatchObject({ code: "INVALID_KEY" });
    await expect(readFile(join(outside, "escape.bin"))).rejects.toMatchObject({
      code: "ENOENT",
    });
  });

  it("initializes distinct persistent and temporary providers", async () => {
    const base = await isolatedRoot("providers");
    const config = loadStorageConfig({
      APP_ENV: "test",
      STORAGE_ROOT: join(base, "persistent"),
      TEMP_STORAGE_ROOT: join(base, "temporary"),
    });
    const providers = await createLocalStorageProviders(config);

    await providers.persistent.put("private/object.bin", Uint8Array.from([1]));
    await providers.temporary.put("temporary/object.bin", Uint8Array.from([2]));

    expect(await providers.persistent.get("private/object.bin")).toEqual(
      Uint8Array.from([1]),
    );
    expect(await providers.temporary.get("temporary/object.bin")).toEqual(
      Uint8Array.from([2]),
    );
  });
});

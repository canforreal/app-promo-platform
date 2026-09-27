import {
  lstat,
  mkdir,
  open,
  readFile,
  realpath,
  rename,
  stat,
  unlink,
} from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
import { randomUUID } from "node:crypto";

import { StorageError, type StorageErrorCode } from "./errors.js";
import { validateStorageKey } from "./key.js";
import type { StorageObjectMetadata, StorageProvider } from "./provider.js";

interface NodeError extends Error {
  code?: string;
}

function hasCode(error: unknown, code: string): boolean {
  return error instanceof Error && (error as NodeError).code === code;
}

function normalizeError(error: unknown, code: StorageErrorCode): StorageError {
  return error instanceof StorageError
    ? error
    : new StorageError(code, { cause: error });
}

export class LocalDiskStorage implements StorageProvider {
  private constructor(private readonly root: string) {}

  static async create(root: string): Promise<LocalDiskStorage> {
    const configuredRoot = resolve(root);
    try {
      await mkdir(configuredRoot, { mode: 0o700, recursive: true });
      const rootStatus = await lstat(configuredRoot);
      if (!rootStatus.isDirectory() || rootStatus.isSymbolicLink()) {
        throw new StorageError("ROOT_UNAVAILABLE");
      }
      const storage = new LocalDiskStorage(await realpath(configuredRoot));
      await storage.healthCheck();
      return storage;
    } catch (error: unknown) {
      throw normalizeError(error, "ROOT_UNAVAILABLE");
    }
  }

  async put(key: string, data: Uint8Array): Promise<StorageObjectMetadata> {
    const target = this.pathFor(key);
    const parent = dirname(target);
    let temporaryPath: string | undefined;
    try {
      await this.ensureSafeDirectory(parent);
      await this.assertNotLink(target);

      temporaryPath = resolve(parent, `.storage-write-${randomUUID()}`);
      const handle = await open(temporaryPath, "wx", 0o600);
      try {
        await handle.writeFile(data);
        await handle.sync();
      } finally {
        await handle.close();
      }
      await rename(temporaryPath, target);
      temporaryPath = undefined;
      return await this.getMetadata(key);
    } catch (error: unknown) {
      if (temporaryPath) {
        await unlink(temporaryPath).catch(() => undefined);
      }
      throw normalizeError(error, "WRITE_FAILED");
    }
  }

  async get(key: string): Promise<Uint8Array> {
    const target = this.pathFor(key);
    try {
      await this.assertNoLinks(target);
      return Uint8Array.from(await readFile(target));
    } catch (error: unknown) {
      throw normalizeError(
        error,
        hasCode(error, "ENOENT") ? "NOT_FOUND" : "READ_FAILED",
      );
    }
  }

  async exists(key: string): Promise<boolean> {
    const target = this.pathFor(key);
    try {
      await this.assertNoLinks(target);
      return (await stat(target)).isFile();
    } catch (error: unknown) {
      if (hasCode(error, "ENOENT")) {
        return false;
      }
      throw normalizeError(error, "READ_FAILED");
    }
  }

  async delete(key: string): Promise<boolean> {
    const target = this.pathFor(key);
    try {
      await this.assertNoLinks(target);
      await unlink(target);
      return true;
    } catch (error: unknown) {
      if (hasCode(error, "ENOENT")) {
        return false;
      }
      throw normalizeError(error, "DELETE_FAILED");
    }
  }

  async getMetadata(key: string): Promise<StorageObjectMetadata> {
    const target = this.pathFor(key);
    try {
      await this.assertNoLinks(target);
      const details = await stat(target);
      if (!details.isFile()) {
        throw new StorageError("NOT_FOUND");
      }
      return {
        key: validateStorageKey(key),
        lastModifiedAt: details.mtime,
        size: details.size,
      };
    } catch (error: unknown) {
      throw normalizeError(
        error,
        hasCode(error, "ENOENT") ? "NOT_FOUND" : "METADATA_FAILED",
      );
    }
  }

  async healthCheck(): Promise<void> {
    const probe = resolve(this.root, `.storage-health-${randomUUID()}`);
    try {
      await this.assertNoLinks(this.root);
      const handle = await open(probe, "wx", 0o600);
      await handle.close();
      await unlink(probe);
    } catch (error: unknown) {
      await unlink(probe).catch(() => undefined);
      throw normalizeError(error, "ROOT_UNAVAILABLE");
    }
  }

  private pathFor(key: string): string {
    const validKey = validateStorageKey(key);
    const target = resolve(this.root, ...validKey.split("/"));
    const difference = relative(this.root, target);
    if (
      difference === "" ||
      difference === ".." ||
      difference.startsWith(`..${sep}`)
    ) {
      throw new StorageError("INVALID_KEY");
    }
    return target;
  }

  private async assertNotLink(path: string): Promise<void> {
    try {
      if ((await lstat(path)).isSymbolicLink()) {
        throw new StorageError("INVALID_KEY");
      }
    } catch (error: unknown) {
      if (!hasCode(error, "ENOENT")) {
        throw error;
      }
    }
  }

  private async assertNoLinks(path: string): Promise<void> {
    const difference = relative(this.root, path);
    const segments = difference === "" ? [] : difference.split(sep);
    let current = this.root;
    await this.assertNotLink(current);
    for (const segment of segments) {
      current = resolve(current, segment);
      await this.assertNotLink(current);
    }
  }

  private async ensureSafeDirectory(path: string): Promise<void> {
    const difference = relative(this.root, path);
    const segments = difference === "" ? [] : difference.split(sep);
    let current = this.root;

    for (const segment of segments) {
      current = resolve(current, segment);
      try {
        const details = await lstat(current);
        if (!details.isDirectory() || details.isSymbolicLink()) {
          throw new StorageError("INVALID_KEY");
        }
      } catch (error: unknown) {
        if (!hasCode(error, "ENOENT")) {
          throw error;
        }
        await mkdir(current, { mode: 0o700 });
        const details = await lstat(current);
        if (!details.isDirectory() || details.isSymbolicLink()) {
          throw new StorageError("INVALID_KEY");
        }
      }
    }

    await this.assertNoLinks(path);
  }
}

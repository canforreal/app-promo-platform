import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  MigrationIntegrityError,
  loadMigrations,
} from "../../src/migrations.ts";

const temporaryDirectories: string[] = [];

async function createTemporaryDirectory(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "app-promo-migrations-"));
  temporaryDirectories.push(directory);
  return directory;
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { force: true, recursive: true })),
  );
});

describe("migration files", () => {
  it("loads SQL files in deterministic sequence order with checksums", async () => {
    const directory = await createTemporaryDirectory();
    await writeFile(join(directory, "0002_second.sql"), "SELECT 2;\n");
    await writeFile(join(directory, "0001_first.sql"), "SELECT 1;\n");
    await writeFile(join(directory, "README.md"), "ignored documentation");

    const migrations = await loadMigrations(directory);

    expect(migrations.map((migration) => migration.id)).toEqual([
      "0001_first",
      "0002_second",
    ]);
    expect(migrations[0]?.checksum).toMatch(/^[a-f0-9]{64}$/);
  });

  it("rejects malformed names and duplicate numeric sequences", async () => {
    const malformedDirectory = await createTemporaryDirectory();
    await writeFile(join(malformedDirectory, "first.sql"), "SELECT 1;");
    await expect(loadMigrations(malformedDirectory)).rejects.toBeInstanceOf(
      MigrationIntegrityError,
    );

    const duplicateDirectory = await createTemporaryDirectory();
    await writeFile(join(duplicateDirectory, "0001_first.sql"), "SELECT 1;");
    await writeFile(join(duplicateDirectory, "0001_other.sql"), "SELECT 2;");
    await expect(loadMigrations(duplicateDirectory)).rejects.toBeInstanceOf(
      MigrationIntegrityError,
    );
  });
});

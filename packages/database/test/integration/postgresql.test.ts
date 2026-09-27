import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { loadDatabaseConfig } from "../../src/config.ts";
import { createDatabase, type Database } from "../../src/database.ts";
import {
  MigrationExecutionError,
  getMigrationStatus,
  runMigrations,
  type Migration,
} from "../../src/migrations.ts";

let administrativeDatabase: Database | undefined;
let isolatedDatabase: Database | undefined;
let schemaName: string;
let schemaCreated = false;

function migration(sequence: number, name: string, sql: string): Migration {
  const sequenceText = sequence.toString().padStart(4, "0");
  return {
    checksum: `integration-${sequenceText}-${name}`,
    filename: `${sequenceText}_${name}.sql`,
    id: `${sequenceText}_${name}`,
    sequence,
    sql,
  };
}

beforeAll(async () => {
  const config = loadDatabaseConfig({
    APP_ENV: process.env.APP_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
  });
  if (config.appEnv !== "test") {
    throw new Error("Database integration tests require APP_ENV=test.");
  }

  schemaName = `task4_${randomUUID().replaceAll("-", "")}`;
  if (!/^task4_[a-f0-9]{32}$/.test(schemaName)) {
    throw new Error("Refusing to create an invalid integration-test schema.");
  }

  administrativeDatabase = createDatabase(config);
  await administrativeDatabase.healthCheck();
  await administrativeDatabase.query(`CREATE SCHEMA "${schemaName}"`);
  schemaCreated = true;

  const isolatedUrl = new URL(config.connectionString);
  isolatedUrl.searchParams.set("options", `-csearch_path=${schemaName}`);
  isolatedDatabase = createDatabase({
    ...config,
    connectionString: isolatedUrl.toString(),
  });
  await isolatedDatabase.healthCheck();
});

afterAll(async () => {
  await isolatedDatabase?.close();
  if (administrativeDatabase) {
    try {
      if (schemaCreated && /^task4_[a-f0-9]{32}$/.test(schemaName)) {
        await administrativeDatabase.query(
          `DROP SCHEMA "${schemaName}" CASCADE`,
        );
      }
    } finally {
      await administrativeDatabase.close();
    }
  }
});

describe("PostgreSQL foundation integration", () => {
  it("connects, checks health, migrates safely, and isolates failures", async () => {
    if (!isolatedDatabase) {
      throw new Error("Isolated test database was not initialized.");
    }
    const validMigrations = [
      migration(
        1,
        "integration_foundation",
        "CREATE TABLE integration_foundation (id integer PRIMARY KEY)",
      ),
    ];

    await isolatedDatabase.healthCheck();
    await expect(
      runMigrations(isolatedDatabase, validMigrations),
    ).resolves.toEqual({
      applied: ["0001_integration_foundation"],
    });
    await expect(
      runMigrations(isolatedDatabase, validMigrations),
    ).resolves.toEqual({
      applied: [],
    });
    await expect(
      getMigrationStatus(isolatedDatabase, [
        ...validMigrations,
        migration(2, "pending", "SELECT 1"),
      ]),
    ).resolves.toEqual([
      expect.objectContaining({
        id: "0001_integration_foundation",
        state: "applied",
      }),
      expect.objectContaining({ id: "0002_pending", state: "pending" }),
    ]);

    const failureSequence = [
      ...validMigrations,
      migration(2, "fails", "CREATE TABLE integration_failure ("),
      migration(
        3,
        "must_not_run",
        "CREATE TABLE integration_must_not_run (id integer)",
      ),
    ];
    await expect(
      runMigrations(isolatedDatabase, failureSequence),
    ).rejects.toBeInstanceOf(MigrationExecutionError);

    const history = await isolatedDatabase.query<{ migration_id: string }>(
      "SELECT migration_id FROM schema_migrations ORDER BY migration_id",
    );
    const laterTable = await isolatedDatabase.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = current_schema() AND table_name = $1",
      ["integration_must_not_run"],
    );

    expect(history.rows.map((row) => row.migration_id)).toEqual([
      "0001_integration_foundation",
    ]);
    expect(laterTable.rows).toEqual([]);
  });
});

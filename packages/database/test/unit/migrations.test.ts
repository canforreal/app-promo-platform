import type { QueryResultRow } from "pg";
import { describe, expect, it } from "vitest";

import {
  Database,
  type DatabasePoolAdapter,
  type QueryResult,
  type ReleasableDatabaseConnection,
} from "../../src/database.ts";
import {
  MigrationExecutionError,
  MigrationIntegrityError,
  getMigrationStatus,
  runMigrations,
  type Migration,
} from "../../src/migrations.ts";

class MigrationMemoryPool
  implements DatabasePoolAdapter, ReleasableDatabaseConnection
{
  readonly executedSql: string[] = [];
  readonly applied = new Map<
    string,
    { applied_at: string; checksum: string }
  >();
  private transactionInsert:
    { applied_at: string; checksum: string; migration_id: string } | undefined;

  async connect(): Promise<ReleasableDatabaseConnection> {
    return this;
  }

  async end(): Promise<void> {}

  release(): void {}

  async query<Row extends QueryResultRow = QueryResultRow>(
    text: string,
    values: readonly unknown[] = [],
  ): Promise<QueryResult<Row>> {
    const normalized = text.trim().replaceAll(/\s+/g, " ");

    if (normalized.startsWith("SELECT migration_id")) {
      const rows = [...this.applied.entries()].map(([migration_id, value]) => ({
        migration_id,
        ...value,
      }));
      return { rowCount: rows.length, rows: rows as Row[] };
    }

    if (normalized.startsWith("INSERT INTO schema_migrations")) {
      this.transactionInsert = {
        applied_at: "2026-09-19T00:00:00.000Z",
        checksum: String(values[1]),
        migration_id: String(values[0]),
      };
      return { rowCount: 1, rows: [] };
    }

    if (normalized === "COMMIT") {
      if (this.transactionInsert) {
        this.applied.set(this.transactionInsert.migration_id, {
          applied_at: this.transactionInsert.applied_at,
          checksum: this.transactionInsert.checksum,
        });
      }
      this.transactionInsert = undefined;
      return { rowCount: null, rows: [] };
    }

    if (normalized === "ROLLBACK") {
      this.transactionInsert = undefined;
      return { rowCount: null, rows: [] };
    }

    if (
      normalized === "BEGIN" ||
      normalized.startsWith("CREATE TABLE IF NOT EXISTS schema_migrations") ||
      normalized.startsWith("SELECT pg_advisory_")
    ) {
      return { rowCount: null, rows: [] };
    }

    this.executedSql.push(text);
    if (text.includes("FAIL_MIGRATION")) {
      throw new Error("fixture migration failed");
    }
    return { rowCount: null, rows: [] };
  }
}

function migration(sequence: number, name: string, sql: string): Migration {
  const sequenceText = sequence.toString().padStart(4, "0");
  return {
    checksum: `checksum-${sequenceText}-${name}`,
    filename: `${sequenceText}_${name}.sql`,
    id: `${sequenceText}_${name}`,
    sequence,
    sql,
  };
}

describe("migration runner", () => {
  it("applies pending migrations in order and does not reapply them", async () => {
    const pool = new MigrationMemoryPool();
    const database = new Database(pool);
    const migrations = [
      migration(1, "first", "SELECT 'first'"),
      migration(2, "second", "SELECT 'second'"),
    ];

    await expect(runMigrations(database, migrations)).resolves.toEqual({
      applied: ["0001_first", "0002_second"],
    });
    await expect(runMigrations(database, migrations)).resolves.toEqual({
      applied: [],
    });

    expect(pool.executedSql).toEqual(["SELECT 'first'", "SELECT 'second'"]);
  });

  it("does not record a failed migration and stops before later migrations", async () => {
    const pool = new MigrationMemoryPool();
    const database = new Database(pool);
    const migrations = [
      migration(1, "works", "SELECT 'works'"),
      migration(2, "fails", "FAIL_MIGRATION"),
      migration(3, "must_not_run", "SELECT 'must not run'"),
    ];

    await expect(runMigrations(database, migrations)).rejects.toBeInstanceOf(
      MigrationExecutionError,
    );

    expect([...pool.applied.keys()]).toEqual(["0001_works"]);
    expect(pool.executedSql).toEqual(["SELECT 'works'", "FAIL_MIGRATION"]);
  });

  it("reports applied and pending status and rejects modified history", async () => {
    const pool = new MigrationMemoryPool();
    const database = new Database(pool);
    const migrations = [
      migration(1, "applied", "SELECT 1"),
      migration(2, "pending", "SELECT 2"),
    ];
    pool.applied.set("0001_applied", {
      applied_at: "2026-09-19T00:00:00.000Z",
      checksum: migrations[0]?.checksum ?? "",
    });

    await expect(getMigrationStatus(database, migrations)).resolves.toEqual([
      expect.objectContaining({ id: "0001_applied", state: "applied" }),
      expect.objectContaining({ id: "0002_pending", state: "pending" }),
    ]);

    pool.applied.set("0001_applied", {
      applied_at: "2026-09-19T00:00:00.000Z",
      checksum: "unexpected-checksum",
    });
    await expect(runMigrations(database, migrations)).rejects.toBeInstanceOf(
      MigrationIntegrityError,
    );
  });
});

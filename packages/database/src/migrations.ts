import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import type { QueryResultRow } from "pg";

import type { Database, DatabaseConnection } from "./database.ts";

const migrationFilePattern = /^(\d{4})_([a-z0-9]+(?:_[a-z0-9]+)*)\.sql$/;
const migrationLockId = 1_914_020_001;

const createHistoryTableSql = `
  CREATE TABLE IF NOT EXISTS schema_migrations (
    migration_id text PRIMARY KEY,
    checksum text NOT NULL,
    applied_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`;

export const defaultMigrationsDirectory = fileURLToPath(
  new URL("../migrations", import.meta.url),
);

export interface Migration {
  checksum: string;
  filename: string;
  id: string;
  sequence: number;
  sql: string;
}

export type MigrationState = "applied" | "pending" | "modified" | "missing";

export interface MigrationStatus {
  appliedAt?: string;
  filename?: string;
  id: string;
  state: MigrationState;
}

export interface MigrationResult {
  applied: string[];
}

export interface MigrationLogger {
  error(event: string, details: { migrationId: string }): void;
  info(event: string, details: { migrationId: string }): void;
}

interface AppliedMigrationRow extends QueryResultRow {
  applied_at: Date | string;
  checksum: string;
  migration_id: string;
}

export class MigrationIntegrityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MigrationIntegrityError";
  }
}

export class MigrationExecutionError extends Error {
  readonly migrationId: string;

  constructor(migrationId: string, cause: unknown) {
    super(`Migration ${migrationId} failed.`, { cause });
    this.name = "MigrationExecutionError";
    this.migrationId = migrationId;
  }
}

export async function loadMigrations(
  directory = defaultMigrationsDirectory,
): Promise<Migration[]> {
  const filenames = (await readdir(directory)).filter((filename) =>
    filename.endsWith(".sql"),
  );
  const migrations: Migration[] = [];
  const sequences = new Set<number>();

  for (const filename of filenames) {
    const match = migrationFilePattern.exec(filename);
    if (!match) {
      throw new MigrationIntegrityError(
        `Migration filename ${filename} does not match NNNN_readable_name.sql.`,
      );
    }

    const sequenceText = match[1];
    if (sequenceText === undefined) {
      throw new MigrationIntegrityError(
        `Migration ${filename} has no sequence.`,
      );
    }
    const sequence = Number(sequenceText);
    if (sequences.has(sequence)) {
      throw new MigrationIntegrityError(
        `Migration sequence ${sequenceText} is used more than once.`,
      );
    }
    sequences.add(sequence);

    const sql = await readFile(join(directory, filename), "utf8");
    if (!sql.trim()) {
      throw new MigrationIntegrityError(`Migration ${filename} is empty.`);
    }

    migrations.push({
      checksum: createHash("sha256").update(sql).digest("hex"),
      filename,
      id: filename.slice(0, -4),
      sequence,
      sql,
    });
  }

  return migrations.sort((left, right) => left.sequence - right.sequence);
}

async function ensureHistoryTable(
  connection: DatabaseConnection,
): Promise<void> {
  await connection.query(createHistoryTableSql);
}

async function readAppliedMigrations(
  connection: DatabaseConnection,
): Promise<AppliedMigrationRow[]> {
  const result = await connection.query<AppliedMigrationRow>(
    "SELECT migration_id, checksum, applied_at FROM schema_migrations ORDER BY migration_id",
  );
  return result.rows;
}

function calculateStatus(
  migrations: readonly Migration[],
  appliedRows: readonly AppliedMigrationRow[],
): MigrationStatus[] {
  const localById = new Map(
    migrations.map((migration) => [migration.id, migration]),
  );
  const appliedById = new Map(
    appliedRows.map((row) => [row.migration_id, row]),
  );
  const status: MigrationStatus[] = migrations.map((migration) => {
    const applied = appliedById.get(migration.id);
    if (!applied) {
      return {
        filename: migration.filename,
        id: migration.id,
        state: "pending",
      };
    }

    return {
      appliedAt:
        applied.applied_at instanceof Date
          ? applied.applied_at.toISOString()
          : applied.applied_at,
      filename: migration.filename,
      id: migration.id,
      state: applied.checksum === migration.checksum ? "applied" : "modified",
    };
  });

  for (const applied of appliedRows) {
    if (!localById.has(applied.migration_id)) {
      status.push({
        appliedAt:
          applied.applied_at instanceof Date
            ? applied.applied_at.toISOString()
            : applied.applied_at,
        id: applied.migration_id,
        state: "missing",
      });
    }
  }

  return status;
}

function assertMigrationIntegrity(status: readonly MigrationStatus[]): void {
  const invalid = status.find(
    (migration) =>
      migration.state === "modified" || migration.state === "missing",
  );
  if (invalid) {
    throw new MigrationIntegrityError(
      `Applied migration ${invalid.id} is ${invalid.state}; refusing to continue.`,
    );
  }
}

async function withMigrationLock<Result>(
  database: Database,
  operation: (connection: DatabaseConnection) => Promise<Result>,
): Promise<Result> {
  return database.withConnection(async (connection) => {
    await connection.query("SELECT pg_advisory_lock($1)", [migrationLockId]);
    let outcome:
      { error: unknown; success: false } | { success: true; value: Result };
    try {
      outcome = { success: true, value: await operation(connection) };
    } catch (error: unknown) {
      outcome = { error, success: false };
    }

    let unlockError: unknown;
    let unlockFailed = false;
    try {
      await connection.query("SELECT pg_advisory_unlock($1)", [
        migrationLockId,
      ]);
    } catch (error: unknown) {
      unlockError = error;
      unlockFailed = true;
    }

    if (!outcome.success) {
      throw outcome.error;
    }
    if (unlockFailed) {
      throw unlockError;
    }
    return outcome.value;
  });
}

export async function getMigrationStatus(
  database: Database,
  migrations: readonly Migration[],
): Promise<MigrationStatus[]> {
  return withMigrationLock(database, async (connection) => {
    await ensureHistoryTable(connection);
    return calculateStatus(migrations, await readAppliedMigrations(connection));
  });
}

export async function runMigrations(
  database: Database,
  migrations: readonly Migration[],
  logger?: MigrationLogger,
): Promise<MigrationResult> {
  return withMigrationLock(database, async (connection) => {
    await ensureHistoryTable(connection);
    const initialStatus = calculateStatus(
      migrations,
      await readAppliedMigrations(connection),
    );
    assertMigrationIntegrity(initialStatus);

    const pendingIds = new Set(
      initialStatus
        .filter((migration) => migration.state === "pending")
        .map((migration) => migration.id),
    );
    const applied: string[] = [];

    for (const migration of migrations) {
      if (!pendingIds.has(migration.id)) {
        continue;
      }

      logger?.info("migration_started", { migrationId: migration.id });
      await connection.query("BEGIN");
      try {
        await connection.query(migration.sql);
        await connection.query(
          "INSERT INTO schema_migrations (migration_id, checksum) VALUES ($1, $2)",
          [migration.id, migration.checksum],
        );
        await connection.query("COMMIT");
        applied.push(migration.id);
        logger?.info("migration_completed", { migrationId: migration.id });
      } catch (error: unknown) {
        try {
          await connection.query("ROLLBACK");
        } catch {
          // Preserve the original migration error; a broken connection releases below.
        }
        logger?.error("migration_failed", { migrationId: migration.id });
        throw new MigrationExecutionError(migration.id, error);
      }
    }

    return { applied };
  });
}

import type { QueryResultRow } from "pg";
import { describe, expect, it, vi } from "vitest";

import {
  Database,
  type DatabasePoolAdapter,
  type QueryResult,
  type ReleasableDatabaseConnection,
} from "../../src/database.ts";

class RecordingPool
  implements DatabasePoolAdapter, ReleasableDatabaseConnection
{
  readonly queries: Array<{ text: string; values: readonly unknown[] }> = [];
  readonly end = vi.fn(async () => undefined);
  readonly release = vi.fn();

  async connect(): Promise<ReleasableDatabaseConnection> {
    return this;
  }

  async query<Row extends QueryResultRow = QueryResultRow>(
    text: string,
    values: readonly unknown[] = [],
  ): Promise<QueryResult<Row>> {
    this.queries.push({ text, values });
    const rows = text === "SELECT 1 AS ok" ? [{ ok: 1 }] : [];
    return { rowCount: rows.length, rows: rows as Row[] };
  }
}

describe("database pool foundation", () => {
  it("runs a lightweight health query", async () => {
    const pool = new RecordingPool();
    const database = new Database(pool);

    await database.healthCheck();

    expect(pool.queries).toContainEqual({ text: "SELECT 1 AS ok", values: [] });
  });

  it("commits successful transactions and rolls failed transactions back", async () => {
    const pool = new RecordingPool();
    const database = new Database(pool);

    await database.withTransaction(async (transaction) => {
      await transaction.query("SELECT $1::text", ["safe-value"]);
    });
    await expect(
      database.withTransaction(async () => {
        throw new Error("operation failed");
      }),
    ).rejects.toThrow("operation failed");

    expect(pool.queries.map((query) => query.text)).toEqual([
      "BEGIN",
      "SELECT $1::text",
      "COMMIT",
      "BEGIN",
      "ROLLBACK",
    ]);
    expect(pool.release).toHaveBeenCalledTimes(2);
  });

  it("closes the underlying pool only once", async () => {
    const pool = new RecordingPool();
    const database = new Database(pool);

    await Promise.all([database.close(), database.close()]);

    expect(pool.end).toHaveBeenCalledOnce();
    await expect(database.healthCheck()).rejects.toThrow("closed");
  });
});

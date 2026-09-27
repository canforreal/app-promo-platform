import { Pool, type PoolClient, type QueryResultRow } from "pg";

import type { DatabaseConfig } from "./config.ts";

export interface QueryResult<Row> {
  rowCount: number | null;
  rows: Row[];
}

export interface DatabaseConnection {
  query<Row extends QueryResultRow = QueryResultRow>(
    text: string,
    values?: readonly unknown[],
  ): Promise<QueryResult<Row>>;
}

export interface ReleasableDatabaseConnection extends DatabaseConnection {
  release(): void;
}

export interface DatabasePoolAdapter extends DatabaseConnection {
  connect(): Promise<ReleasableDatabaseConnection>;
  end(): Promise<void>;
}

export interface DatabaseHealth {
  healthCheck(): Promise<void>;
}

export interface DatabaseLifecycle extends DatabaseHealth {
  close(): Promise<void>;
}

class PgPoolAdapter implements DatabasePoolAdapter {
  constructor(private readonly pool: Pool) {}

  async query<Row extends QueryResultRow = QueryResultRow>(
    text: string,
    values: readonly unknown[] = [],
  ): Promise<QueryResult<Row>> {
    return this.pool.query<Row>(text, [...values]);
  }

  async connect(): Promise<ReleasableDatabaseConnection> {
    return new PgClientAdapter(await this.pool.connect());
  }

  async end(): Promise<void> {
    await this.pool.end();
  }
}

class PgClientAdapter implements ReleasableDatabaseConnection {
  constructor(private readonly client: PoolClient) {}

  async query<Row extends QueryResultRow = QueryResultRow>(
    text: string,
    values: readonly unknown[] = [],
  ): Promise<QueryResult<Row>> {
    return this.client.query<Row>(text, [...values]);
  }

  release(): void {
    this.client.release();
  }
}

export class Database implements DatabaseLifecycle, DatabaseConnection {
  private closePromise: Promise<void> | undefined;

  constructor(private readonly pool: DatabasePoolAdapter) {}

  async query<Row extends QueryResultRow = QueryResultRow>(
    text: string,
    values: readonly unknown[] = [],
  ): Promise<QueryResult<Row>> {
    if (this.closePromise) {
      throw new Error("Database pool is closed.");
    }

    return this.pool.query<Row>(text, values);
  }

  async healthCheck(): Promise<void> {
    const result = await this.query<{ ok: number }>("SELECT 1 AS ok");

    if (result.rows[0]?.ok !== 1) {
      throw new Error("Database health query returned an unexpected result.");
    }
  }

  async withConnection<Result>(
    operation: (connection: DatabaseConnection) => Promise<Result>,
  ): Promise<Result> {
    if (this.closePromise) {
      throw new Error("Database pool is closed.");
    }

    const connection = await this.pool.connect();
    try {
      return await operation(connection);
    } finally {
      connection.release();
    }
  }

  async withTransaction<Result>(
    operation: (transaction: DatabaseConnection) => Promise<Result>,
  ): Promise<Result> {
    return this.withConnection(async (connection) => {
      await connection.query("BEGIN");
      try {
        const result = await operation(connection);
        await connection.query("COMMIT");
        return result;
      } catch (error: unknown) {
        try {
          await connection.query("ROLLBACK");
        } catch (rollbackError: unknown) {
          throw new AggregateError(
            [error, rollbackError],
            "Database transaction and rollback both failed.",
          );
        }
        throw error;
      }
    });
  }

  close(): Promise<void> {
    this.closePromise ??= this.pool.end();
    return this.closePromise;
  }
}

export function createDatabase(config: DatabaseConfig): Database {
  return new Database(
    new PgPoolAdapter(
      new Pool({
        application_name: "app-promo-platform",
        connectionString: config.connectionString,
        connectionTimeoutMillis: 5_000,
        idleTimeoutMillis: 30_000,
        max: 10,
      }),
    ),
  );
}

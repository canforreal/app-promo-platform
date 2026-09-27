import { loadDatabaseConfig } from "./config.ts";
import { createDatabase } from "./database.ts";
import {
  getMigrationStatus,
  loadMigrations,
  runMigrations,
  type MigrationLogger,
} from "./migrations.ts";

const command = process.argv[2];
let database: ReturnType<typeof createDatabase> | undefined;

const logger: MigrationLogger = {
  error: (event, details) => console.error(event, details),
  info: (event, details) => console.info(event, details),
};

try {
  const config = loadDatabaseConfig(process.env);
  database = createDatabase(config);
  const migrations = await loadMigrations();
  await database.healthCheck();

  if (command === "migrate") {
    const result = await runMigrations(database, migrations, logger);
    console.info(
      result.applied.length === 0
        ? "Database is already up to date."
        : `Applied ${result.applied.length} migration(s).`,
    );
  } else if (command === "status") {
    const status = await getMigrationStatus(database, migrations);
    if (status.length === 0) {
      console.info(
        "No application migrations exist; migration history is ready.",
      );
    } else {
      for (const migration of status) {
        console.info(`${migration.id}: ${migration.state}`);
      }
    }

    if (
      status.some(
        (migration) =>
          migration.state === "modified" || migration.state === "missing",
      )
    ) {
      process.exitCode = 1;
    }
  } else {
    throw new Error("Expected command: migrate or status.");
  }
} catch (error: unknown) {
  console.error(
    error instanceof Error ? error.message : "Database command failed.",
  );
  process.exitCode = 1;
} finally {
  await database?.close();
}

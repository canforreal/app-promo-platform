import {
  DatabaseConfigurationError,
  createDatabase,
} from "@app-promo/database";
import { StorageConfigurationError } from "@app-promo/storage";
import {
  EnvironmentConfigurationError,
  loadApiConfig,
} from "./config/environment.ts";
import { startServer, stopServer } from "./server.ts";

try {
  const config = loadApiConfig(process.env);
  const database = createDatabase(config.database);
  const app = await startServer(config, database);
  let shutdownPromise: Promise<void> | undefined;

  function requestShutdown(signal: NodeJS.Signals) {
    shutdownPromise ??= stopServer(app, database, signal).catch(
      (error: unknown) => {
        app.log.error({ err: error, signal }, "API shutdown failed");
        process.exitCode = 1;
      },
    );
  }

  process.once("SIGINT", () => requestShutdown("SIGINT"));
  process.once("SIGTERM", () => requestShutdown("SIGTERM"));
} catch (error: unknown) {
  const message =
    error instanceof EnvironmentConfigurationError ||
    error instanceof DatabaseConfigurationError ||
    error instanceof StorageConfigurationError
      ? error.message
      : "API startup failed.";

  console.error(
    JSON.stringify({
      level: "error",
      event: "api_startup_failed",
      message,
    }),
  );
  process.exitCode = 1;
}

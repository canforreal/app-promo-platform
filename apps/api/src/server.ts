import type { FastifyInstance } from "fastify";
import type { DatabaseLifecycle } from "@app-promo/database";

import { buildApp, type BuildAppOptions } from "./app.ts";
import type { ApiConfig } from "./config/environment.ts";

export async function startServer(
  config: ApiConfig,
  database: DatabaseLifecycle,
  options: BuildAppOptions = {},
): Promise<FastifyInstance> {
  const app = buildApp(config, database, options);

  try {
    await database.healthCheck();
    app.log.info("Database connection initialized");
    await app.listen({ host: config.host, port: config.port });
    app.log.info(
      { appEnv: config.appEnv, host: config.host, port: config.port },
      "API started",
    );
    return app;
  } catch (error: unknown) {
    app.log.error({ err: error }, "API startup failed");
    const cleanupResults = await Promise.allSettled([
      app.close(),
      database.close(),
    ]);
    const cleanupFailures = cleanupResults.filter(
      (result) => result.status === "rejected",
    );
    if (cleanupFailures.length > 0) {
      app.log.error(
        { cleanupFailureCount: cleanupFailures.length },
        "API startup cleanup failed",
      );
    }
    throw error;
  }
}

export async function stopServer(
  app: FastifyInstance,
  database: DatabaseLifecycle,
  signal: NodeJS.Signals,
): Promise<void> {
  app.log.info({ signal }, "API shutdown started");
  const results = await Promise.allSettled([app.close(), database.close()]);
  const failures = results
    .filter((result) => result.status === "rejected")
    .map((result) => result.reason);
  if (failures.length > 0) {
    throw new AggregateError(failures, "API shutdown failed.");
  }
  app.log.info({ signal }, "API shutdown completed");
}

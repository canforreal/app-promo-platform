import { createDatabase } from "@app-promo/database";
import {
  HandlerRegistry,
  PostgresQueue,
  QueueWorker,
  ScheduleRegistry,
  Scheduler,
  SchedulerRunner,
} from "@app-promo/queue";

import { loadWorkerConfig } from "./config/environment.ts";
import { StructuredWorkerLogger } from "./logger.ts";

async function startWorker(): Promise<void> {
  const config = loadWorkerConfig(process.env);
  const logger = new StructuredWorkerLogger(config.logLevel);
  const database = createDatabase(config.database);
  const shutdownController = new AbortController();

  function shutdown(signal: NodeJS.Signals): void {
    logger.info("shutdown_requested", { signal });
    shutdownController.abort();
  }

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));

  try {
    await database.healthCheck();
    const queue = new PostgresQueue(database);
    await queue.healthCheck();

    const handlers = new HandlerRegistry();
    const schedules = new ScheduleRegistry();
    const worker = new QueueWorker(
      queue,
      handlers,
      {
        concurrency: config.workerConcurrency,
        heartbeatIntervalMs: config.heartbeatIntervalMs,
        pollIntervalMs: config.pollIntervalMs,
        shutdownTimeoutMs: config.shutdownTimeoutMs,
        staleAfterMs: config.staleAfterMs,
        workerName: config.workerName,
      },
      logger,
    );

    const operations: Promise<void>[] = [worker.run(shutdownController.signal)];
    if (config.schedulerEnabled) {
      const runner = new SchedulerRunner(
        new Scheduler(queue, schedules),
        { pollIntervalMs: config.pollIntervalMs },
        logger,
      );
      operations.push(runner.run(shutdownController.signal));
    }
    await Promise.all(operations);
  } finally {
    shutdownController.abort();
    await database.close();
  }
}

try {
  await startWorker();
} catch (error: unknown) {
  console.error(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level: "error",
      event: "worker_startup_failed",
      message:
        error instanceof Error ? error.message : "Worker startup failed.",
    }),
  );
  process.exitCode = 1;
}

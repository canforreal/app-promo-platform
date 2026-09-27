import { z } from "zod";
import { loadDatabaseConfig, type DatabaseConfig } from "@app-promo/database";
import { loadStorageConfig, type StorageConfig } from "@app-promo/storage";

const integerEnvironmentValue = (minimum: number, maximum: number) =>
  z.coerce.number().int().min(minimum).max(maximum);

const booleanEnvironmentValue = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const workerEnvironmentSchema = z
  .object({
    APP_ENV: z
      .enum(["local", "test", "staging", "production"])
      .default("local"),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    QUEUE_HEARTBEAT_INTERVAL_SECONDS: integerEnvironmentValue(5, 3_600).default(
      30,
    ),
    QUEUE_POLL_INTERVAL_MS: integerEnvironmentValue(50, 60_000).default(1_000),
    QUEUE_STALE_AFTER_SECONDS: integerEnvironmentValue(30, 86_400).default(300),
    SCHEDULER_ENABLED: booleanEnvironmentValue,
    WORKER_CONCURRENCY: integerEnvironmentValue(1, 32).default(1),
    WORKER_NAME: z
      .string()
      .trim()
      .regex(
        /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/,
        "must be 1-64 letters, numbers, hyphens, or underscores",
      )
      .default("background-worker"),
    WORKER_SHUTDOWN_TIMEOUT_MS: integerEnvironmentValue(100, 300_000).default(
      30_000,
    ),
  })
  .superRefine((value, context) => {
    if (
      value.QUEUE_HEARTBEAT_INTERVAL_SECONDS >= value.QUEUE_STALE_AFTER_SECONDS
    ) {
      context.addIssue({
        code: "custom",
        path: ["QUEUE_HEARTBEAT_INTERVAL_SECONDS"],
        message: "must be lower than QUEUE_STALE_AFTER_SECONDS",
      });
    }
  })
  .transform((value) => ({
    appEnv: value.APP_ENV,
    heartbeatIntervalMs: value.QUEUE_HEARTBEAT_INTERVAL_SECONDS * 1_000,
    logLevel: value.LOG_LEVEL,
    pollIntervalMs: value.QUEUE_POLL_INTERVAL_MS,
    schedulerEnabled: value.SCHEDULER_ENABLED,
    shutdownTimeoutMs: value.WORKER_SHUTDOWN_TIMEOUT_MS,
    staleAfterMs: value.QUEUE_STALE_AFTER_SECONDS * 1_000,
    workerConcurrency: value.WORKER_CONCURRENCY,
    workerName: value.WORKER_NAME,
  }));

export type WorkerConfig = z.output<typeof workerEnvironmentSchema> & {
  database: DatabaseConfig;
  storage: StorageConfig;
};

export class EnvironmentConfigurationError extends Error {
  constructor(issues: readonly z.core.$ZodIssue[]) {
    const details = issues.map((issue) => {
      const field =
        issue.path.length > 0 ? issue.path.join(".") : "environment";
      return `- ${field}: ${issue.message}`;
    });

    super(["Invalid worker environment configuration:", ...details].join("\n"));
    this.name = "EnvironmentConfigurationError";
  }
}

export function loadWorkerConfig(
  environment: Record<string, string | undefined>,
): WorkerConfig {
  const result = workerEnvironmentSchema.safeParse(environment);

  if (!result.success) {
    throw new EnvironmentConfigurationError(result.error.issues);
  }

  return {
    ...result.data,
    database: loadDatabaseConfig(environment),
    storage: loadStorageConfig(environment),
  };
}

import { describe, expect, it } from "vitest";
import { resolve } from "node:path";

import { loadWorkerConfig } from "../src/config/environment.ts";

describe("worker environment configuration", () => {
  it("loads predictable local defaults", () => {
    expect(
      loadWorkerConfig({
        APP_ENV: "local",
        DATABASE_URL: "postgresql://localhost/app_promo_local",
      }),
    ).toEqual({
      appEnv: "local",
      database: {
        appEnv: "local",
        connectionString: "postgresql://localhost/app_promo_local",
      },
      heartbeatIntervalMs: 30_000,
      logLevel: "info",
      pollIntervalMs: 1_000,
      schedulerEnabled: false,
      shutdownTimeoutMs: 30_000,
      staleAfterMs: 300_000,
      storage: {
        persistentRoot: resolve("./var/storage"),
        temporaryRoot: resolve("./var/tmp"),
      },
      workerConcurrency: 1,
      workerName: "background-worker",
    });
  });

  it("supports an explicit test environment", () => {
    expect(
      loadWorkerConfig({
        APP_ENV: "test",
        DATABASE_URL: "postgresql://localhost/app_promo_test",
      }).appEnv,
    ).toBe("test");
  });

  it("rejects invalid environment and log-level values", () => {
    const database = { DATABASE_URL: "postgresql://localhost/app_promo_local" };
    expect(() => loadWorkerConfig({ ...database, APP_ENV: "preview" })).toThrow(
      /APP_ENV/,
    );
    expect(() =>
      loadWorkerConfig({ ...database, LOG_LEVEL: "verbose" }),
    ).toThrow(/LOG_LEVEL/);
  });

  it("rejects unsafe concurrency and heartbeat settings", () => {
    const database = { DATABASE_URL: "postgresql://localhost/app_promo_local" };
    expect(() =>
      loadWorkerConfig({ ...database, WORKER_CONCURRENCY: "0" }),
    ).toThrow(/WORKER_CONCURRENCY/);
    expect(() =>
      loadWorkerConfig({
        ...database,
        QUEUE_HEARTBEAT_INTERVAL_SECONDS: "30",
        QUEUE_STALE_AFTER_SECONDS: "30",
      }),
    ).toThrow(/QUEUE_HEARTBEAT_INTERVAL_SECONDS/);
  });
});

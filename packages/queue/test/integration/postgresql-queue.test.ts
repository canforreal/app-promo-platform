import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  createDatabase,
  getMigrationStatus,
  loadDatabaseConfig,
  loadMigrations,
  runMigrations,
  type Database,
} from "@app-promo/database";

import {
  HandlerRegistry,
  PostgresQueue,
  QueueWorker,
  ScheduleRegistry,
  Scheduler,
  type QueueJobMetadata,
  type QueueLogger,
} from "../../src/index.ts";

let administrativeDatabase: Database | undefined;
let isolatedDatabase: Database | undefined;
let queue: PostgresQueue | undefined;
let schemaName = "";
let schemaCreated = false;

const silentLogger: QueueLogger = {
  error: () => undefined,
  info: () => undefined,
  warn: () => undefined,
};

function requireQueue(): PostgresQueue {
  if (!queue) {
    throw new Error("Queue test database was not initialized.");
  }
  return queue;
}

async function waitForStatus(
  jobId: string,
  expected: QueueJobMetadata["status"],
): Promise<QueueJobMetadata> {
  const activeQueue = requireQueue();
  const deadline = Date.now() + 3_000;
  while (Date.now() < deadline) {
    const status = await activeQueue.getStatus(jobId);
    if (status?.status === expected) {
      return status;
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(`Job ${jobId} did not reach ${expected}.`);
}

beforeAll(async () => {
  const config = loadDatabaseConfig({
    APP_ENV: process.env.APP_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
  });
  if (config.appEnv !== "test") {
    throw new Error("Queue integration tests require APP_ENV=test.");
  }

  schemaName = `task6_${randomUUID().replaceAll("-", "")}`;
  if (!/^task6_[a-f0-9]{32}$/.test(schemaName)) {
    throw new Error("Refusing to create an invalid integration-test schema.");
  }

  administrativeDatabase = createDatabase(config);
  await administrativeDatabase.healthCheck();
  await administrativeDatabase.query(`CREATE SCHEMA "${schemaName}"`);
  schemaCreated = true;

  const isolatedUrl = new URL(config.connectionString);
  isolatedUrl.searchParams.set("options", `-csearch_path=${schemaName}`);
  isolatedDatabase = createDatabase({
    ...config,
    connectionString: isolatedUrl.toString(),
  });
  const migrations = await loadMigrations();
  expect((await runMigrations(isolatedDatabase, migrations)).applied).toEqual([
    "0001_queue_foundation",
  ]);
  expect((await runMigrations(isolatedDatabase, migrations)).applied).toEqual(
    [],
  );
  expect(await getMigrationStatus(isolatedDatabase, migrations)).toEqual([
    expect.objectContaining({ id: "0001_queue_foundation", state: "applied" }),
  ]);
  queue = new PostgresQueue(isolatedDatabase);
  await queue.healthCheck();
});

beforeEach(async () => {
  await isolatedDatabase?.query("TRUNCATE queue_jobs");
});

afterAll(async () => {
  await isolatedDatabase?.close();
  if (administrativeDatabase) {
    try {
      if (schemaCreated && /^task6_[a-f0-9]{32}$/.test(schemaName)) {
        await administrativeDatabase.query(
          `DROP SCHEMA "${schemaName}" CASCADE`,
        );
      }
    } finally {
      await administrativeDatabase.close();
    }
  }
});

describe("PostgreSQL queue integration", () => {
  it("enqueues, claims, completes, and reports health", async () => {
    const activeQueue = requireQueue();
    const created = await activeQueue.enqueue({
      payload: { message: "hello" },
      type: "test.echo",
    });
    const claimed = await activeQueue.claim("worker-one");
    expect(claimed).toMatchObject({ id: created.id, status: "processing" });
    expect(await activeQueue.complete(created.id, "worker-one")).toBe(true);
    expect((await activeQueue.getStatus(created.id))?.status).toBe("completed");
    await expect(activeQueue.healthCheck()).resolves.toBeUndefined();
  });

  it("allows only one concurrent owner", async () => {
    const activeQueue = requireQueue();
    await activeQueue.enqueue({ payload: null, type: "test.concurrent" });
    const claims = await Promise.all([
      activeQueue.claim("worker-one"),
      activeQueue.claim("worker-two"),
    ]);
    expect(claims.filter(Boolean)).toHaveLength(1);
  });

  it("honors priority and delayed availability", async () => {
    const activeQueue = requireQueue();
    const low = await activeQueue.enqueue({
      payload: null,
      priority: -1,
      type: "test.low",
    });
    await activeQueue.enqueue({
      availableAt: new Date(Date.now() + 60_000),
      payload: null,
      priority: 100,
      type: "test.delayed",
    });
    const high = await activeQueue.enqueue({
      payload: null,
      priority: 10,
      type: "test.high",
    });
    expect((await activeQueue.claim("worker-one"))?.id).toBe(high.id);
    expect((await activeQueue.claim("worker-two"))?.id).toBe(low.id);
    expect(await activeQueue.claim("worker-three")).toBeNull();
  });

  it("retries the same job and stops at max attempts", async () => {
    const activeQueue = requireQueue();
    const job = await activeQueue.enqueue({
      maxAttempts: 2,
      payload: null,
      type: "test.retry",
    });
    await activeQueue.claim("worker-one");
    expect(
      (
        await activeQueue.fail({
          errorCode: "TEST_FAILURE",
          jobId: job.id,
          retryable: true,
          retryDelayMs: 0,
          safeMessage: "Test failure.",
          workerId: "worker-one",
        })
      )?.status,
    ).toBe("queued");
    expect((await activeQueue.claim("worker-two"))?.id).toBe(job.id);
    expect(
      (
        await activeQueue.fail({
          errorCode: "TEST_FAILURE",
          jobId: job.id,
          retryable: true,
          retryDelayMs: 0,
          safeMessage: "Test failure.",
          workerId: "worker-two",
        })
      )?.status,
    ).toBe("failed");
  });

  it("supports terminal failure", async () => {
    const activeQueue = requireQueue();
    const job = await activeQueue.enqueue({ payload: null, type: "test.fail" });
    await activeQueue.claim("worker-one");
    expect(
      (
        await activeQueue.fail({
          errorCode: "TERMINAL",
          jobId: job.id,
          retryable: false,
          safeMessage: "Terminal test failure.",
          workerId: "worker-one",
        })
      )?.status,
    ).toBe("failed");
  });

  it("supports queued and cooperative processing cancellation", async () => {
    const activeQueue = requireQueue();
    const queued = await activeQueue.enqueue({
      payload: null,
      type: "test.cancel",
    });
    expect((await activeQueue.requestCancellation(queued.id))?.status).toBe(
      "cancelled",
    );

    const processing = await activeQueue.enqueue({
      payload: null,
      type: "test.cancel",
    });
    await activeQueue.claim("worker-one");
    expect((await activeQueue.requestCancellation(processing.id))?.status).toBe(
      "processing",
    );
    expect(
      await activeQueue.isCancellationRequested(processing.id, "worker-one"),
    ).toBe(true);
    expect(await activeQueue.cancelClaimed(processing.id, "worker-one")).toBe(
      true,
    );
  });

  it("updates heartbeat metadata", async () => {
    const activeQueue = requireQueue();
    const job = await activeQueue.enqueue({
      payload: null,
      type: "test.heartbeat",
    });
    const claimed = await activeQueue.claim("worker-one");
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(await activeQueue.heartbeat(job.id, "worker-one")).toBe(true);
    expect(
      (await activeQueue.getStatus(job.id))?.heartbeatAt.getTime(),
    ).toBeGreaterThanOrEqual(claimed?.heartbeatAt?.getTime() ?? 0);
  });

  it("recovers stale claims and fails exhausted claims", async () => {
    const activeQueue = requireQueue();
    const retry = await activeQueue.enqueue({
      maxAttempts: 2,
      payload: null,
      type: "test.stale",
    });
    await activeQueue.claim("worker-one");
    await isolatedDatabase?.query(
      "UPDATE queue_jobs SET heartbeat_at = CURRENT_TIMESTAMP - INTERVAL '1 hour' WHERE id = $1",
      [retry.id],
    );
    expect(await activeQueue.recoverStale(new Date(Date.now() - 60_000))).toBe(
      1,
    );
    expect((await activeQueue.getStatus(retry.id))?.status).toBe("queued");
    expect((await activeQueue.requestCancellation(retry.id))?.status).toBe(
      "cancelled",
    );

    const exhausted = await activeQueue.enqueue({
      maxAttempts: 1,
      payload: null,
      type: "test.stale",
    });
    await activeQueue.claim("worker-two");
    await isolatedDatabase?.query(
      "UPDATE queue_jobs SET heartbeat_at = CURRENT_TIMESTAMP - INTERVAL '1 hour' WHERE id = $1",
      [exhausted.id],
    );
    expect(await activeQueue.recoverStale(new Date(Date.now() - 60_000))).toBe(
      1,
    );
    expect((await activeQueue.getStatus(exhausted.id))?.status).toBe("failed");
  });

  it("deduplicates a schedule occurrence across scheduler actors", async () => {
    const activeQueue = requireQueue();
    const registry = new ScheduleRegistry();
    registry.register({
      intervalMs: 60_000,
      jobType: "test.scheduled",
      name: "test.schedule",
      payload: ({ scheduledAt }) => ({
        scheduledAt: scheduledAt.toISOString(),
      }),
    });
    const now = new Date("2026-01-01T00:00:30.000Z");
    const results = await Promise.all([
      new Scheduler(activeQueue, registry).runDue(now),
      new Scheduler(activeQueue, registry).runDue(now),
    ]);
    expect(results.reduce((total, value) => total + value, 0)).toBe(1);
    const count = await isolatedDatabase?.query<{ count: string }>(
      "SELECT count(*)::text AS count FROM queue_jobs",
    );
    expect(count?.rows[0]?.count).toBe("1");
  });

  it("processes a test-only handler and shuts down cleanly", async () => {
    const activeQueue = requireQueue();
    const handlers = new HandlerRegistry();
    handlers.register("test.echo", async () => undefined);
    const job = await activeQueue.enqueue({
      payload: { ok: true },
      type: "test.echo",
    });
    const controller = new AbortController();
    const worker = new QueueWorker(
      activeQueue,
      handlers,
      {
        concurrency: 1,
        heartbeatIntervalMs: 100,
        pollIntervalMs: 10,
        shutdownTimeoutMs: 1_000,
        staleAfterMs: 60_000,
        workerName: "test-worker",
      },
      silentLogger,
    );
    const running = worker.run(controller.signal);
    await waitForStatus(job.id, "completed");
    controller.abort();
    await expect(running).resolves.toBeUndefined();
  });

  it("fails unknown job types safely", async () => {
    const activeQueue = requireQueue();
    const logEntries: unknown[] = [];
    const collectingLogger: QueueLogger = {
      error: (event, details) => logEntries.push({ event, ...details }),
      info: (event, details) => logEntries.push({ event, ...details }),
      warn: (event, details) => logEntries.push({ event, ...details }),
    };
    const job = await activeQueue.enqueue({
      payload: { secret: "not-logged" },
      type: "test.unknown",
    });
    const controller = new AbortController();
    const worker = new QueueWorker(
      activeQueue,
      new HandlerRegistry(),
      {
        concurrency: 1,
        heartbeatIntervalMs: 100,
        pollIntervalMs: 10,
        shutdownTimeoutMs: 1_000,
        staleAfterMs: 60_000,
        workerName: "test-worker",
      },
      collectingLogger,
    );
    const running = worker.run(controller.signal);
    const status = await waitForStatus(job.id, "failed");
    controller.abort();
    await running;
    expect(status.lastErrorCode).toBe("UNKNOWN_JOB_TYPE");
    expect(JSON.stringify(logEntries)).not.toContain("not-logged");
  });
});

import { randomUUID } from "node:crypto";

import { HandlerRegistry, UnknownJobTypeError } from "./handlers.js";
import type { ClaimedJob, QueueProvider } from "./model.js";

export interface QueueLogDetails {
  readonly [key: string]: boolean | number | string | undefined;
}

export interface QueueLogger {
  error(event: string, details: QueueLogDetails): void;
  info(event: string, details: QueueLogDetails): void;
  warn(event: string, details: QueueLogDetails): void;
}

export interface QueueWorkerConfig {
  readonly concurrency: number;
  readonly heartbeatIntervalMs: number;
  readonly pollIntervalMs: number;
  readonly shutdownTimeoutMs: number;
  readonly staleAfterMs: number;
  readonly workerName: string;
}

function abortableDelay(
  milliseconds: number,
  signal: AbortSignal,
): Promise<void> {
  if (signal.aborted) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const timeout = setTimeout(resolve, milliseconds);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timeout);
        resolve();
      },
      { once: true },
    );
  });
}

async function waitWithin(
  operations: readonly Promise<void>[],
  timeoutMs: number,
): Promise<boolean> {
  if (operations.length === 0) {
    return true;
  }
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const completed = await Promise.race([
    Promise.allSettled(operations).then(() => true),
    new Promise<boolean>((resolve) => {
      timeout = setTimeout(() => resolve(false), timeoutMs);
    }),
  ]);
  if (timeout) {
    clearTimeout(timeout);
  }
  return completed;
}

export function createWorkerId(workerName: string): string {
  return `${workerName}-${randomUUID()}`;
}

export class QueueWorker {
  readonly workerId: string;
  private readonly active = new Set<Promise<void>>();
  private readonly heartbeatTimers = new Map<
    string,
    ReturnType<typeof setInterval>
  >();

  constructor(
    private readonly queue: QueueProvider,
    private readonly handlers: HandlerRegistry,
    private readonly config: QueueWorkerConfig,
    private readonly logger: QueueLogger,
  ) {
    this.workerId = createWorkerId(config.workerName);
  }

  async run(signal: AbortSignal): Promise<void> {
    this.logger.info("worker_started", {
      concurrency: this.config.concurrency,
      workerId: this.workerId,
    });

    while (!signal.aborted) {
      await this.queue.recoverStale(
        new Date(Date.now() - this.config.staleAfterMs),
      );
      let claimedAny = false;
      while (!signal.aborted && this.active.size < this.config.concurrency) {
        const job = await this.queue.claim(this.workerId);
        if (!job) {
          break;
        }
        claimedAny = true;
        const operation = this.process(job);
        this.active.add(operation);
        void operation.then(
          () => this.active.delete(operation),
          () => this.active.delete(operation),
        );
      }

      if (this.active.size >= this.config.concurrency) {
        await Promise.race([
          ...this.active,
          abortableDelay(this.config.pollIntervalMs, signal),
        ]);
      } else if (!claimedAny) {
        await abortableDelay(this.config.pollIntervalMs, signal);
      }
    }

    const clean = await waitWithin(
      [...this.active],
      this.config.shutdownTimeoutMs,
    );
    if (!clean) {
      for (const heartbeat of this.heartbeatTimers.values()) {
        clearInterval(heartbeat);
      }
      this.heartbeatTimers.clear();
    }
    this.logger[clean ? "info" : "warn"]("worker_stopped", {
      activeJobCount: this.active.size,
      clean,
      workerId: this.workerId,
    });
  }

  private async process(job: ClaimedJob): Promise<void> {
    const startedAt = Date.now();
    this.logger.info("job_claimed", {
      attempt: job.attemptCount,
      jobId: job.id,
      jobType: job.type,
      workerId: this.workerId,
    });
    const heartbeat = setInterval(() => {
      void this.queue.heartbeat(job.id, this.workerId).catch(() => undefined);
    }, this.config.heartbeatIntervalMs);
    this.heartbeatTimers.set(job.id, heartbeat);

    try {
      const handler = this.handlers.get(job);
      await handler({
        attempt: job.attemptCount,
        isCancellationRequested: () =>
          this.queue.isCancellationRequested(job.id, this.workerId),
        jobId: job.id,
        payload: job.payload,
      });

      const cancelled = await this.queue.isCancellationRequested(
        job.id,
        this.workerId,
      );
      const transitioned = cancelled
        ? await this.queue.cancelClaimed(job.id, this.workerId)
        : await this.queue.complete(job.id, this.workerId);
      this.logger.info(cancelled ? "job_cancelled" : "job_completed", {
        durationMs: Date.now() - startedAt,
        jobId: job.id,
        transitioned,
        workerId: this.workerId,
      });
    } catch (error: unknown) {
      const unknownType = error instanceof UnknownJobTypeError;
      await this.queue.fail({
        errorCode: unknownType ? "UNKNOWN_JOB_TYPE" : "HANDLER_FAILED",
        jobId: job.id,
        retryable: !unknownType,
        safeMessage: unknownType
          ? "No handler is registered for this job type."
          : "The job handler failed.",
        workerId: this.workerId,
      });
      this.logger.error("job_failed", {
        attempt: job.attemptCount,
        errorCode: unknownType ? "UNKNOWN_JOB_TYPE" : "HANDLER_FAILED",
        jobId: job.id,
        jobType: job.type,
        workerId: this.workerId,
      });
    } finally {
      clearInterval(heartbeat);
      this.heartbeatTimers.delete(job.id);
    }
  }
}

export interface SchedulerRunnerConfig {
  readonly pollIntervalMs: number;
}

export interface SchedulerLike {
  runDue(now?: Date): Promise<number>;
}

export class SchedulerRunner {
  constructor(
    private readonly scheduler: SchedulerLike,
    private readonly config: SchedulerRunnerConfig,
    private readonly logger: QueueLogger,
  ) {}

  async run(signal: AbortSignal): Promise<void> {
    while (!signal.aborted) {
      const enqueued = await this.scheduler.runDue(new Date());
      if (enqueued > 0) {
        this.logger.info("scheduler_enqueued", { count: enqueued });
      }
      await abortableDelay(this.config.pollIntervalMs, signal);
    }
  }
}

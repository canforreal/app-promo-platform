import { randomUUID } from "node:crypto";
import type { Database, DatabaseConnection } from "@app-promo/database";

import type {
  ClaimedJob,
  EnqueueJobRequest,
  FailJobRequest,
  JobStatus,
  JsonValue,
  QueueJobMetadata,
  QueueProvider,
} from "./model.js";
import {
  validateEnqueueRequest,
  validateErrorCode,
  validateSafeMessage,
  validateWorkerId,
} from "./validation.js";

interface JobRow extends Record<string, unknown> {
  attempt_count: number;
  available_at: Date;
  cancel_requested_at: Date | null;
  cancelled_at: Date | null;
  claimed_at: Date | null;
  claimed_by: string | null;
  completed_at: Date | null;
  created_at: Date;
  failed_at: Date | null;
  heartbeat_at: Date | null;
  id: string;
  last_error_code: string | null;
  max_attempts: number;
  payload: JsonValue;
  priority: number;
  status: JobStatus;
  type: string;
  updated_at: Date;
}

interface BooleanRow extends Record<string, unknown> {
  value: boolean;
}

function toMetadata(row: JobRow): QueueJobMetadata {
  return {
    attemptCount: row.attempt_count,
    availableAt: row.available_at,
    ...(row.cancel_requested_at
      ? { cancelRequestedAt: row.cancel_requested_at }
      : {}),
    ...(row.claimed_at ? { claimedAt: row.claimed_at } : {}),
    ...(row.claimed_by ? { claimedBy: row.claimed_by } : {}),
    ...(row.completed_at ? { completedAt: row.completed_at } : {}),
    ...(row.cancelled_at ? { cancelledAt: row.cancelled_at } : {}),
    createdAt: row.created_at,
    ...(row.failed_at ? { failedAt: row.failed_at } : {}),
    ...(row.heartbeat_at ? { heartbeatAt: row.heartbeat_at } : {}),
    id: row.id,
    ...(row.last_error_code ? { lastErrorCode: row.last_error_code } : {}),
    maxAttempts: row.max_attempts,
    priority: row.priority,
    status: row.status,
    type: row.type,
    updatedAt: row.updated_at,
  };
}

function toClaimedJob(row: JobRow): ClaimedJob {
  return { ...toMetadata(row), payload: row.payload };
}

const returningColumns = `
  id, type, payload, status, priority, attempt_count, max_attempts,
  available_at, claimed_at, claimed_by, heartbeat_at, completed_at,
  failed_at, cancelled_at, cancel_requested_at, created_at, updated_at,
  last_error_code
`;

export class PostgresQueue implements QueueProvider {
  constructor(private readonly database: Database) {}

  async enqueue(request: EnqueueJobRequest): Promise<QueueJobMetadata> {
    const job = await this.insertJob(this.database, request);
    if (!job) {
      throw new Error("Queue insertion unexpectedly produced no job.");
    }
    return toMetadata(job);
  }

  async claim(workerId: string): Promise<ClaimedJob | null> {
    const worker = validateWorkerId(workerId);
    const result = await this.database.query<JobRow>(
      `
        WITH eligible AS (
          SELECT id AS eligible_id
          FROM queue_jobs
          WHERE status = 'queued' AND cancel_requested_at IS NULL
            AND available_at <= CURRENT_TIMESTAMP
          ORDER BY priority DESC, available_at ASC, created_at ASC, id ASC
          FOR UPDATE SKIP LOCKED
          LIMIT 1
        )
        UPDATE queue_jobs AS jobs
        SET status = 'processing',
            attempt_count = jobs.attempt_count + 1,
            claimed_at = CURRENT_TIMESTAMP,
            claimed_by = $1,
            heartbeat_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        FROM eligible
        WHERE jobs.id = eligible.eligible_id
        RETURNING ${returningColumns}
      `,
      [worker],
    );
    const row = result.rows[0];
    return row ? toClaimedJob(row) : null;
  }

  async complete(jobId: string, workerId: string): Promise<boolean> {
    const result = await this.database.query(
      `
        UPDATE queue_jobs
        SET status = 'completed', completed_at = CURRENT_TIMESTAMP,
            claimed_at = NULL, claimed_by = NULL, heartbeat_at = NULL,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'processing' AND claimed_by = $2
          AND cancel_requested_at IS NULL
      `,
      [jobId, validateWorkerId(workerId)],
    );
    return result.rowCount === 1;
  }

  async fail(request: FailJobRequest): Promise<QueueJobMetadata | null> {
    const delay = request.retryDelayMs ?? 1_000;
    if (!Number.isInteger(delay) || delay < 0 || delay > 3_600_000) {
      throw new RangeError("Job retry delay is outside the supported range.");
    }
    const result = await this.database.query<JobRow>(
      `
        UPDATE queue_jobs
        SET status = CASE
              WHEN cancel_requested_at IS NOT NULL THEN 'cancelled'
              WHEN $3 AND attempt_count < max_attempts THEN 'queued'
              ELSE 'failed'
            END,
            available_at = CASE
              WHEN cancel_requested_at IS NULL AND $3 AND attempt_count < max_attempts
                THEN CURRENT_TIMESTAMP + ($4 * INTERVAL '1 millisecond')
              ELSE available_at
            END,
            failed_at = CASE
              WHEN cancel_requested_at IS NOT NULL THEN NULL
              WHEN $3 AND attempt_count < max_attempts THEN NULL
              ELSE CURRENT_TIMESTAMP
            END,
            cancelled_at = CASE
              WHEN cancel_requested_at IS NOT NULL THEN CURRENT_TIMESTAMP
              ELSE cancelled_at
            END,
            claimed_at = NULL, claimed_by = NULL, heartbeat_at = NULL,
            last_error_code = $5, last_error_message_safe = $6,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'processing' AND claimed_by = $2
        RETURNING ${returningColumns}
      `,
      [
        request.jobId,
        validateWorkerId(request.workerId),
        request.retryable,
        delay,
        validateErrorCode(request.errorCode),
        validateSafeMessage(request.safeMessage),
      ],
    );
    const row = result.rows[0];
    return row ? toMetadata(row) : null;
  }

  async requestCancellation(jobId: string): Promise<QueueJobMetadata | null> {
    const result = await this.database.query<JobRow>(
      `
        UPDATE queue_jobs
        SET status = CASE WHEN status = 'queued' THEN 'cancelled' ELSE status END,
            cancel_requested_at = CURRENT_TIMESTAMP,
            cancelled_at = CASE WHEN status = 'queued' THEN CURRENT_TIMESTAMP ELSE cancelled_at END,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status IN ('queued', 'processing')
        RETURNING ${returningColumns}
      `,
      [jobId],
    );
    const row = result.rows[0];
    return row ? toMetadata(row) : this.getStatus(jobId);
  }

  async cancelClaimed(jobId: string, workerId: string): Promise<boolean> {
    const result = await this.database.query(
      `
        UPDATE queue_jobs
        SET status = 'cancelled', cancelled_at = CURRENT_TIMESTAMP,
            cancel_requested_at = COALESCE(cancel_requested_at, CURRENT_TIMESTAMP),
            claimed_at = NULL, claimed_by = NULL, heartbeat_at = NULL,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'processing' AND claimed_by = $2
      `,
      [jobId, validateWorkerId(workerId)],
    );
    return result.rowCount === 1;
  }

  async isCancellationRequested(
    jobId: string,
    workerId: string,
  ): Promise<boolean> {
    const result = await this.database.query<BooleanRow>(
      `
        SELECT cancel_requested_at IS NOT NULL AS value
        FROM queue_jobs
        WHERE id = $1 AND status = 'processing' AND claimed_by = $2
      `,
      [jobId, validateWorkerId(workerId)],
    );
    return result.rows[0]?.value ?? true;
  }

  async heartbeat(jobId: string, workerId: string): Promise<boolean> {
    const result = await this.database.query(
      `
        UPDATE queue_jobs
        SET heartbeat_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'processing' AND claimed_by = $2
      `,
      [jobId, validateWorkerId(workerId)],
    );
    return result.rowCount === 1;
  }

  async recoverStale(staleBefore: Date): Promise<number> {
    if (Number.isNaN(staleBefore.getTime())) {
      throw new TypeError("Stale recovery threshold is invalid.");
    }
    const result = await this.database.query(
      `
        UPDATE queue_jobs
        SET status = CASE
              WHEN cancel_requested_at IS NOT NULL THEN 'cancelled'
              WHEN attempt_count < max_attempts THEN 'queued'
              ELSE 'failed'
            END,
            available_at = CASE
              WHEN cancel_requested_at IS NULL AND attempt_count < max_attempts
                THEN CURRENT_TIMESTAMP
              ELSE available_at
            END,
            failed_at = CASE
              WHEN cancel_requested_at IS NOT NULL OR attempt_count < max_attempts THEN NULL
              ELSE CURRENT_TIMESTAMP
            END,
            cancelled_at = CASE
              WHEN cancel_requested_at IS NOT NULL THEN CURRENT_TIMESTAMP
              ELSE cancelled_at
            END,
            claimed_at = NULL, claimed_by = NULL, heartbeat_at = NULL,
            last_error_code = 'STALE_CLAIM',
            last_error_message_safe = 'The previous worker stopped reporting progress.',
            updated_at = CURRENT_TIMESTAMP
        WHERE status = 'processing' AND heartbeat_at < $1
      `,
      [staleBefore],
    );
    return result.rowCount ?? 0;
  }

  async getStatus(jobId: string): Promise<QueueJobMetadata | null> {
    const result = await this.database.query<JobRow>(
      `SELECT ${returningColumns} FROM queue_jobs WHERE id = $1`,
      [jobId],
    );
    const row = result.rows[0];
    return row ? toMetadata(row) : null;
  }

  async healthCheck(): Promise<void> {
    await this.database.query("SELECT 1 FROM queue_jobs LIMIT 1");
  }

  async enqueueScheduledOccurrence(
    occurrenceKey: string,
    request: EnqueueJobRequest,
  ): Promise<boolean> {
    if (occurrenceKey.length === 0 || occurrenceKey.length > 256) {
      throw new TypeError("Schedule occurrence key is invalid.");
    }

    return this.database.withTransaction(async (transaction) => {
      const lock = await transaction.query<BooleanRow>(
        "SELECT pg_try_advisory_xact_lock(hashtext($1)) AS value",
        [`queue-schedule:${occurrenceKey}`],
      );
      if (!lock.rows[0]?.value) {
        return false;
      }
      return (
        (await this.insertJob(transaction, request, occurrenceKey)) !== null
      );
    });
  }

  private async insertJob(
    connection: DatabaseConnection,
    request: EnqueueJobRequest,
    deduplicationKey?: string,
  ): Promise<JobRow | null> {
    const validated = validateEnqueueRequest(request);
    const result = await connection.query<JobRow>(
      `
        INSERT INTO queue_jobs (
          id, type, payload, payload_size_bytes, priority, max_attempts,
          available_at, deduplication_key
        )
        VALUES ($1, $2, $3::jsonb, octet_length($3::text), $4, $5, $6, $7)
        ON CONFLICT (deduplication_key) WHERE deduplication_key IS NOT NULL DO NOTHING
        RETURNING ${returningColumns}
      `,
      [
        randomUUID(),
        validated.type,
        validated.payload,
        validated.priority,
        validated.maxAttempts,
        validated.availableAt,
        deduplicationKey ?? null,
      ],
    );
    return result.rows[0] ?? null;
  }
}

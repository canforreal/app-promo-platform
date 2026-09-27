export const jobStatuses = [
  "queued",
  "processing",
  "completed",
  "failed",
  "cancelled",
] as const;

export type JobStatus = (typeof jobStatuses)[number];

export type JsonValue =
  boolean | null | number | string | JsonValue[] | { [key: string]: JsonValue };

export interface EnqueueJobRequest {
  readonly availableAt?: Date;
  readonly maxAttempts?: number;
  readonly payload: JsonValue;
  readonly priority?: number;
  readonly type: string;
}

export interface QueueJobMetadata {
  readonly attemptCount: number;
  readonly availableAt: Date;
  readonly cancelRequestedAt?: Date;
  readonly claimedAt?: Date;
  readonly claimedBy?: string;
  readonly completedAt?: Date;
  readonly cancelledAt?: Date;
  readonly createdAt: Date;
  readonly failedAt?: Date;
  readonly heartbeatAt?: Date;
  readonly id: string;
  readonly lastErrorCode?: string;
  readonly maxAttempts: number;
  readonly priority: number;
  readonly status: JobStatus;
  readonly type: string;
  readonly updatedAt: Date;
}

export interface ClaimedJob extends QueueJobMetadata {
  readonly payload: JsonValue;
}

export interface FailJobRequest {
  readonly errorCode: string;
  readonly jobId: string;
  readonly retryable: boolean;
  readonly retryDelayMs?: number;
  readonly safeMessage: string;
  readonly workerId: string;
}

export interface QueueProvider {
  enqueue(request: EnqueueJobRequest): Promise<QueueJobMetadata>;
  claim(workerId: string): Promise<ClaimedJob | null>;
  complete(jobId: string, workerId: string): Promise<boolean>;
  fail(request: FailJobRequest): Promise<QueueJobMetadata | null>;
  requestCancellation(jobId: string): Promise<QueueJobMetadata | null>;
  cancelClaimed(jobId: string, workerId: string): Promise<boolean>;
  isCancellationRequested(jobId: string, workerId: string): Promise<boolean>;
  heartbeat(jobId: string, workerId: string): Promise<boolean>;
  recoverStale(staleBefore: Date): Promise<number>;
  getStatus(jobId: string): Promise<QueueJobMetadata | null>;
  healthCheck(): Promise<void>;
}

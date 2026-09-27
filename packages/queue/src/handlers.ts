import type { ClaimedJob, JsonValue } from "./model.js";
import { validateJobType } from "./validation.js";

export interface JobHandlerContext {
  readonly attempt: number;
  readonly isCancellationRequested: () => Promise<boolean>;
  readonly jobId: string;
  readonly payload: JsonValue;
}

export type JobHandler = (context: JobHandlerContext) => Promise<void>;

export class UnknownJobTypeError extends Error {
  constructor(readonly jobType: string) {
    super("No handler is registered for this job type.");
    this.name = "UnknownJobTypeError";
  }
}

export class HandlerRegistry {
  private readonly handlers = new Map<string, JobHandler>();

  register(jobType: string, handler: JobHandler): void {
    const type = validateJobType(jobType);
    if (this.handlers.has(type)) {
      throw new Error(`A handler is already registered for ${type}.`);
    }
    this.handlers.set(type, handler);
  }

  get(job: ClaimedJob): JobHandler {
    const handler = this.handlers.get(job.type);
    if (!handler) {
      throw new UnknownJobTypeError(job.type);
    }
    return handler;
  }
}

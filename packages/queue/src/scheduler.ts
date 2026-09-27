import type { EnqueueJobRequest, JsonValue } from "./model.js";
import type { PostgresQueue } from "./postgres-queue.js";
import { validateJobType } from "./validation.js";

const scheduleNamePattern = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/;

export interface ScheduleContext {
  readonly scheduledAt: Date;
}

export interface ScheduledJobDefinition {
  readonly enabled?: boolean;
  readonly intervalMs: number;
  readonly jobType: string;
  readonly maxAttempts?: number;
  readonly name: string;
  readonly payload: (context: ScheduleContext) => JsonValue;
  readonly priority?: number;
}

export class ScheduleRegistry {
  private readonly definitions = new Map<string, ScheduledJobDefinition>();

  register(definition: ScheduledJobDefinition): void {
    if (
      definition.name.length > 128 ||
      !scheduleNamePattern.test(definition.name)
    ) {
      throw new TypeError("Schedule name is invalid.");
    }
    validateJobType(definition.jobType);
    if (
      !Number.isInteger(definition.intervalMs) ||
      definition.intervalMs < 1_000 ||
      definition.intervalMs > 86_400_000
    ) {
      throw new RangeError("Schedule interval is outside the supported range.");
    }
    if (this.definitions.has(definition.name)) {
      throw new Error(
        `A schedule is already registered for ${definition.name}.`,
      );
    }
    this.definitions.set(definition.name, definition);
  }

  list(): readonly ScheduledJobDefinition[] {
    return [...this.definitions.values()];
  }
}

export class Scheduler {
  constructor(
    private readonly queue: PostgresQueue,
    private readonly registry: ScheduleRegistry,
  ) {}

  async runDue(now = new Date()): Promise<number> {
    if (Number.isNaN(now.getTime())) {
      throw new TypeError("Scheduler time is invalid.");
    }
    let enqueued = 0;
    for (const definition of this.registry.list()) {
      if (definition.enabled === false) {
        continue;
      }
      const timestamp =
        Math.floor(now.getTime() / definition.intervalMs) *
        definition.intervalMs;
      const scheduledAt = new Date(timestamp);
      const occurrenceKey = `${definition.name}:${scheduledAt.toISOString()}`;
      const request: EnqueueJobRequest = {
        ...(definition.maxAttempts === undefined
          ? {}
          : { maxAttempts: definition.maxAttempts }),
        payload: definition.payload({ scheduledAt }),
        ...(definition.priority === undefined
          ? {}
          : { priority: definition.priority }),
        type: definition.jobType,
      };
      if (await this.queue.enqueueScheduledOccurrence(occurrenceKey, request)) {
        enqueued += 1;
      }
    }
    return enqueued;
  }
}

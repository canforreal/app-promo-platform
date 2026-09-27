import { Buffer } from "node:buffer";

import type { EnqueueJobRequest, JsonValue } from "./model.js";

export const maximumPayloadBytes = 65_536;
export const minimumPriority = -100;
export const maximumPriority = 100;
export const maximumAttempts = 25;

const jobTypePattern = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/;
const workerIdPattern = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
const errorCodePattern = /^[A-Z][A-Z0-9_]{0,63}$/;

function assertJsonValue(
  value: unknown,
  ancestors: Set<object>,
): asserts value is JsonValue {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new TypeError("Job payload numbers must be finite.");
    }
    return;
  }
  if (typeof value !== "object") {
    throw new TypeError("Job payload must contain JSON-safe values only.");
  }
  if (ancestors.has(value)) {
    throw new TypeError("Job payload must not contain circular references.");
  }

  const prototype = Object.getPrototypeOf(value);
  if (
    !Array.isArray(value) &&
    prototype !== Object.prototype &&
    prototype !== null
  ) {
    throw new TypeError("Job payload must contain plain objects only.");
  }

  ancestors.add(value);
  const values = Array.isArray(value) ? value : Object.values(value);
  for (const nested of values) {
    assertJsonValue(nested, ancestors);
  }
  ancestors.delete(value);
}

export function serializePayload(payload: unknown): string {
  assertJsonValue(payload, new Set());
  const serialized = JSON.stringify(payload);
  if (Buffer.byteLength(serialized, "utf8") > maximumPayloadBytes) {
    throw new RangeError(
      `Job payload must not exceed ${maximumPayloadBytes} bytes.`,
    );
  }
  return serialized;
}

export function validateJobType(type: string): string {
  if (type.length > 128 || !jobTypePattern.test(type)) {
    throw new TypeError("Job type is invalid.");
  }
  return type;
}

export function validateWorkerId(workerId: string): string {
  if (!workerIdPattern.test(workerId)) {
    throw new TypeError("Worker identifier is invalid.");
  }
  return workerId;
}

export function validateErrorCode(errorCode: string): string {
  if (!errorCodePattern.test(errorCode)) {
    throw new TypeError("Job error code is invalid.");
  }
  return errorCode;
}

export function validateSafeMessage(message: string): string {
  if (message.length === 0 || message.length > 512 || /[\r\n]/.test(message)) {
    throw new TypeError("Safe job error message is invalid.");
  }
  return message;
}

export interface ValidatedEnqueueRequest {
  readonly availableAt: Date;
  readonly maxAttempts: number;
  readonly payload: string;
  readonly priority: number;
  readonly type: string;
}

export function validateEnqueueRequest(
  request: EnqueueJobRequest,
): ValidatedEnqueueRequest {
  const priority = request.priority ?? 0;
  const maxAttempts = request.maxAttempts ?? 3;
  const availableAt = request.availableAt ?? new Date();

  if (
    !Number.isInteger(priority) ||
    priority < minimumPriority ||
    priority > maximumPriority
  ) {
    throw new RangeError("Job priority is outside the supported range.");
  }
  if (
    !Number.isInteger(maxAttempts) ||
    maxAttempts < 1 ||
    maxAttempts > maximumAttempts
  ) {
    throw new RangeError("Job max attempts is outside the supported range.");
  }
  if (Number.isNaN(availableAt.getTime())) {
    throw new TypeError("Job availability time is invalid.");
  }

  return {
    availableAt,
    maxAttempts,
    payload: serializePayload(request.payload),
    priority,
    type: validateJobType(request.type),
  };
}

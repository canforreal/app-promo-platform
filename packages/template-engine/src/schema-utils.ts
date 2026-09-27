import { z } from "zod";

function isPlainJsonRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value) as unknown;
  return prototype === Object.prototype || prototype === null;
}

export function strictJsonObject<T extends z.core.$ZodShape>(shape: T) {
  return z
    .custom<Record<string, unknown>>(isPlainJsonRecord, {
      message: "Must be a plain JSON object",
    })
    .pipe(z.strictObject(shape));
}

export const finiteNumberSchema = z.number().finite();
export const positiveFiniteNumberSchema = finiteNumberSchema.positive();
export const unitIntervalSchema = finiteNumberSchema.min(0).max(1);

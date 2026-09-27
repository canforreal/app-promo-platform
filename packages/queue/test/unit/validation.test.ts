import { describe, expect, it } from "vitest";

import {
  maximumPayloadBytes,
  serializePayload,
  validateEnqueueRequest,
  validateJobType,
  validateWorkerId,
} from "../../src/index.ts";

describe("queue validation", () => {
  it("accepts bounded plain JSON and applies conservative defaults", () => {
    expect(
      validateEnqueueRequest({ payload: { ok: true }, type: "test.echo" }),
    ).toMatchObject({ maxAttempts: 3, priority: 0, type: "test.echo" });
  });

  it("rejects invalid identifiers and bounds", () => {
    expect(() => validateJobType("Render Export")).toThrow(/invalid/);
    expect(() => validateWorkerId("worker with spaces")).toThrow(/invalid/);
    expect(() =>
      validateEnqueueRequest({
        payload: null,
        priority: 101,
        type: "test.echo",
      }),
    ).toThrow(/priority/);
    expect(() =>
      validateEnqueueRequest({
        maxAttempts: 0,
        payload: null,
        type: "test.echo",
      }),
    ).toThrow(/attempts/);
  });

  it("rejects executable, cyclic, non-finite, class, and oversized payloads", () => {
    expect(() => serializePayload({ callback: () => undefined })).toThrow(
      /JSON-safe/,
    );
    expect(() => serializePayload({ value: Number.NaN })).toThrow(/finite/);
    expect(() => serializePayload(new Date())).toThrow(/plain objects/);

    const cyclic: { self?: unknown } = {};
    cyclic.self = cyclic;
    expect(() => serializePayload(cyclic)).toThrow(/circular/);
    expect(() => serializePayload("x".repeat(maximumPayloadBytes))).toThrow(
      /must not exceed/,
    );
  });
});

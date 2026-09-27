import { describe, expect, it } from "vitest";

import { HandlerRegistry, ScheduleRegistry } from "../../src/index.ts";

describe("queue registries", () => {
  it("rejects duplicate handler registration", () => {
    const registry = new HandlerRegistry();
    registry.register("test.echo", async () => undefined);
    expect(() => registry.register("test.echo", async () => undefined)).toThrow(
      /already registered/,
    );
  });

  it("validates and deduplicates schedules", () => {
    const registry = new ScheduleRegistry();
    const definition = {
      intervalMs: 60_000,
      jobType: "test.scheduled",
      name: "test.schedule",
      payload: () => ({ ok: true }),
    } as const;
    registry.register(definition);
    expect(() => registry.register(definition)).toThrow(/already registered/);
    expect(() =>
      new ScheduleRegistry().register({ ...definition, intervalMs: 0 }),
    ).toThrow(/interval/);
  });
});

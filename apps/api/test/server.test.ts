import { describe, expect, it, vi } from "vitest";

import { buildApp } from "../src/app.ts";
import { startServer, stopServer } from "../src/server.ts";
import { createDatabaseStub, createTestConfig } from "./support.ts";

describe("API server lifecycle", () => {
  it("closes Fastify and the database pool during idempotent graceful shutdown", async () => {
    const database = createDatabaseStub();
    const closeDatabase = vi.spyOn(database, "close");
    const app = buildApp(createTestConfig(), database);
    await app.ready();
    const close = vi.spyOn(app, "close");

    await stopServer(app, database, "SIGTERM");
    await stopServer(app, database, "SIGTERM");

    expect(close).toHaveBeenCalledTimes(2);
    expect(closeDatabase).toHaveBeenCalledTimes(2);
  });

  it("fails startup and closes the pool when database initialization fails", async () => {
    const database = createDatabaseStub({
      healthCheck: async () => {
        throw new Error("database unavailable");
      },
    });
    const closeDatabase = vi.spyOn(database, "close");

    await expect(startServer(createTestConfig(), database)).rejects.toThrow(
      "database unavailable",
    );

    expect(closeDatabase).toHaveBeenCalledOnce();
  });
});

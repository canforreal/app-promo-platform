import type { FastifyInstance } from "fastify";
import { afterEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.ts";
import { logRedactionCensor } from "../src/logging/options.ts";
import { createDatabaseStub, createTestConfig } from "./support.ts";

const apps: FastifyInstance[] = [];

afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

describe("API structured logging", () => {
  it("honors the configured level and redacts known sensitive fields", async () => {
    const lines: string[] = [];
    const app = buildApp(
      createTestConfig({ logLevel: "debug" }),
      createDatabaseStub(),
      { loggerStream: { write: (message) => lines.push(message) } },
    );
    apps.push(app);
    await app.ready();

    app.log.info(
      {
        password: "password-example",
        token: "token-example",
        nested: { apiKey: "api-key-example" },
      },
      "Redaction verification",
    );

    const output = lines.join("");
    expect(app.log.level).toBe("debug");
    expect(output).toContain(logRedactionCensor);
    expect(output).not.toContain("password-example");
    expect(output).not.toContain("token-example");
    expect(output).not.toContain("api-key-example");
  });

  it("includes the generated request ID and does not log raw request bodies", async () => {
    const lines: string[] = [];
    const app = buildApp(
      createTestConfig({ logLevel: "info" }),
      createDatabaseStub(),
      { loggerStream: { write: (message) => lines.push(message) } },
    );
    apps.push(app);
    app.post("/test/logging", async () => ({ accepted: true }));

    const response = await app.inject({
      method: "POST",
      url: "/test/logging",
      payload: { password: "body-password-example" },
    });
    const output = lines.join("");

    expect(output).toContain(`"reqId":"${response.headers["x-request-id"]}"`);
    expect(output).not.toContain("body-password-example");
  });

  it("redacts internal error messages and stacks from structured logs", async () => {
    const lines: string[] = [];
    const app = buildApp(
      createTestConfig({ logLevel: "error" }),
      createDatabaseStub(),
      { loggerStream: { write: (message) => lines.push(message) } },
    );
    apps.push(app);
    app.get("/test/log-error", async () => {
      throw new Error("DATABASE_URL=log-secret-example");
    });

    await app.inject({ method: "GET", url: "/test/log-error" });
    const output = lines.join("");

    expect(output).toContain(logRedactionCensor);
    expect(output).not.toContain("log-secret-example");
  });
});

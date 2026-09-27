import type { FastifyInstance } from "fastify";
import { afterEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.ts";
import { ApplicationError } from "../src/errors/application-error.ts";
import { createDatabaseStub, createTestConfig } from "./support.ts";

const apps: FastifyInstance[] = [];

function createApp(config = createTestConfig()) {
  const app = buildApp(config, createDatabaseStub());
  apps.push(app);
  return app;
}

afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

describe("API foundation", () => {
  it("responds from the temporary foundation route", async () => {
    const app = createApp();

    const response = await app.inject({ method: "GET", url: "/" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ service: "api", status: "starting" });
  });

  it("provides a safe health response", async () => {
    const app = createApp();

    const response = await app.inject({ method: "GET", url: "/health" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ service: "api", status: "ok" });
    expect(response.body).not.toContain("config");
  });

  it("reports database-backed readiness without exposing configuration", async () => {
    const app = createApp();

    const response = await app.inject({ method: "GET", url: "/ready" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      checks: { database: "healthy" },
      service: "api",
      status: "ready",
    });
    expect(response.body).not.toContain("DATABASE_URL");
  });

  it("keeps liveness healthy but returns a safe error when the database is unavailable", async () => {
    const app = buildApp(
      createTestConfig(),
      createDatabaseStub({
        healthCheck: async () => {
          throw new Error("postgresql://secret@production.example/database");
        },
      }),
    );
    apps.push(app);

    const health = await app.inject({ method: "GET", url: "/health" });
    const readiness = await app.inject({ method: "GET", url: "/ready" });

    expect(health.statusCode).toBe(200);
    expect(readiness.statusCode).toBe(503);
    expect(readiness.json()).toEqual({
      error: {
        code: "SERVICE_UNAVAILABLE",
        message: "The service is not ready.",
        correlationId: readiness.headers["x-request-id"],
      },
    });
    expect(readiness.body).not.toContain("production.example");
  });

  it("returns distinct generated request IDs", async () => {
    const app = createApp();

    const first = await app.inject({ method: "GET", url: "/health" });
    const second = await app.inject({
      method: "GET",
      url: "/health",
      headers: { "x-request-id": "untrusted-client-value" },
    });

    expect(first.headers["x-request-id"]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(second.headers["x-request-id"]).not.toBe(
      first.headers["x-request-id"],
    );
    expect(second.headers["x-request-id"]).not.toBe("untrusted-client-value");
  });

  it("returns a standardized not-found error", async () => {
    const app = createApp();

    const response = await app.inject({ method: "GET", url: "/missing" });
    const body = response.json();

    expect(response.statusCode).toBe(404);
    expect(body).toEqual({
      error: {
        code: "ROUTE_NOT_FOUND",
        message: "The requested route was not found.",
        correlationId: response.headers["x-request-id"],
      },
    });
  });

  it("sanitizes unexpected internal errors", async () => {
    const app = createApp();
    app.get("/test/internal-error", async () => {
      throw new Error("DATABASE_URL=secret-example at C:\\private\\server.ts");
    });

    const response = await app.inject({
      method: "GET",
      url: "/test/internal-error",
    });
    const body = response.json();

    expect(response.statusCode).toBe(500);
    expect(body).toEqual({
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred.",
        correlationId: response.headers["x-request-id"],
      },
    });
    expect(response.body).not.toContain("secret-example");
    expect(response.body).not.toContain("private");
    expect(response.body).not.toContain("stack");
  });

  it("normalizes schema validation errors", async () => {
    const app = createApp();
    app.post(
      "/test/validated",
      {
        schema: {
          body: {
            type: "object",
            required: ["name"],
            additionalProperties: false,
            properties: { name: { type: "string", minLength: 1 } },
          },
        },
      },
      async () => ({ accepted: true }),
    );

    const response = await app.inject({
      method: "POST",
      url: "/test/validated",
      payload: {},
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "The request did not pass validation.",
        correlationId: response.headers["x-request-id"],
      },
    });
  });

  it("keeps malformed JSON responses inside the standard envelope", async () => {
    const app = createApp();
    app.post("/test/json", async () => ({ accepted: true }));

    const response = await app.inject({
      method: "POST",
      url: "/test/json",
      headers: { "content-type": "application/json" },
      payload: '{"broken":',
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      error: {
        code: "INVALID_REQUEST",
        message: "The request could not be processed.",
        correlationId: response.headers["x-request-id"],
      },
    });
  });

  it("returns explicitly safe operational errors", async () => {
    const app = createApp();
    app.get("/test/operational-error", async () => {
      throw new ApplicationError({
        code: "FOUNDATION_CONFLICT",
        message: "The foundation operation could not be completed.",
        statusCode: 409,
        details: { retryable: false },
      });
    });

    const response = await app.inject({
      method: "GET",
      url: "/test/operational-error",
    });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({
      error: {
        code: "FOUNDATION_CONFLICT",
        message: "The foundation operation could not be completed.",
        correlationId: response.headers["x-request-id"],
        details: { retryable: false },
      },
    });
  });

  it("sets the intentional API security headers without local HSTS", async () => {
    const app = createApp();

    const response = await app.inject({ method: "GET", url: "/health" });

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["referrer-policy"]).toBe("no-referrer");
    expect(response.headers["x-frame-options"]).toBe("DENY");
    expect(response.headers["permissions-policy"]).toBe(
      "camera=(), microphone=(), geolocation=()",
    );
    expect(response.headers["strict-transport-security"]).toBeUndefined();
    expect(response.headers["content-security-policy"]).toBeUndefined();
  });

  it("enables HSTS only for an explicit production environment", async () => {
    const app = createApp(
      createTestConfig({
        appEnv: "production",
        host: "0.0.0.0",
        port: 8080,
        corsOrigins: ["https://app.example.com"],
      }),
    );

    const response = await app.inject({ method: "GET", url: "/health" });

    expect(response.headers["strict-transport-security"]).toContain(
      "max-age=15552000",
    );
  });
});

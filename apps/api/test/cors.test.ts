import type { FastifyInstance } from "fastify";
import { afterEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.ts";
import { createDatabaseStub, createTestConfig } from "./support.ts";

const apps: FastifyInstance[] = [];

afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

function createCorsApp() {
  const app = buildApp(
    createTestConfig({
      corsOrigins: ["http://localhost:3000", "https://admin.example.com"],
    }),
    createDatabaseStub(),
  );
  apps.push(app);
  return app;
}

describe("API CORS policy", () => {
  it.each(["http://localhost:3000", "https://admin.example.com"])(
    "grants access to configured origin %s",
    async (origin) => {
      const response = await createCorsApp().inject({
        method: "GET",
        url: "/health",
        headers: { origin },
      });

      expect(response.statusCode).toBe(200);
      expect(response.headers["access-control-allow-origin"]).toBe(origin);
    },
  );

  it("does not grant access to an unapproved origin", async () => {
    const response = await createCorsApp().inject({
      method: "GET",
      url: "/health",
      headers: { origin: "https://unapproved.example.com" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("does not break requests without an Origin header", async () => {
    const response = await createCorsApp().inject({
      method: "GET",
      url: "/health",
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});

import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import type { DatabaseHealth } from "@app-promo/database";
import Fastify from "fastify";
import { randomUUID } from "node:crypto";

import type { ApiConfig } from "./config/environment.ts";
import { ApplicationError } from "./errors/application-error.ts";
import { registerErrorHandling } from "./errors/handler.ts";
import { createLoggerOptions } from "./logging/options.ts";

export interface BuildAppOptions {
  loggerStream?: { write(message: string): void };
}

export function buildApp(
  config: ApiConfig,
  database: DatabaseHealth,
  options: BuildAppOptions = {},
) {
  const allowedOrigins = new Set(config.corsOrigins);
  const app = Fastify({
    genReqId: () => randomUUID(),
    logger: createLoggerOptions(config.logLevel, options.loggerStream),
  });

  app.addHook("onRequest", async (request, reply) => {
    reply.header("x-request-id", request.id);
    reply.header(
      "permissions-policy",
      "camera=(), microphone=(), geolocation=()",
    );
  });

  app.register(cors, {
    origin(origin, callback) {
      callback(null, origin === undefined || allowedOrigins.has(origin));
    },
  });

  app.register(helmet, {
    contentSecurityPolicy: false,
    referrerPolicy: { policy: "no-referrer" },
    strictTransportSecurity:
      config.appEnv === "production"
        ? { maxAge: 15_552_000, includeSubDomains: true }
        : false,
    xFrameOptions: { action: "deny" },
  });

  registerErrorHandling(app);

  app.get("/", async () => ({ service: "api", status: "starting" }));
  app.get("/health", async () => ({ service: "api", status: "ok" }));
  app.get("/ready", async (request) => {
    try {
      await database.healthCheck();
      return {
        checks: { database: "healthy" },
        service: "api",
        status: "ready",
      };
    } catch (error: unknown) {
      request.log.error({ err: error }, "Database readiness check failed");
      throw new ApplicationError({
        code: "SERVICE_UNAVAILABLE",
        message: "The service is not ready.",
        statusCode: 503,
      });
    }
  });

  return app;
}

import { describe, expect, it } from "vitest";
import { resolve } from "node:path";

import {
  EnvironmentConfigurationError,
  loadApiConfig,
} from "../src/config/environment.ts";

const databaseUrl =
  "postgresql://app_promo:local_password@localhost:5432/app_promo_local";

function environment(
  overrides: Record<string, string | undefined> = {},
): Record<string, string | undefined> {
  return { DATABASE_URL: databaseUrl, ...overrides };
}

describe("API environment configuration", () => {
  it("loads safe local defaults", () => {
    expect(loadApiConfig(environment({ APP_ENV: "local" }))).toEqual({
      appEnv: "local",
      database: {
        appEnv: "local",
        connectionString: databaseUrl,
      },
      host: "127.0.0.1",
      port: 3001,
      logLevel: "info",
      corsOrigins: ["http://localhost:3000"],
      storage: {
        persistentRoot: resolve("./var/storage"),
        temporaryRoot: resolve("./var/tmp"),
      },
    });
  });

  it("supports an explicit test environment without production configuration", () => {
    expect(
      loadApiConfig(
        environment({
          APP_ENV: "test",
          DATABASE_URL:
            "postgresql://app_promo:test_password@localhost:5432/app_promo_test",
        }),
      ).appEnv,
    ).toBe("test");
  });

  it("rejects an invalid environment name", () => {
    expect(() => loadApiConfig(environment({ APP_ENV: "preview" }))).toThrow(
      EnvironmentConfigurationError,
    );
  });

  it.each(["0", "65536", "3001.5", "not-a-port"])(
    "rejects invalid API port %s",
    (port) => {
      expect(() =>
        loadApiConfig(environment({ APP_ENV: "local", API_PORT: port })),
      ).toThrow(/API_PORT/);
    },
  );

  it("rejects an invalid log level", () => {
    expect(() =>
      loadApiConfig(environment({ APP_ENV: "local", LOG_LEVEL: "verbose" })),
    ).toThrow(/LOG_LEVEL/);
  });

  it.each([
    "*",
    "not-a-url",
    "http://localhost:3000/path",
    "http://localhost:3000,,https://example.com",
  ])("rejects malformed CORS origins: %s", (corsOrigins) => {
    expect(() =>
      loadApiConfig(
        environment({ APP_ENV: "local", CORS_ORIGINS: corsOrigins }),
      ),
    ).toThrow(/CORS_ORIGINS/);
  });

  it("requires explicit deployment network configuration", () => {
    expect(() => loadApiConfig(environment({ APP_ENV: "production" }))).toThrow(
      /API_HOST[\s\S]*API_PORT[\s\S]*CORS_ORIGINS/,
    );
  });

  it("never accepts a wildcard production CORS origin", () => {
    expect(() =>
      loadApiConfig(
        environment({
          APP_ENV: "production",
          API_HOST: "0.0.0.0",
          API_PORT: "8080",
          CORS_ORIGINS: "*",
        }),
      ),
    ).toThrow(/CORS_ORIGINS/);
  });

  it("normalizes a list of explicit CORS origins", () => {
    const config = loadApiConfig(
      environment({
        APP_ENV: "production",
        API_HOST: "0.0.0.0",
        API_PORT: "8080",
        CORS_ORIGINS: "https://app.example.com/, https://admin.example.com",
        STORAGE_ROOT: resolve("./var/storage"),
        TEMP_STORAGE_ROOT: resolve("./var/tmp"),
      }),
    );

    expect(config.corsOrigins).toEqual([
      "https://app.example.com",
      "https://admin.example.com",
    ]);
  });
});

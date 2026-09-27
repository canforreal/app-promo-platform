import { describe, expect, it } from "vitest";

import {
  DatabaseConfigurationError,
  loadDatabaseConfig,
} from "../../src/config.ts";

describe("database configuration", () => {
  it("parses an explicit PostgreSQL configuration", () => {
    expect(
      loadDatabaseConfig({
        APP_ENV: "local",
        DATABASE_URL:
          "postgresql://app_promo:password@localhost:5432/app_promo_local",
      }),
    ).toEqual({
      appEnv: "local",
      connectionString:
        "postgresql://app_promo:password@localhost:5432/app_promo_local",
    });
  });

  it.each([
    {},
    { APP_ENV: "local", DATABASE_URL: "" },
    { APP_ENV: "local", DATABASE_URL: "mysql://localhost/app_promo" },
    { APP_ENV: "local", DATABASE_URL: "postgresql://localhost" },
  ])("rejects missing or invalid database configuration", (environment) => {
    expect(() => loadDatabaseConfig(environment)).toThrow(
      DatabaseConfigurationError,
    );
  });

  it("requires both test mode and a dedicated _test database target", () => {
    expect(() =>
      loadDatabaseConfig({
        APP_ENV: "test",
        DATABASE_URL:
          "postgresql://app_promo:password@production.example/app_promo_production",
      }),
    ).toThrow(/dedicated database whose name ends with _test/);

    expect(
      loadDatabaseConfig({
        APP_ENV: "test",
        DATABASE_URL:
          "postgresql://app_promo:password@database-service/app_promo_test",
      }).appEnv,
    ).toBe("test");
  });

  it("does not include the rejected connection string in errors", () => {
    const secret = "should-not-leak";

    expect(() =>
      loadDatabaseConfig({
        APP_ENV: "test",
        DATABASE_URL: `postgresql://user:${secret}@production.example/app_prod`,
      }),
    ).toThrowError(expect.not.stringContaining(secret));
  });
});

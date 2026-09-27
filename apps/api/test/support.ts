import type { DatabaseLifecycle } from "@app-promo/database";

import type { ApiConfig } from "../src/config/environment.ts";
import { loadApiConfig } from "../src/config/environment.ts";

export const testDatabaseUrl =
  "postgresql://app_promo:test_password@localhost:5432/app_promo_test";

export function createTestConfig(
  overrides: Partial<ApiConfig> = {},
): ApiConfig {
  return {
    ...loadApiConfig({
      APP_ENV: "test",
      DATABASE_URL: testDatabaseUrl,
      LOG_LEVEL: "silent",
    }),
    ...overrides,
  };
}

export function createDatabaseStub(
  overrides: Partial<DatabaseLifecycle> = {},
): DatabaseLifecycle {
  return {
    close: async () => undefined,
    healthCheck: async () => undefined,
    ...overrides,
  };
}

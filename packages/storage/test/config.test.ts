import { isAbsolute, join } from "node:path";
import { describe, expect, it } from "vitest";

import { StorageConfigurationError, loadStorageConfig } from "../src/index.ts";

describe("storage environment configuration", () => {
  it("uses separate local roots", () => {
    const config = loadStorageConfig({ APP_ENV: "local" });

    expect(isAbsolute(config.persistentRoot)).toBe(true);
    expect(isAbsolute(config.temporaryRoot)).toBe(true);
    expect(config.persistentRoot).not.toBe(config.temporaryRoot);
  });

  it("requires explicit absolute deployment roots", () => {
    expect(() => loadStorageConfig({ APP_ENV: "production" })).toThrow(
      StorageConfigurationError,
    );
    expect(() =>
      loadStorageConfig({
        APP_ENV: "production",
        STORAGE_ROOT: "./storage",
        TEMP_STORAGE_ROOT: "./tmp",
      }),
    ).toThrow(/absolute path/);
  });

  it("rejects equal or nested roots", () => {
    const root = join(process.cwd(), "var", "storage");
    expect(() =>
      loadStorageConfig({
        APP_ENV: "test",
        STORAGE_ROOT: root,
        TEMP_STORAGE_ROOT: join(root, "temporary"),
      }),
    ).toThrow(/must not overlap/);
  });
});

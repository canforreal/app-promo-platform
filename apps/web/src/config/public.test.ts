import { describe, expect, it } from "vitest";

import { loadPublicWebConfig } from "./public";

describe("public web environment configuration", () => {
  it("loads browser-safe local defaults", () => {
    expect(loadPublicWebConfig({ NEXT_PUBLIC_APP_ENV: "local" })).toEqual({
      appEnv: "local",
      appUrl: "http://localhost:3000",
    });
  });

  it("requires an explicit public URL for production", () => {
    expect(() =>
      loadPublicWebConfig({ NEXT_PUBLIC_APP_ENV: "production" }),
    ).toThrow(/NEXT_PUBLIC_APP_URL/);
  });

  it("does not expose server-only or secret-shaped keys", () => {
    const config = loadPublicWebConfig({
      NEXT_PUBLIC_APP_ENV: "test",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      DATABASE_URL: "private-database-value",
      SMTP_PASSWORD: "private-mail-value",
      OAUTH_CLIENT_SECRET: "private-oauth-value",
    });

    expect(Object.keys(config).sort()).toEqual(["appEnv", "appUrl"]);
    expect(JSON.stringify(config)).not.toContain("private-");
  });
});

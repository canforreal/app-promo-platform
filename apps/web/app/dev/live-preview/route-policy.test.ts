import { describe, expect, it } from "vitest";

import { isLivePreviewDevRouteEnabled } from "./route-policy";

describe("live preview development route policy", () => {
  it("enables only the development runtime", () => {
    expect(isLivePreviewDevRouteEnabled("development")).toBe(true);
    expect(isLivePreviewDevRouteEnabled("production")).toBe(false);
    expect(isLivePreviewDevRouteEnabled("test")).toBe(false);
    expect(isLivePreviewDevRouteEnabled(undefined)).toBe(false);
  });
});

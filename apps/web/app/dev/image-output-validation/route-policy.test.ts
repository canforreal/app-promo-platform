import { describe, expect, it } from "vitest";

import { isImageOutputValidationRouteEnabled } from "./route-policy";
import { GET } from "./ready/route";

describe("private image validation route gate", () => {
  it("is enabled only by the exact server flag", () => {
    expect(isImageOutputValidationRouteEnabled("1")).toBe(true);
    expect(isImageOutputValidationRouteEnabled(undefined)).toBe(false);
    expect(isImageOutputValidationRouteEnabled("true")).toBe(false);
  });

  it("returns exact readiness bytes only when enabled", async () => {
    const previous = process.env.APP_PROMO_IMAGE_VALIDATION_BUILD;
    process.env.APP_PROMO_IMAGE_VALIDATION_BUILD = "1";
    try {
      const response = GET();
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toMatch(
        /^application\/json/u,
      );
      expect(await response.text()).toBe('{"ready":true,"version":1}\n');
    } finally {
      if (previous === undefined)
        delete process.env.APP_PROMO_IMAGE_VALIDATION_BUILD;
      else process.env.APP_PROMO_IMAGE_VALIDATION_BUILD = previous;
    }
  });

  it("returns 404 readiness when the server flag is absent", async () => {
    const previous = process.env.APP_PROMO_IMAGE_VALIDATION_BUILD;
    delete process.env.APP_PROMO_IMAGE_VALIDATION_BUILD;
    try {
      expect(GET().status).toBe(404);
    } finally {
      if (previous !== undefined)
        process.env.APP_PROMO_IMAGE_VALIDATION_BUILD = previous;
    }
  });
});

import { describe, expect, it } from "vitest";

import { resolveBrowserContainSizeV1 } from "../src/index.js";

describe("browser preview contain sizing", () => {
  it.each([
    [1080, 1920, 1000, 1000, 0.5208333333333334, 562.5, 1000],
    [1920, 1080, 1000, 1000, 0.5208333333333334, 1000, 562.5],
    [1000, 1000, 1200, 800, 0.8, 800, 800],
  ])(
    "contains %sx%s inside %sx%s without cropping",
    (
      logicalWidth,
      logicalHeight,
      viewportWidth,
      viewportHeight,
      scale,
      width,
      height,
    ) => {
      expect(
        resolveBrowserContainSizeV1(
          logicalWidth,
          logicalHeight,
          viewportWidth,
          viewportHeight,
        ),
      ).toEqual({
        ok: true,
        value: { scale, displayWidth: width, displayHeight: height },
      });
    },
  );

  it.each([
    [0, 500],
    [-1, 500],
    [500, 0],
    [500, -1],
  ])(
    "maps finite non-positive viewport %sx%s to zero display",
    (width, height) => {
      expect(resolveBrowserContainSizeV1(1080, 1920, width, height)).toEqual({
        ok: true,
        value: { scale: 0, displayWidth: 0, displayHeight: 0 },
      });
    },
  );

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    "rejects non-finite viewport input %s",
    (value) => {
      expect(resolveBrowserContainSizeV1(1080, 1920, value, 500)).toMatchObject(
        { ok: false, error: { code: "invalid_viewport" } },
      );
    },
  );
});
